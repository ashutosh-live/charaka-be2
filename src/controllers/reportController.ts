import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import reportModel from '../models/reportModel';
import userModel from '../models/userModel';
import { REWORK_PENDING_STATUS, QUALITY_REVIEW_PENDING, QUALITY_REVIEW_COMPLETE, RESEARCH_PENDING } from "../../src/helpers/constant";
class ReportController {

    constructor() {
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

     /**
     * @swagger
     * /report/get-rework-report:
     *   post:
     *     tags:
     *       - ReportController
     *     summary: Get rework report
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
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
     *         description: Rework report fetched Successfully.
     * 
     */

     public getQualityReviewPendingToReworkData(): any {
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
                            startDate: request.body.startDate ? request.body.startDate : 0,
                            endDate: request.body.endDate ? request.body.endDate : 0,
                            fromResearchStage: QUALITY_REVIEW_PENDING,
                            toResearchStage: [QUALITY_REVIEW_COMPLETE, REWORK_PENDING_STATUS],
                        };

                        reportModel.getQualityReviewPendingToReworkData(reportData, request, function (error: boolean, code: string, data: any) {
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
     * /report/get-quality-review-report:
     *   post:
     *     tags:
     *       - ReportController
     *     summary: Get rework report
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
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
     *         description: Quality review report fetched Successfully.
     * 
     */

     public getReworkToQualityReviewReportData(): any {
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
                            startDate: request.body.startDate ? request.body.startDate : 0,
                            endDate: request.body.endDate ? request.body.endDate : 0,
                            fromResearchStage: REWORK_PENDING_STATUS,
                            toResearchStage: QUALITY_REVIEW_PENDING,
                        };

                        reportModel.getReworkToQualityReviewReportData(reportData, request, function (error: boolean, code: string, data: any) {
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
     * /report/get-quality-review-report:
     *   post:
     *     tags:
     *       - ReportController
     *     summary: Get rework report
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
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
     *         description: Quality review report fetched Successfully.
     * 
     */

       public getResearchPendingToQualityReviewStatus(): any {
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
                            startDate: request.body.startDate ? request.body.startDate : 0,
                            endDate: request.body.endDate ? request.body.endDate : 0,
                            fromResearchStage: RESEARCH_PENDING,
                            toResearchStage: QUALITY_REVIEW_PENDING,
                        };

                        reportModel.getResearchPendingToQualityReviewStatus(reportData, request, function (error: boolean, code: string, data: any) {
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