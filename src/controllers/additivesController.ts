import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import AdditivesValidation from "./validation/additivesValidation";
import additivesModel from "../models/additivesModel";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import s3 from "../helpers/S3";
import plantsModel from "../models/plantsModel";

import bulkUpload from "../helpers/bulkUpload";
import * as xlsx from 'xlsx';
import * as rimraf from 'rimraf';
import { conforms } from 'lodash';
import responseCode from "../helpers/response";
import {createLog} from "../models/loggerModel";
import projectModel from 'src/models/projectModel';


class AdditivesController {
    private additivesValidation: AdditivesValidation;

    constructor() {
        this.additivesValidation = new AdditivesValidation();
    }


    /**
     * @swagger
     * /additives/properties/{additiveId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Get a Additives properties
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             additiveDetail:
     *               type: boolean
     *             physicoChemical:
     *               type: boolean
     *             organoleptic:
     *               type: boolean
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives properties display Successfully.
     * 
     */

    public additivesProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.additivesProperties(parseInt(request.params.additiveId), request,function (error, data,code) {
                            if (error) {
                                return apiResponse.notFoundResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'additivesProperties', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/update-properties:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update properties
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
     *             - additiveId
     *             - propertyName
     *             - propertyType
     *             - propertyValue
     *           properties:
     *             additiveId:
     *               type: number
     *             propertyName:
     *               type: string
     *             propertyType:
     *               type: string
     *             propertyValue:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Data updated Successfully
     * 
     */


    public updateAdditiveProperties(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updateAdditiveProperties(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.updateAdditiveProperties(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateAdditiveProperties', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/synonyms/{additiveId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add Additives synonyms
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             synonyms:
     *               type: string
     *             language:
     *               type: array
     *               items:
     *                 type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives synonyms save Successfully.
     * 
     */

    public addAdditivesynonyms(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addAdditivesynonyms(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let sysnonimsData = {
                            additiveId:request.params.additiveId,
                            synonyms: request.body.synonyms,
                            language: request.body.language,
                            createdBy: request.headers.userId  || 0
                        }
                        additivesModel.addAdditivesynonyms(sysnonimsData,function (error, code, data) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                            return apiResponse.unauthorizedResponse(response, code);
                        })
                    }

                } catch (err) {
                    createLog(err, 'addAdditivesynonyms', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/synonyms/{additiveId}/{additiveSynonymId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add Additives synonyms
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: additiveSynonymId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             synonyms:
     *               type: string
     *             language:
     *               type: array
     *               items:
     *                 type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives synonyms updated Successfully.
     * 
     */

    public updateAdditiveSynonym(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updateAdditivesynonyms(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let sysnonimsData = {
                            additiveId:request.params.additiveId,
                            additiveSynonymId:request.params.additiveSynonymId,
                            synonyms: request.body.synonyms ? request.body.synonyms : null,
                            language: request.body.language ? request.body.language: null,
                            createdBy: request.headers.userId  || 0
                        }
                        additivesModel.updateAdditiveSynonym(sysnonimsData,function (error, code,data) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                            return apiResponse.unauthorizedResponse(response, code);
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveSynonym', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/synonyms/{additiveId}/{additiveSynonymId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add Additives synonyms
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: additiveSynonymId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives synonyms deleted Successfully.
     * 
     */

    public deleteAdditiveSynonym(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        additivesModel.deleteAdditiveSynonym(parseInt(request.params.additiveId),parseInt(request.params.additiveSynonymId),function (error, data) {
                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0038");
                            }
                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteAdditiveSynonym', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/update-status/{additiveId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update additives status Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive updated Successfully
     * 
     */

    public updateAdditiveStatus(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let userId = request.headers.userId || 0;
                        additivesModel.updateAdditiveStatus(parseInt(request.params.additiveId), userId, request,function (error: boolean, code: any, data) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response,code,data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateAdditiveStatus', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-additive-list:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Get Additives List Api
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
     *             currentStatus:
     *               type: number
     *             productCategory:
     *               type: number
     *             foodCategory:
     *               type: number
     *             function:
     *               type: number
     *             taskStatus:
     *               type: number
     *             lastUpdatedBy:
     *               type: number
     *             assignedFrom:
     *               type: number
     *             assignedTo:
     *               type: number
     *             assignedPeriod:
     *               type: string
     *             lastUpdatedPeriod:
     *               type: string
     *             dueDate:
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
     *         description: Additive list display Successfully
     * 
     */

    public getAdditiveTaskList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveTaskList(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0004", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveTaskList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-synonyms/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Get Additives synonyms List Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives synonyms List display Successfully
     * 
     */

    public getAdditivesynonyms(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditivesynonyms(parseInt(request.params.additiveId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0040", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditivesynonyms', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/status-list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives status list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives status list
     *     responses:
     *       200:
     *         description: Plant additives list display Successfully.
     * 
     */

    public getStatusList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getStatusList( function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getStatusList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/language-list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get language list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get language list
     *     responses:
     *       200:
     *         description: Language list display Successfully.
     * 
     */

    public getLanguageList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getLanguageList( function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getLanguageList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/last-updated-by-list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a Additives task last updated by list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a Additives task last updated by list
     *     responses:
     *       200:
     *         description: List of data display Successfully.
     * 
     */

    public getLastUpdatedBy(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getLastUpdatedBy( function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getLastUpdatedBy', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/assigned-to-list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get assigned to list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get assigned to list
     *     responses:
     *       200:
     *         description: assigned to list display Successfully.
     * 
     */

    public getAssignedToList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getAssignedToList( function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAssignedToList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/get-activity-log/{additiveId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     summary: Get activity log
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             page:
     *               type: number
     *             limit:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get activity log
     *     responses:
     *       200:
     *         description: Activity log display Successfully.
     * 
     */

    public getActivityLog(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getActivityLog(parseInt(request.params.additiveId),request,function (error, data) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0011", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");

                        })
                    }

                } catch (err) {
                    createLog(err, 'getActivityLog', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/filters-list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get filters list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get filters list
     *     responses:
     *       200:
     *         description: Filters list display Successfully.
     * 
     */

    public getFiltersList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getFiltersList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getFiltersList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/update-task:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update additives task Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Array
     *         in: body
     *         required: true
     *         schema:
     *           type: array
     *           items:
     *             type: object
     *             required:
     *               - additiveId
     *             properties:
     *               additiveId:
     *                 type: number
     *               assignedTo:
     *                 type: number
     *               stage:
     *                 type: number
     *               comment:
     *                 type: string
     *               dueDate:
     *                 type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Task save Successfully
     * 
     */

    public updateAdditiveTask(): any{
        return [
            authenticateJWT,
            this.additivesValidation.updateAdditiveTask(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.updateAdditiveTask(request, function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0005");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveTask', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/get-additive-count:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives count
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives count
     *     responses:
     *       200:
     *         description: Get additives count Successfully.
     * 
     */

    public getAdditiveCount(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getAdditiveCount(function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAdditiveCount', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    // /**
    //  * @swagger
    //  * /additives/get-additive-list:
    //  *   post:
    //  *     tags:
    //  *       - AdditiveController
    //  *     description:
    //  *       Get additives List Api
    //  *     produces:
    //  *       - application/json
    //  *     parameters:
    //  *       - name: body
    //  *         description: object
    //  *         in: body
    //  *         required: true
    //  *         schema:
    //  *           type: object
    //  *           required:
    //  *             - page
    //  *             - limit
    //  *           properties:
    //  *             plantStatusId:
    //  *               type: number
    //  *             taskStatus:
    //  *               type: number
    //  *             lastUpdatedBy:
    //  *               type: number
    //  *             assignedFrom:
    //  *               type: number
    //  *             assignedTo:
    //  *               type: number
    //  *             dueDateFrom:
    //  *               type: string
    //  *             dueDateTo:
    //  *               type: string
    //  *             source:
    //  *               type: string
    //  *             page:
    //  *               type: number
    //  *             limit:
    //  *               type: number
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant list display Successfully
    //  * 
    //  */

    // public getPlantTaskList(): any{
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.getPlantTaskList(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantTaskList(request, function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0006",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })

    //                 }

    //             } catch (err) {
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }


    /**
     * @swagger
     * /additives/add-regions:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives regions Api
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
     *             - additiveId
     *             - regionId
     *           properties:
     *             additiveId:
     *               type: number
     *             regionId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives region save Successfully
     * 
     */

    public addAdditivesRegions(): any{
        return[
            authenticateJWT,
            this.additivesValidation.addAdditivesRegions(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let regionData = {
                            additiveId: request.body.additiveId,
                            regionId:request.body.regionId,
                            createdBy: request.headers.userId  || 0
                        } 
                        additivesModel.addAdditivesRegions(regionData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0010", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'addAdditivesRegions', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-regions-list/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives resgions list by plant ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives resgions list by plant ID
     *     responses:
     *       200:
     *         description: Additive resgions list display Successfully.
     * 
     */

    public getAdditivesRegionsList(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditivesRegionsList(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0011",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditivesRegionsList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-regions-detail/{additiveRegionId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additive resgions details by additive region ID
     *     parameters:
     *       - in: path
     *         name: additiveRegionId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives resgions details by additive region ID
     *     responses:
     *       200:
     *         description: additives resgions details display Successfully.
     * 
     */

    public getAdditiveRegionsDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveRegionsDetail(parseInt(request.params.additiveRegionId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0012",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveRegionsDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/add-functionalities:
     *   post:
     *     tags:
     *       - AdditivesController
     *     summary: Add additives functionalities Api
     *     description:
     *       Add additives functionalities Api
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
     *             - additiveId
     *             - functionalityId
     *           properties:
     *             additiveId:
     *               type: number
     *             functionalityId:
     *               type: number
     *             additiveSubPart:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives functionalities save Successfully
     * 
     */

    public addFunctionalities(): any{
        return[
            authenticateJWT,
            this.additivesValidation.addFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let functionalitiesData = {
                            additiveId:request.body.additiveId,
                            functionalityId:request.body.functionalityId,
                            additiveSubPart:request.body.additiveSubPart ? request.body.additiveSubPart : null,
                            createdAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
                            createdBy: request.headers.userId  || 0
                        } 
                        additivesModel.addFunctionalities(functionalitiesData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'addFunctionalities', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/update-functionalities/{additiveFunctionalitiesId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     summary: update additives functionalities Api
     *     description:
     *       update additives functionalities Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveFunctionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             additiveId:
     *               type: number
     *             functionalityId:
     *               type: number
     *             additiveSubPart:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives functionalities updated Successfully
     * 
     */

    public updateAdditiveFunctionalities(): any{
        return[
            authenticateJWT,
            // this.additivesValidation.updateAdditiveFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        let functionalitiesData = {
                            additiveFunctionalitiesId: request.params.additiveFunctionalitiesId,
                            additiveId:request.body.additiveId ? request.body.additiveId : null,
                            functionalityId:request.body.functionalityId ? request.body.functionalityId : null,
                            additiveSubPart:request.body.additiveSubPart ? request.body.additiveSubPart : null,
                            updatedAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
                            updatedBy: request.headers.userId  || 0
                        } 

                        
                        additivesModel.updateAdditiveFunctionalities(functionalitiesData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0014", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveFunctionalities', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-functionalities-list/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives functionalities list by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives functionalities list by additive ID
     *     responses:
     *       200:
     *         description: Additives functionalities list display Successfully.
     * 
     */

    public getAdditiveFunctionalities(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveFunctionalities(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0015",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveFunctionalities', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-functionalities-detail/{additiveFunctionalitiesId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives functionalities detail by additive Functionalities ID
     *     parameters:
     *       - in: path
     *         name: additiveFunctionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives functionalities detail by additive Functionalities ID
     *     responses:
     *       200:
     *         description: Additives functionalities details display Successfully.
     * 
     */

    public getAdditiveFunctionalitiesDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveFunctionalitiesDetail(parseInt(request.params.additiveFunctionalitiesId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0016",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveFunctionalitiesDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/functionalities/{additiveFunctionalitiesId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete additives functionalities detail by additive functionalities ID
     *     parameters:
     *       - in: path
     *         name: additiveFunctionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete additives functionalities detail by additive functionalities ID
     *     responses:
     *       200:
     *         description: Additives functionalities Delete Successfully.
     * 
     */

    public deleteFunctionalitiesByid(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteFunctionalitiesByid(parseInt(request.params.additiveFunctionalitiesId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0017");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFunctionalitiesByid', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /additives/all-functionalities/{additiveId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete Additives functionalities by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete Additives functionalities by additive ID
     *     responses:
     *       200:
     *         description: Additives functionalities Delete Successfully.
     * 
     */

    public deleteFunctionalities(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteFunctionalities(parseInt(request.params.additiveId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0017");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFunctionalities', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/search?name={name}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives list detail by suggestion
     *     parameters:
     *       - in: path
     *         name: name
     *         schema:
     *           type: string
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives list detail by suggestion
     *     responses:
     *       200:
     *         description: Additives list display Successfully.
     * 
     */


    public seachAdditives(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.seachTasks(request.query, function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0004",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'seachAdditives', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/physico-chemical:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update physico chemical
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
     *             - additiveId
     *           properties:
     *             additiveId:
     *               type: number
     *             meltingFreezingPoint:
     *               type: string
     *             boilingPoint:
     *               type: string
     *             pka:
     *               type: string
     *             phMaximumConcentration:
     *               type: string
     *             moisture:
     *               type: string
     *             coefficentOfExpansion:
     *               type: string
     *             porosity:
     *               type: string
     *             density:
     *               type: string
     *             flammability:
     *               type: string
     *             thermalStability:
     *               type: string
     *             viscosity:
     *               type: string
     *             gelificationEmulsification:
     *               type: string
     *             crystallization:
     *               type: string
     *             adhesiveStrength:
     *               type: string
     *             cohesiveStrength:
     *               type: string
     *             zetaPotential:
     *               type: string
     *             titrableAcidity:
     *               type: string
     *             leaveningPower:
     *               type: string
     *             micMlcMicrobial:
     *               type: string
     *             oxidation:
     *               type: string
     *             compressiveStrength:
     *               type: string
     *             tensileStrength:
     *               type: string
     *             shearResistance:
     *               type: string
     *             others:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives updated Successfully
     * 
     */

    public updatePhysicoChemicalAdditives(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updatePhysicoChemicalAdditives(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additiveData: {[k:string]:any} ={
                            additive_id: request.body.additiveId ? request.body.additiveId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        request.body.meltingFreezingPoint ? additiveData.melting_freezing_point = request.body.meltingFreezingPoint : null;
                        request.body.boilingPoint ? additiveData.boiling_point = request.body.boilingPoint : null;
                        request.body.pka ? additiveData.pka = request.body.pka : null;
                        request.body.phMaximumConcentration ? additiveData.ph_maximum_concentration = request.body.phMaximumConcentration : null;
                        request.body.moisture ? additiveData.moisture = request.body.moisture : null;
                        request.body.coefficentOfExpansion ? additiveData.coefficent_of_expansion = request.body.coefficentOfExpansion : null;
                        request.body.porosity ? additiveData.porosity = request.body.porosity : null;
                        request.body.density ? additiveData.density = request.body.density : null;
                        request.body.flammability ? additiveData.flammability = request.body.flammability : null;
                        request.body.thermalStability ? additiveData.thermal_stability = request.body.thermalStability : null;
                        request.body.viscosity ? additiveData.viscosity = request.body.viscosity : null;

                        request.body.gelificationEmulsification ? additiveData.gelification_emulsification = request.body.gelificationEmulsification : null;
                        request.body.crystallization ? additiveData.crystallization = request.body.crystallization : null;
                        request.body.adhesiveStrength ? additiveData.adhesive_strength = request.body.adhesiveStrength : null;
                        request.body.cohesiveStrength ? additiveData.cohesive_strength = request.body.cohesiveStrength : null;
                        request.body.leaveningPower ? additiveData.leavening_power = request.body.leaveningPower : null;
                        request.body.micMlcMicrobial ? additiveData.mic_mlc_microbial = request.body.micMlcMicrobial : null;
                        request.body.oxidation ? additiveData.oxidation = request.body.oxidation : null;
                        request.body.compressiveStrength ? additiveData.compressive_strength = request.body.compressiveStrength : null;
                        request.body.tensileStrength ? additiveData.tensile_strength = request.body.tensileStrength : null;
                        request.body.shearResistance ? additiveData.shearResistance = request.body.shearResistance : null;
                        request.body.others ? additiveData.others = request.body.others : null;
                        request.body.zetaPotential ? additiveData.zetaPotential = request.body.zetaPotential : null;
                        request.body.titrableAcidity ? additiveData.titrableAcidity = request.body.titrableAcidity : null;

                        additivesModel.updatePhysicoChemicalAdditives(additiveData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePhysicoChemicalAdditives', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /additives/get-physico-chemical-detail/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a Additives physico detail by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a Additives physico detail by additive ID
     *     responses:
     *       200:
     *         description: Additives physico detail display Successfully.
     * 
     */

    public getPhysicoChemicalDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getPhysicoChemicalDetail(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0018",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPhysicoChemicalDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/organoleptic:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update organoleptic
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
     *             - additiveId
     *           properties:
     *             additiveId:
     *               type: number
     *             formShapeSize:
     *               type: string
     *             tastePurgeTrap:
     *               type: string
     *             juiciness:
     *               type: string
     *             greasiness:
     *               type: string
     *             texture:
     *               type: string
     *             hardness:
     *               type: string
     *             plasticity:
     *               type: string
     *             elasticity:
     *               type: string
     *             smell:
     *               type: string
     *             colorAppearance:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Data updated Successfully
     * 
     */

    public updateOrganolepticAdditives(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updateOrganolepticAdditives(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additivesData: {[k:string]:any} ={
                            additive_id: request.body.additiveId ? request.body.additiveId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        request.body.formShapeSize ? additivesData.form_shape_size = request.body.formShapeSize : null;
                        request.body.tastePurgeTrap ? additivesData.taste_purge_trap = request.body.tastePurgeTrap : null;
                        request.body.juiciness ? additivesData.juiciness = request.body.juiciness : null;
                        request.body.greasiness ? additivesData.greasiness = request.body.greasiness : null;
                        request.body.texture ? additivesData.texture = request.body.texture : null;
                        request.body.hardness ? additivesData.hardness = request.body.hardness : null;

                        request.body.plasticity ? additivesData.plasticity = request.body.plasticity : null;
                        request.body.elasticity ? additivesData.elasticity = request.body.elasticity : null;

                        request.body.smell ? additivesData.smell = request.body.smell : null;

                        request.body.colorAppearance ? additivesData.color_appearance = request.body.colorAppearance : null;

                        additivesModel.updateOrganolepticAdditives(additivesData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateOrganolepticAdditives', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/get-organoleptic-detail/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives organoleptic detail by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives organoleptic detail by additive ID
     *     responses:
     *       200:
     *         description: additive organoleptic detail display Successfully.
     * 
     */

    public getOrganolepticDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getOrganolepticDetail(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0019",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getOrganolepticDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/add-product-categories:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives product categories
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
     *             - additiveId
     *             - productCategoryId
     *           properties:
     *             additiveId:
     *               type: number
     *             productCategoryId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: additive product categories save Successfully
     * 
     */

    public addAdditiveProductCat(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addAdditiveProductCat(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let data = {
                            additiveId: request.body.additiveId,
                            productCategoryId: request.body.productCategoryId,
                            status: 1,
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        additivesModel.addAdditiveProductCat(data, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0020",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addAdditiveProductCat', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-product-categories-list/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives product categories by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives product categories by additive ID
     *     responses:
     *       200:
     *         description: additives product categories display Successfully.
     * 
     */

    public getAdditiveProductCatList(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveProductCatList(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0021",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveProductCatList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-product-categories-detail/{additiveProductCatId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives product categories detail by additive categories ID
     *     parameters:
     *       - in: path
     *         name: additiveProductCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives product categories detail by additive categories ID
     *     responses:
     *       200:
     *         description: additives product categories display Successfully.
     * 
     */

    public getProductCatDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getProductCatDetail(parseInt(request.params.additiveProductCatId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0021",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0004");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getProductCatDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/product-categories/{additiveProductCatId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete additives product categories by additive categories ID
     *     parameters:
     *       - in: path
     *         name: additiveProductCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete additives product categories by additive categories ID
     *     responses:
     *       200:
     *         description: Additive product categories Delete Successfully.
     * 
     */

    public deleteProductCatByid(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteProductCatByid(parseInt(request.params.additiveProductCatId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0022");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteProductCatByid', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/all-product-categories/{additiveId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete all additives product categories by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete all additives product categories by additive ID
     *     responses:
     *       200:
     *         description: Additive product categories Delete Successfully.
     * 
     */

    public deleteProductCat(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteProductCat(parseInt(request.params.additiveId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0022");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteProductCat', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/add-food-categories:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives food categories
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
     *             - additiveId
     *             - foodCategoryId
     *           properties:
     *             additiveId:
     *               type: number
     *             foodCategoryId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive food categories save Successfully
     * 
     */

    public addAdditiveFoodCat(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addAdditiveFoodCat(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additiveData = {
                            additiveId: request.body.additiveId,
                            foodCategoryId: request.body.foodCategoryId,
                            status: 1,
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        additivesModel.addAdditiveFoodCat(additiveData, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0023",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addAdditiveFoodCat', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-food-categories-list/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives food categories by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a food product categories by additive ID
     *     responses:
     *       200:
     *         description: Additive food categories display Successfully.
     * 
     */

    public getAdditiveFoodCatList(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveFoodCatList(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0024",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveFoodCatList', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-food-categories-detail/{additiveFoodCatId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives food categories detail by additive categories ID
     *     parameters:
     *       - in: path
     *         name: additiveFoodCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives food categories detail by additive categories ID
     *     responses:
     *       200:
     *         description: Additive food categories display Successfully.
     * 
     */

    public getFoodCatDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getFoodCatDetail(parseInt(request.params.additiveFoodCatId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0024",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getFoodCatDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/food-categories/{additiveFoodCatId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete additives food categories by additive categories ID
     *     parameters:
     *       - in: path
     *         name: additiveFoodCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete additives food categories by additive categories ID
     *     responses:
     *       200:
     *         description: Additive food categories Delete Successfully.
     * 
     */

    public deleteFoodCatByid(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteFoodCatByid(parseInt(request.params.additiveFoodCatId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0025");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFoodCatByid', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/all-food-categories/{additiveId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete all additives food categories by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete all food product categories by additive ID
     *     responses:
     *       200:
     *         description: Additive Food categories Delete Successfully.
     * 
     */

    public deleteFoodCat(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteFoodCat(parseInt(request.params.additiveId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0025");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFoodCat', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/add-replacements:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives replacements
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
     *             - additiveId
     *             - plantFunctionalityId
     *             - plantExtractionId
     *           properties:
     *             additiveId:
     *               type: number
     *             plantFunctionalityId:
     *               type: number
     *             plantExtractionId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive replacement save Successfully
     * 
     */

    public addReplacement(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addReplacement(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additiveData = {
                            additiveId: request.body.additiveId,
                            plantFunctionalityId: request.body.plantFunctionalityId,
                            plantExtractionId: request.body.plantExtractionId,
                            productCategory: request.body.productCategory || [],
                            foodCategory: request.body.foodCategory || [],
                            createdBy: request.headers.userId || 0
                        };

                        additivesModel.addReplacement(additiveData, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0028",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addReplacement', null, "additivesController")
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/update-replacements/{additiveReplacementId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       update additives replacements
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveReplacementId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             plantFunctionalityId:
     *               type: number
     *             plantExtractionId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive replacement updated Successfully
     * 
     */

    public updateAdditiveReplacement(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updateReplacement(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additiveData = {
                            additiveReplacementId: request.params.additiveReplacementId,
                            plantFunctionalityId: request.body.plantFunctionalityId ? request.body.plantFunctionalityId : null,
                            plantExtractionId: request.body.plantExtractionId ? request.body.plantExtractionId : null,
                            updatedBy: request.headers.userId || 0
                        };

                        additivesModel.updateReplacement(additiveData, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0028",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateAdditiveReplacement', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/get-replacements-list/{additiveId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives replacement list by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             page:
     *               type: number
     *             limit:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives replacement list by additive Id.
     *     responses:
     *       200:
     *         description: Additives replacement list display Successfully
     * 
     */

    public getAdditiveReplacement(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveReplacement(parseInt(request.params.additiveId), request, function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0045",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacement', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/replacements/{additiveReplacementId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete additives replacements by additive replacement ID
     *     parameters:
     *       - in: path
     *         name: additiveReplacementId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete additives replacements by additive replacement ID
     *     responses:
     *       200:
     *         description: Additive replacements Delete Successfully.
     * 
     */

    public deleteReplacementById(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteReplacementById(parseInt(request.params.additiveReplacementId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0029");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteReplacementById', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/add-replacements-regions:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives replacements regions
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
     *             - combinationId
     *             - regionId
     *           properties:
     *             combinationId:
     *               type: number
     *             regionId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive replacement regions save Successfully
     * 
     */

    public addReplacementRegions(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addReplacementRegions(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additiveData = {
                            combinationId: request.body.combinationId,
                            regionId: request.body.regionId,
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        additivesModel.addReplacementRegions(additiveData, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0030",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addReplacementRegions', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/get-replacements-regions/{id}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives replacement regions by ID
     *     parameters:
     *       - in: path
     *         name: id
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Get a additives replacement regions by ID
     *     responses:
     *       200:
     *         description: Additives replacement regions detail display Successfully.
     * 
     */

    public getAdditiveReplacementRegions(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveReplacementRegions(parseInt(request.params.id), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0032",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacementRegions', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/replacements-regions/{id}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete additives replacements regions by ID
     *     parameters:
     *       - in: path
     *         name: id
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete additives replacements regions by ID
     *     responses:
     *       200:
     *         description: Additive replacements regions Delete Successfully.
     * 
     */

    public deleteReplacementRegionsById(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteReplacementRegionsById(parseInt(request.params.id), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0033");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteReplacementRegionsById', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /additives/list-paginate:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives list
     *     parameters:
     *       - name: keyword
     *         in: query
     *         type: string
     *         required: false
     *         description: search additive by keyword name
     *       - name: page
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get additive list by page
     *       - name: limit
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get additive list by limit
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get additives list Successfully.
     */


    public getAdditivesListWithPagination(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const keyword: string = request.query.keyword ? request.query.keyword.toString() : null;
                        const page: number = request.query.page ? +request.query.page : null;
                        const limit: number = request.query.limit ? +request.query.limit : null;
                        additivesModel.getAdditivesListWithPagination(keyword, page, limit, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'getAdditivesListWithPagination', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/add-status-to-rework/{additiveId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add status to rework
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant reassigned Successfully
     * 
     */

    public reworkStatus(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let userId = request.headers.userId || 0;
                        additivesModel.reworkStatusAdditive(parseInt(request.params.additiveId), userId, request, function (error: boolean, code: any, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


                    }
                } catch (error) {
                    createLog(error, 'reworkStatus', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


 /**
     * @swagger
     * /additives/get-suggestions-list/{additiveId}/{functionalitiesId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives suggestions list by additive ID
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           properties:
     *             page:
     *               type: number
     *             limit:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives suggestions list by additive Id.
     *     responses:
     *       200:
     *         description: Additives suggestions list display Successfully
     * 
     */

    public getAdditiveSuggestions(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveReplacement(parseInt(request.params.additiveId), request, function (error: boolean, data: any) {
                            let plantReplacement = [];
                            if (!error) {
                                data.rowList.forEach(plant => {
                                    plantReplacement.push(plant.data.plantName.value)
                                })

                                return plantsModel.searchAdditiveSmartReplacement(parseInt(request.params.functionalitiesId), plantReplacement, function (err: boolean, data: any) {
                                    if (!err) {
                                        return apiResponse.successResponseWithData(response, "ADTIVE0045", data);
                                    }
                                    return apiResponse.unauthorizedResponse(response, "GEN0007");
                                })
                            }
                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveSuggestions', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


     
    /**
     * @swagger
     * /additives/csv-bulkupload:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additives Bulkupload
     *     consumes:
     *       - multipart/form-data
     *     parameters:
   *       - in: formData
     *         name: csv
     *         type: file
     *         description: File uploaded Successfully
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description:  File uploaded Successfully
     * 
     */       
            
    public csvBulkuploadAdditive(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });
                        s3.fileUploadOnLocal('uploadAdditiveBulkDocs', subFolderName, request, response, ['csv'], function (err) {

                            if (err) {
                                return apiResponse.ErrorResponse(response, "GEN0014");
                            } else {
                                try {
                                    if (request.files && request.files[0]) {
                                        var file = request.files[0];
                                        var jsonData: { [key: string]: any } = {};
                                        var bulkDataList = [];
                                        var wb = xlsx.readFile(file.path, { raw: true });
                                        let userId = request.headers.userId;
                                        rimraf(file.destination, function () { }); //delete uploaded file affter reading data
                                        if (wb && wb.SheetNames && wb.SheetNames[0] && wb.Sheets[wb.SheetNames[0]]) {
                                            var data: any = bulkUpload.readBulkFile(wb.Sheets[wb.SheetNames[0]]);

                                            if (data && data.length) {
                                                var dataList: { [k: string]: any } = bulkUpload.processCsvAdditiveData(data);
                                                if (dataList.missingFields.length) {
                                                    let msg = `Field(s) are missing - ${dataList.missingFields}`;
                                                    return apiResponse.ErrorResponseWithMsgStage(response, "GEN0017", msg, 1, null);
                                                }

                                                bulkUpload.bulkDuplicate(data, 'additive', function (err, errData) {
                                                    if (err) {
                                                        let msg = "";

                                                        if (Object.keys(errData.combinationCheck).length) {
                                                          
                                                            let errorIndex = Object.keys(errData.combinationCheck).toString();
                                                            msg = `Duplicate Records found`;
                                                            let responseData: { [key: string]: any } = {};
                                                                responseData = {
                                                                    data: errData.combinationCheck ? errData.combinationCheck : null,
                                                                    dataList: dataList.additiveList,
                                                                    field: Object.keys(errData.combinationCheck) ? Object.keys(errData.combinationCheck) : null,
                                                                }
                                                                return apiResponse.ErrorResponseWithMsgStage(response, "GEN0020", msg, 2, responseData);       
                                                        }
                                                    } else {
                                                        
                                                        bulkDataList = bulkDataList.concat(dataList.additiveList);
                                                        jsonData.bulkDataList = bulkDataList;

                                                        let validation: { [key: string]: any } = bulkUpload.additivesValidation(dataList.additiveList);

                                                        if (validation.data && Object.keys(validation.data).length) {
                                                            let data = {
                                                                dataList: dataList.additiveList,
                                                                data: validation.data,
                                                                field: validation.fields
                                                            }

                                                            return apiResponse.ErrorResponseWithMsgStage(response, "GEN0019", null, 2, data);
                                                        }

                                                        additivesModel.saveAdditiveBulkuploadData(dataList.additiveList, userId, function (error: boolean, data: any, code: string, stage: number) {

                                                            if (error) {
                                                                let responseData = {
                                                                    dataList: dataList.additiveList,
                                                                    data: data ? data.data : null,
                                                                    field: data ? data.fields : null,
                                                                    lookup: data ? data.lookup : null
                                                                }

                                                                return apiResponse.ErrorResponseWithMsgStage(response, code, null, stage, responseData);
                                                            }

                                                            return apiResponse.successResponseWithData(response, code, data);
                                                        })
                                                    }
                                                });

                                            } else {
                                                return apiResponse.ErrorResponse(response, "GEN0017");
                                            }
                                        }
                                    } else {
                                        return apiResponse.ErrorResponse(response, "GEN0015");
                                    }
                                } catch (error) {
                                    return apiResponse.ErrorResponse(response, "GEN0004");
                                }
                            }
                        })
                    }
                } catch (error) {
                    createLog(error, 'csvBulkuploadAdditive', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


     /**
     * @swagger
     * /additives/json-bulkupload:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive json Bulkupload
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           items:
     *             additiveBulkuploadList:
     *               type: object
     *               properties:
     *                 name:
     *                   type: string
     *                 functionality:
     *                   type: string
     *                 productCategory:
     *                   type: string
     *                 foodCategory:
     *                   type: string
     *                 remarks:
     *                   type: string
     *                 comments:
     *                   type: string
     *                 eNumber:
     *                   type: string
     *                 maxLevel:
     *                   type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives save Successfully
     * 
     */

      public jsonBulkuploadAdditives(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        try {
                            let additiveList = request.body.additiveBulkuploadList;
                            let userId = request.headers.userId || 0;

                            bulkUpload.bulkDuplicateJson(additiveList, 'additive', function (err, errData, additiveData) {
                                if (err) {

                                    let msg = "";
                             
                                    if (Object.keys(errData.combinationCheck).length) {

                                        let errorIndex = Object.keys(errData.combinationCheck).toString();
                                        msg = `Duplicate Records found`;
                                        let responseData: { [key: string]: any } = {};
                                        
                                        responseData = {
                                            data: errData.combinationCheck ? errData.combinationCheck : null,
                                            dataList: additiveData ? additiveData : null,
                                            field: Object.keys(errData.combinationCheck) ? Object.keys(errData.combinationCheck) : null,
                                            //isDataValidType: errData.isDataValidType ? errData.isDataValidType : null
                                        }
                                        return apiResponse.ErrorResponseWithMsgStage(response, "GEN0020", msg, 2, responseData);
                                    }
                                }
                                else {
                                    let validation: { [key: string]: any } = bulkUpload.additivesValidation(additiveList);

                                    if (validation.data && Object.keys(validation.data).length) {
                                        let data = {
                                            dataList: additiveList,
                                            data: validation.data,
                                            field: validation.fields,
                                        }

                                        return apiResponse.ErrorResponseWithMsgStage(response, "GEN0019", null, 2, data);
                                    }

                                    additivesModel.saveAdditiveBulkuploadData(additiveList, userId, function (error: boolean, data: any, code: string, stage: number) {

                                        if (error) {
                                            let responseData = {
                                                dataList: additiveList,
                                                data: data ? data.data : null,
                                                field: data ? data.fields : null,
                                                lookup: data ? data.lookup : null
                                            }

                                            return apiResponse.ErrorResponseWithMsgStage(response, code, null, 3, responseData);
                                        }

                                        return apiResponse.successResponseWithData(response, code, data);
                                    })
                                }
                            });

                        } catch (error) {
                            return apiResponse.ErrorResponse(response, "GEN0004");
                        }
                    }
                } catch (error) {
                    createLog(error, 'jsonBulkuploadAdditives', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/additive-fields-lookup:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get additve lookup fields list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get additve lookup fields list
     *     responses:
     *       200:
     *         description: Additve lookup fields list displayed Successfully.
     * 
     */
    public additiveFieldsLookup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.additiveFieldsLookup( function (error, data,code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'additiveFieldsLookup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


     /**
     * @swagger
     * /additives/delete-plant-replacement/{additiveReplacementId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive delete additive plant replacement
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveReplacementId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives replacement deleted successfully
     * 
     */

    public deleteAdditiveReplacement(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        let additiveReplacementId = request.params.additiveReplacementId;
                        
                        additivesModel.deleteAdditiveReplacement(additiveReplacementId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteAdditiveReplacement', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

     /**
     * @swagger
     * /additives/create-replacement-group/{additiveId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Create additive replacement group
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: body
     *         name: body
     *         schema:
     *           type: object
     *           required:
     *             - groupData
     *             - groupName
     *             - additiveId
     *             - functionalityId
     *           properties:
     *             groupData:
     *               type: object
     *             groupName:
     *               type: string
     *             additiveId:
     *               type: integer
     *             functionalityId:
     *               type: integer
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives replacement group created successfully
     * 
     */

    public createAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const additiveId = +request.params.additiveId;
                        const userId = +request.headers.userId;
                        let data = request.body
                        additivesModel.createAdditiveReplacementGroup(additiveId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


      /**
     * @swagger
     * /additives/update-replacement-group/{additiveId}/{groupId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Delete additive replacement group
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: groupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - in: body
     *         name: body
     *         schema:
     *           type: object
     *           required:
     *             - groupData
     *             - groupName
     *             - additiveId
     *             - functionalityId
     *           properties:
     *             groupData:
     *               type: object
     *             groupName:
     *               type: string
     *             additiveId:
     *               type: integer
     *             functionalityId:
     *               type: integer
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives replacement group updated successfully
     * 
     */

    public updateAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additiveId = +request.params.additiveId;
                        let groupId = +request.params.groupId;
                        let userId = +request.headers.userId;
                        let data = request.body;

                        additivesModel.updateAdditiveReplacementGroup(groupId, userId, additiveId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


      /**
     * @swagger
     * /additives/delete-replacement-group/{additiveId}/{groupId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive delete additive replacement group
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: groupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives group deleted successfully
     * 
     */


    public deleteAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additiveId = +request.params.additiveId;
                        let groupId = +request.params.groupId;

                        additivesModel.deleteAdditiveReplacementGroup(groupId, additiveId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

        /**
     * @swagger
     * /additives/get-additive-replacement-groups/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Get additive replacement group
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives group fetched successfully
     * 
     */


    public getAdditiveReplacementGroups(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additiveId = +request.params.additiveId;

                        additivesModel.getAdditiveReplacementGroupDetails(additiveId, request, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacementGroups', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


 /**
     * @swagger
     * /additives/food-categories-lookup:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Get food category
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Food categories fetched successfully
     * 
     */


    public getFoodCategories(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getFoodCategories(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getFoodCategories', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
     * @swagger
     * /additives/product-categories-lookup:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Get product category
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Product categories fetched successfully
     * 
     */

    public getProductCategories(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getProductCategories(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getProductCategories', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

       /**
     * @swagger
     * /additives/replacement-group-log-tags:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Get replacement group log tags
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Replacement group tags fetched successfully
     * 
     */

    public getReplacementGroupLogTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getReplacementGroupLogTags(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getReplacementGroupLogTags', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
     * @swagger
     * /additives/create-replacement-group-logs/:additiveId/:additiveReplacementGroupId:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Create replacement group logs
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: additiveReplacementGroupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives group log created successfully
     * 
     */

    public addLogForGroupReplacement(): any {
        return [
            authenticateJWT,
            //this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id :number = +request.headers.userId || 0;

                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {

                                let ReplacementGroupDataForLogs = {
                                    additiveId: parseInt(request.params.additiveId),
                                    additiveReplacementGroupId: parseInt(request.params.additiveReplacementGroupId),
                                    comment: request.body.comment,
                                    status: 1
                                }
                                additivesModel.AddAdditiveReplacementGroupLog(ReplacementGroupDataForLogs, user_id, function (error: boolean, replacementGroupLogData: any, code: string) {
                                    if (error) { 
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {

                                        if (request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadAdditiveReplacementGroupLogDocs', 'additiveReplacementGroupLog/files', subFolderName, request, response, ['files'], replacementGroupLogData.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "additive_replacement_group_log_id": replacementGroupLogData.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                    
                                                    additivesModel.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, files, tags, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            additivesModel.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, [], tags, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                    }
                } catch (err) {
                    createLog(err, 'addLogForGroupReplacement', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /additives/update-replacement-group-logs/{additiveId}/{additiveReplacementGroupId}/{additiveReplacementLogId}:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Update replacement group logs
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: additiveReplacementGroupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - in: path
     *         name: additiveReplacementLogId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement log id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives group log updated successfully
     * 
     */

    public updateAdditiveReplacementGroupLog(): any {
        return [
            authenticateJWT,
           // this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id :number = +request.headers.userId;

                        let ReplacementDataForLogs = {
                            additiveId: parseInt(request.params.additiveId),
                            additiveReplacementGroupId: parseInt(request.params.additiveReplacementGroupId),
                            id: parseInt(request.params.additiveReplacementLogId),
                            comment: request.body.comment,
                        }
                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            let fileIds: number[] = request.body && request.body.fileIds ? request.body.fileIds.split(",") : [];
                            // Limit number of files

                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                additivesModel.updateAdditiveReplacementGroupLog(ReplacementDataForLogs, user_id, function (error: boolean, replacementLogDataObj: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        if (request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadAdditiveReplacementGroupLogDocs', 'additiveReplacementGroupLog/files', subFolderName, request, response, ['files'], ReplacementDataForLogs.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "additive_replacement_group_log_id": ReplacementDataForLogs.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                                    additivesModel.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, files, tags, fileIds, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            additivesModel.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, [], tags, fileIds, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                    }
                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementGroupLog', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


       /**
     * @swagger
     * /additives/additive-replacement-group-log-details/:additiveId/:additiveReplacementGroupId:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Get replacement group log detail
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: additiveReplacementGroupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Replacement group log detail fetched successfully
     * 
     */

    public getAdditiveReplacementGroupLogDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let additveId = +request.params.additiveId;
                        let additiveReplacementGroupId = +request.params.additiveReplacementGroupId;

                            additivesModel.getAdditiveReplacementGroupLogDetail(additveId, additiveReplacementGroupId, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                 
                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacementGroupLogDetail', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

       /**
     * @swagger
     * /additives/update-replacement-group-log-status/{additiveId}/{additiveReplacementGroupId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Additive Update replacement group log status
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: additiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive id
     *       - in: path
     *         name: additiveReplacementGroupId
     *         schema:
     *           type: integer
     *         required: true
     *         description: Additive replacement group id
     *       - in: body
     *         name: body
     *         schema:
     *           type: object
     *           required:
     *             - isApproved
     *           properties:
     *             isApproved:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Replacement group status updated successfully
     * 
     */

    public approveAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = +request.headers.userId;
                        let additveId = +request.params.additiveId;
                        let additiveReplacementGroupId = +request.params.additiveReplacementGroupId;
                        let approvedStatus = request.body.isApproved;

                        additivesModel.approveAdditiveReplacementGroup(additveId, additiveReplacementGroupId, userId, approvedStatus, function (error: boolean,code: string, data: any ) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'approveAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    public updateAdditiveReplacementTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = +request.headers.userId;
                        let additveId = +request.params.additiveId;
                        let additiveReplacementId = +request.params.additiveReplacementId;

                        let dataSet = {
                            productCategory: request.body.productCategory || [],
                            foodCategory: request.body.foodCategory || [],
                        }

                        additivesModel.updateAdditiveReplacementTags(additveId, additiveReplacementId, userId, dataSet, function (error: boolean, code: string, data: any) {
                    
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementTags', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    public getAdditivePlantReplacementTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additveId = +request.params.additiveId;
                        let additiveReplacementId = +request.params.additiveReplacementId;

                        additivesModel.getAdditivePlantReplacementTags(additveId, additiveReplacementId, function (error: boolean, code: string, data: any) {
                            console.log(error,);
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAdditivePlantReplacementTags', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

     /**
     * @swagger
     * /additives/replacement-group-properties/{replacementGroupId}/{functionalityId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Get a Additives Replacement Group properties
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: replacementGroupId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: false
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives Replacement Group Properties display Successfully.
     * 
     */
     public getReplacementGroupProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let replacementGroupId = +request.params.replacementGroupId;
                        let functionalityId = +request.params.functionalityId;
                        let functionalityName = request.body.functionalityName || '';
                        additivesModel.getReplacementGroupProperties(replacementGroupId, functionalityId, functionalityName, function (error, data, code) {
                            if (error) {
                                return apiResponse.notFoundResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getReplacementGroupProperties', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
     /**
     * @swagger
     * /additives/update-replacement-group-properties/{replacementGroupId}/{functionalityId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update properties
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: false
     *         schema:
     *           type: object
     *           required:
     *             - replacementGroupId
     *             - propertyName
     *             - propertyValue
     *           properties:
     *             replacementGroupId:
     *               type: number
     *             propertyName:
     *               type: string
     *             propertyValue:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Data updated Successfully
     * 
     */
     public updateReplacementGroupProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        let replacementGroupId = +request.params.replacementGroupId;
                        let userId = +request.headers.userId;
                        let functionalityId = +request.params.functionalityId;

                        additivesModel.updateReplacementGroupProperties(request, replacementGroupId, userId, functionalityId, function (error: boolean, code: any) {

                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }

                            return apiResponse.unauthorizedResponse(response, code);
                        })
                    }
                } catch (error) {
                    createLog(error, 'updateAdditiveProperties', null, "additivesController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


}

export default AdditivesController;