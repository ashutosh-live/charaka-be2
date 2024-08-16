import { Request, Response } from 'express';
import _ = require("lodash");
import { validationResult } from "express-validator";
import dashboardModel from "../models/dashboardModel";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import {createLog} from "../models/loggerModel";


import { addLabSample, addLabSampleValidation, updateLabSampleValidation } from 'src/interface/plant';
class DashboardController {
    /**
     * @swagger
     * /dashboard/get-gene-list:
     *   post:
     *     tags:
     *       - DashboardController
     *     description:
     *       Get gene List Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             searchColumnList:
     *               type: array
     *               items:
     *                 type: string
     *             searchString:
     *               type: string
     *             sortKey:
     *               type: string
     *             sortOrder:
     *               type: string
     *             page:
     *               type: number
     *             limit:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Gene list display Successfully
     * 
     */

    public getGeneList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        dashboardModel.getGeneList(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "DASH0002", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "DASH0001");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getGeneList', null, "dashboardController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /dashboard/get-atcc-list:
     *   post:
     *     tags:
     *       - DashboardController
     *     description:
     *       Get gene List Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             searchColumnList:
     *               type: array
     *               items:
     *                 type: string
     *             searchString:
     *               type: string
     *             sortKey:
     *               type: string
     *             sortOrder:
     *               type: string
     *             page:
     *               type: number
     *             limit:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: atcc list display Successfully
     * 
     */

     public getAtccList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        dashboardModel.getAtccList(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "DASH0003", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "DASH0001");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getGeneList', null, "dashboardController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


        /**
     * @swagger
     * /dashboard/get-gene-detail/{geneId}:
     *   post:
     *     tags:
     *       - DashboardController
     *     description:
     *       Get gene Detail Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: geneId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Gene detail fetched Successfully
     * 
     */

        public getGeneDetail(): any {
            return [
                authenticateJWT,
                async (request: Request, response: Response) => {
                    try {
                        const errors = validationResult(request);
                        if (!errors.isEmpty()) {
                            // Display sanitized values/errors messages.
                            return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                        } else {
                            let geneId = +request.params?.geneId || 0;
                            dashboardModel.getGeneDetails(geneId, function (error: boolean, data: any) {
    
                                if (!error) {
                                    return apiResponse.successResponseWithData(response, "DASH0004", data);
                                }
    
                                return apiResponse.ErrorResponse(response, "DASH0001");
                            })
    
                        }
    
                    } catch (err) {
                        createLog(err, 'getGeneDetail', null, "dashboardController");
                        return apiResponse.ErrorResponse(response, "GEN0004");
                    }
                }
            ]
        }
}
export default DashboardController;