import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import plantsModel from "../models/plantsModel";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";

class SuppliersController {

    constructor() {
    }

    /**
 * @swagger
 * /suppliers/list:
 *   get:
 *     tags:
 *       - SuppliersController
 *     summary: Get Suppliers
 *     parameters:
 *       - name: token
 *         in: header
 *         type: string
 *         required: true
 *         description: Get plants forms
 *     responses:
 *       200:
 *         description: Forms list display Successfully.
 * 
 */

    public getSuppliersList(): any {
        console.log("in getSuppliersList");
        
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getSuppliersList(function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


}

export default SuppliersController;