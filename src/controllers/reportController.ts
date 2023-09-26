import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import reportModel from '../models/reportModel';
import userModel from '../models/userModel';
import ReportsValidation from "./validation/reportsValidation";

class ReportController {

    private reportsValidation: ReportsValidation;

    constructor() {
        this.reportsValidation = new ReportsValidation();
    }
    /**
     * @swagger
     * /report/report-list:
     *   get:
     *     tags:
     *       - ReportController
     *     summary: Get report list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report list
     *     responses:
     *       200:
     *         description: Report list display Successfully.
     * 
     */

    public reportList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        reportModel.getReportist(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

     /**
     * @swagger
     * /report/get-report:
     *   post:
     *     tags:
     *       - ReportController
     *     summary: Get report
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - reportSlug
     *           properties:
     *             reportType:
     *               type: string
     *             startDate:
     *               type: number
     *             endDate: 
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report
     *     responses:
     *       200:
     *         description: Report fetched Successfully.
     * 
     */


    public getReportData(): any {
        return [
            authenticateJWT,
            this.reportsValidation.getReport(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let reportData = {
                            reportSlug: request.body.reportType,
                            startDate: request.body.startDate ? request.body.startDate : 0,
                            endDate: request.body.endDate ? request.body.endDate : 0,
                            fromResearchStage: request.body.fromResearchStage ? request.body.fromResearchStage : null,
                            toResearchStage: request.body.toResearchStage && Array.isArray(request.body.toResearchStage) ? request.body.toResearchStage : [],
                        };

                        reportModel.getReportData(reportData, request, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


    /**
     * @swagger
     * /report/charaka-report-list:
     *   get:
     *     tags:
     *       - ReportController
     *     summary: Get charaka report list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report list
     *     responses:
     *       200:
     *         description: Charaka report list display Successfully.
     * 
     */

    public charakaReportList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        reportModel.getCharakaReportist(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

    /**
     * @swagger
     * /report/get-charaka-report:
     *   post:
     *     tags:
     *       - ReportController
     *     summary: Get charaka report
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - reportSlug
     *           properties:
     *             reportType:
     *               type: string
     *             startDate:
     *               type: number
     *             endDate: 
     *               type: number
     *       - name: productName 
     *         in: query
     *         type: string
     *         required: false
     *       - name: productCategoryName
     *         in: query
     *         type: string
     *         required: false
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report
     *     responses:
     *       200:
     *         description: Charaka report fetched Successfully.
     * 
     */

    public getCharakaReportData(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let reportData = {
                            reportSlug: request.body.reportType,
                            startDate: request.body.startDate ? request.body.startDate : 0,
                            endDate: request.body.endDate ? request.body.endDate : 0,
                            productName : request.query.productName ? request.query.productName : null,
                            productCategoryName : request.query.productCategoryName ? request.query.productCategoryName : null,
                        };
                        reportModel.getCharakaReportData(reportData, request, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

}
export default ReportController;