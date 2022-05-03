"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const moment = require("moment");
const express_validator_1 = require("express-validator");
const plantsValidation_1 = require("./validation/plantsValidation");
const plantsModel_1 = require("../models/plantsModel");
const apiResponse_1 = require("../helpers/apiResponse");
const jwt_1 = require("../middlewares/jwt");
class PlantsController {
    constructor() {
        this.plantsValidation = new plantsValidation_1.default();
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
    addPlants() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.addPlants(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    // Extract the validation errors from a request.
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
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
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        plantsModel_1.default.addPlants(plantata, function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0001");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
                        });
                    }
                }
                catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
    }
}
exports.default = PlantsController;
