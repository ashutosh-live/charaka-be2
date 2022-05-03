import { Request, Response } from 'express';
import * as moment from 'moment';
import { validationResult } from "express-validator";
import PlantsValidation from "./validation/plantsValidation";
import plantsModel from "../models/plantsModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";


class PlantsController {
    private plantsValidation: PlantsValidation;

    constructor() {
        this.plantsValidation = new PlantsValidation();
    }


    /**
     * @swagger
     * /plants/add:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - commonName
     *             - scientificName
     *             - foodCategoryId
     *             - family
     *             - foodGroup
     *             - foodSubGroup
     *             - enableRating
     *             - enableUses
     *             - enableParts
     *             - use
     *             - sourceDatabase
     *             - description
     *           properties:
     *             commonName:
     *               type: string
     *             scientificName:
     *               type: string
     *             foodCategoryId:
     *               type: number
     *             family:
     *               type: string
     *             foodGroup:
     *               type: string
     *             foodSubGroup:
     *               type: string
     *             enableRating:
     *               type: string
     *             use:
     *               type: string
     *             sourceDatabase:
     *               type: string
     *             description:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant save Successfully
     * 
     */

    public addPlants(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addPlants(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantata = {
                            commonName: request.body.commonName,
                            scientificName: request.body.scientificName,
                            foodCategoryId: request.body.foodCategoryId,
                            family: request.body.family,
                            foodGroup: request.body.foodGroup,
                            foodSubGroup: request.body.foodSubGroup,
                            enableRating: request.body.enableRating,
                            enableUses: request.body.enableUses,
                            enableParts: request.body.enableParts,
                            use: request.body.use,
                            sourceDatabase: request.body.sourceDatabase,
                            description: request.body.description,
                            status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            createdBy: request.body.headerUser.id,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        plantsModel.addPlants(plantata, function (error: boolean) {
                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0001");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

}

export default PlantsController;