import { Request, Response } from 'express';
import * as fs from 'fs';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import * as xlsx from 'xlsx';
import * as rimraf from 'rimraf';
import { validationResult } from "express-validator";
import PlantsValidation from "./validation/plantsValidation";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import functionalitiesModel from "../models/functionalityModel";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import s3 from "../helpers/S3";
import bulkUpload from "../helpers/bulkUpload";
import * as mailer from "../helpers/mailer";
import responseCode from "../helpers/response";
import {createLog} from "../models/loggerModel";


import { addLabSample, addLabSampleValidation, updateLabSampleValidation } from 'src/interface/plant';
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
     *           properties:
     *             commonName:
     *               type: string
     *             scientificName:
     *               type: string
     *             foodCategoryId:
     *               type: number
     *             species:
     *               type: string
     *             genus:
     *               type: string
     *             family:
     *               type: string
     *             edibleRating:
     *               type: string
     *             remarks:
     *               type: string
     *             edibleParts:
     *               type: string
     *             sourceId:
     *               type: number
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

                        let plantData = {
                            commonName: request.body.commonName,
                            scientificName: request.body.scientificName,
                            foodCategoryId: request.body.foodCategoryId,
                            species: request.body.species,
                            genus: request.body.genus,
                            family: request.body.family,
                            edibleRating: request.body.edibleRating,
                            remarks: request.body.remarks,
                            edibleParts: request.body.edibleParts,
                            sourceId: request.body.sourceId,
                            status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            createdBy: request.headers.userId,
                        };

                        plantsModel.addPlants(plantData, function (error: boolean, data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0001", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addPlants', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/update/{plantId}:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update plants Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - commonName
     *           properties:
     *             commonName:
     *               type: string
     *             scientificName:
     *               type: string
     *             family:
     *               type: string
     *             remarks:
     *               type: string
     *             edibleParts:
     *               type: string
     *             comment:
     *               type: string
     *             edibleUse:
     *               type: string
     *             sourceId:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant updated Successfully
     * 
     */

    public updatePlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePlants(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plantId: parseInt(request.params.plantId),
                            commonName: request.body.commonName ? request.body.commonName : null,
                            updatedBy: request.headers.userId,
                        };

                        request.body.scientificName !== null ? plantData.scientificName = request.body.scientificName : null;
                        request.body.family !== null ? plantData.family = request.body.family : null;
                        request.body.remarks !== null ? plantData.remarks = request.body.remarks : null;
                        request.body.comment !== null ? plantData.comment = request.body.comment : null;
                        request.body.edibleParts !== null ? plantData.edibleParts = request.body.edibleParts : null;
                        request.body.edibleUse !== null ? plantData.edibleUse = request.body.edibleUse : null
                        request.body.sourceId !== null ? plantData.sourceId = request.body.sourceId : null

                        plantsModel.updatePlants(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0003", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/update-status/{plantId}:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update plants status Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant updated Successfully
     * 
     */

    public updatePlantStatus(): any {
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
                        plantsModel.updatePlantsStatus(parseInt(request.params.plantId), userId, request, function (error: boolean, code: any, data) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePlantStatus', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/detail/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants detail by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants detail by plant ID
     *     responses:
     *       200:
     *         description: Get plant detail Successfully.
     * 
     */

    public plantDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.getPlantDetail(parseInt(request.params.plantId), function (error, data, code) {
                            if (error) {
                                return apiResponse.notFoundResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'plantDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/source-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants source list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants source list
     *     responses:
     *       200:
     *         description: Plant source list display Successfully.
     * 
     */

    public getSourceList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getSourceList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getSourceList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/form-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants form list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants form list
     *     responses:
     *       200:
     *         description: Form list display Successfully.
     * 
     */

    public getFormList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getFormList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getFormList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/status-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants status list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants status list
     *     responses:
     *       200:
     *         description: Plant status list display Successfully.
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

                        plantsModel.getStatusList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getStatusList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/last-updated-by-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants task last updated by list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants task last updated by listt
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

                        plantsModel.getLastUpdatedBy(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getLastUpdatedBy', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/assigned-from-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get assigned from list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get assigned from list
     *     responses:
     *       200:
     *         description: assigned from list display Successfully.
     * 
     */

    public getAssignedFromList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getAssignedFromList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAssignedFromList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/assigned-to-list:
     *   get:
     *     tags:
     *       - PlantsController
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

                        plantsModel.getAssignedToList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAssignedToList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/filters-list:
     *   get:
     *     tags:
     *       - PlantsController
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
                        let userId = +request.headers.userId || 0;
                        
                        plantsModel.getFiltersList(userId,function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getFiltersList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-activity-log/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get activity log
     *     parameters:
     *       - in: path
     *         name: plantId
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

                        plantsModel.getActivityLog(parseInt(request.params.plantId), request, function (error, data) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0011", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");

                        })
                    }

                } catch (err) {
                    createLog(err, 'getActivityLog', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants list
     *     responses:
     *       200:
     *         description: Get plant list Successfully.
     * 
     */

    public plantList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'plantList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/update-task:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update plants task Api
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
     *             properties:
     *               plantId:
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
     *         description: Plant save Successfully
     * 
     */

    public updatePlantTask(): any {
        return [
            authenticateJWT,
            // this.plantsValidation.updatePlantTask(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.updatePlantTask(request, function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0006");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'updatePlantTask', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-plant-count:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants count
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants count
     *     responses:
     *       200:
     *         description: Get plant count Successfully.
     * 
     */

    public getPlantCount(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantCount(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getPlantCount', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-plant-list:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Get plants List Api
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
     *             sourceId:
     *               type: number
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
     *         description: Plant list display Successfully
     * 
     */

    public getPlantTaskList(): any {
        return [
            authenticateJWT,
            this.plantsValidation.getPlantTaskList(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantTaskList(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0005", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantTaskList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-task-detail/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants task detail by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants task detail by plant ID
     *     responses:
     *       200:
     *         description: Plant task detail Successfully.
     * 
     */


    public getPlantTaskDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantTaskDetail(parseInt(request.params.plantId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0004", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantTaskDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/task/{plantTaskId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants task detail by plant task ID
     *     parameters:
     *       - in: path
     *         name: plantTaskId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete plants task detail by plant task ID
     *     responses:
     *       200:
     *         description: Plant Task Delete Successfully.
     * 
     */

    public deletePlantTaskByid(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deletePlantTaskByid(parseInt(request.params.plantTaskId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0009");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deletePlantTaskByid', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/all-task/{plantId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants task list by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete plants task list by plant ID
     *     responses:
     *       200:
     *         description: Plant Task list Delete Successfully.
     * 
     */

    public deletePlantTask(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deletePlantTask(parseInt(request.params.plantId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0009");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deletePlantTask', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/add-regions:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants regions Api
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
     *             - plantId
     *             - regionId
     *           properties:
     *             plantId:
     *               type: number
     *             regionId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant save Successfully
     * 
     */

    public addPlantRegions(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addPlantRegions(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let regionData = {
                            plantId: request.body.plantId,
                            regionId: request.body.regionId,
                            createdBy: request.headers.userId || 0
                        }
                        plantsModel.addPlantRegions(regionData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "REGION0002", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'addPlantRegions', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-regions-list/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants resgions list by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants resgions list by plant ID
     *     responses:
     *       200:
     *         description: Plant resgions list display Successfully.
     * 
     */

    public getPlantRegionsList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantRegionsList(parseInt(request.params.plantId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "REGION0003", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantRegionsList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-regions-detail/{plantRegionId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants resgions details by plant region ID
     *     parameters:
     *       - in: path
     *         name: plantRegionId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants resgions details by plant region ID
     *     responses:
     *       200:
     *         description: Plant resgions details display Successfully.
     * 
     */

    public getPlantRegionsDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantRegionsDetail(parseInt(request.params.plantRegionId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "REGION0004", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantRegionsDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /plants/add-functionalities:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Add plants functionalities Api
     *     description:
     *       Add plants functionalities Api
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
     *             - plantId
     *             - plantPart
     *             - functionality
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             functionality:
     *               type: number
     *             explanation:
     *               type: string
     *             bioActiveCompounds:
     *               type: string
     *             comment:
     *               type: string
     *             source:
     *               type: number
     *             sourceLink:
     *               type: string
     *             edibleParts:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant functionalities save Successfully
     * 
     */

    public addFunctionalities(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        createLog(errors, 'addFunctionalities', errors, "plantsController");
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let functionalitiesData = {
                            plantId: request.body.plantId,
                            plantPartId: request.body.plantPart,
                            functionalityId: request.body.functionality,
                            explanation: request.body.explanation ? request.body.explanation : null,
                            bioActiveCompounds: request.body.bioActiveCompounds ? request.body.bioActiveCompounds : null,
                            comment: request.body.comment ? request.body.comment : null,
                            edibleParts: request.body.edibleParts ? request.body.edibleParts : null,
                            sourceId: request.body.source ? request.body.source : null,
                            sourceLink: request.body.sourceLink ? request.body.sourceLink : null,
                            createdBy: request.headers.userId || 0
                        }
                        plantsModel.addFunctionalities(functionalitiesData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0010", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'addFunctionalities', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/update-functionalities/{plantFunctionalitiesId}:
     *   put:
     *     tags:
     *       - PlantsController
     *     summary: update plants functionalities Api
     *     description:
     *       update plants functionalities Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantFunctionalitiesId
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
     *             plantId:
     *               type: number
     *             plantPart:
     *               type: number
     *             functionality:
     *               type: number
     *             explanation:
     *               type: string
     *             bioActiveCompounds:
     *               type: string
     *             comment:
     *               type: string
     *             source:
     *               type: number
     *             sourceLink:
     *               type: string
     *             edibleParts:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant functionalities updated Successfully
     * 
     */

    public updatePlantFunctionalities(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePlantFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let functionalitiesData = {
                            plantFunctionalitiesId: request.params.plantFunctionalitiesId,
                            plantId: request.body.plantId !== null ? request.body.plantId : null,
                            plantPartId: request.body.plantPart !== null ? request.body.plantPart : null,
                            functionalityId: request.body.functionality !== null ? request.body.functionality : null,
                            explanation: request.body.explanation !== null ? request.body.explanation : null,
                            bioActiveCompounds: request.body.bioActiveCompounds !== null ? request.body.bioActiveCompounds : null,
                            comment: request.body.comment !== null ? request.body.comment : null,
                            edibleParts: request.body.edibleParts !== null ? request.body.edibleParts : null,
                            sourceId: request.body.source !== null ? request.body.source : null,
                            sourceLink: request.body.sourceLink !== null ? request.body.sourceLink : null,
                            updatedBy: request.headers.userId || 0
                        }

                        plantsModel.updatePlantFunctionalities(functionalitiesData, function (error: boolean, data: any) {


                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0010", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'updatePlantFunctionalities', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-functionalities-list/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants functionalities list by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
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
     *         description: Get a plants functionalities list by plant ID
     *     responses:
     *       200:
     *         description: plants functionalities list display Successfully.
     * 
     */

    public getPlantFunctionalities(): any {
        return [
            authenticateJWT,
            this.plantsValidation.getPlantFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFunctionalities(parseInt(request.params.plantId), request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFunctionalities', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-functionalities-list/{plantId}/{functionalitiesId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants functionalities list by plant ID and functionalities Id
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: functionalitiesId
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
     *         description: Get a plants functionalities list by plant ID
     *     responses:
     *       200:
     *         description: plants functionalities list display Successfully.
     * 
     */

    public getPlantFunctionalitiesByFunctionalityId(): any {
        return [
            authenticateJWT,
            this.plantsValidation.getPlantFunctionalities(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFunctionalitiesByFunctionalityId(parseInt(request.params.plantId), parseInt(request.params.functionalitiesId), request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFunctionalitiesByFunctionalityId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-functionalities-by-plantpart/{plantId}/{plantPartId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants functionalities list by plant part ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: plantPartId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants functionalities list by plant part ID
     *     responses:
     *       200:
     *         description: plants functionalities list display Successfully.
     * 
     */

    public getPlantFunctionalitiesByPlantPartId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFunctionalitiesByPlantPartId(parseInt(request.params.plantId), parseInt(request.params.plantPartId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFunctionalitiesByPlantPartId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-functionalities-detail/{plantFunctionalitiesId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants functionalities detail by plant Functionalities ID
     *     parameters:
     *       - in: path
     *         name: plantFunctionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants functionalities detail by plant Functionalities ID
     *     responses:
     *       200:
     *         description: plants functionalities details display Successfully.
     * 
     */

    public getPlantFunctionalitiesDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFunctionalitiesDetail(parseInt(request.params.plantFunctionalitiesId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0014", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFunctionalitiesDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/functionalities/{plantFunctionalitiesId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants functionalities detail by plant functionalities ID
     *     parameters:
     *       - in: path
     *         name: plantFunctionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete plants functionalities detail by plant functionalities ID
     *     responses:
     *       200:
     *         description: Plant functionalities Delete Successfully.
     * 
     */

    public deleteFunctionalitiesByid(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteFunctionalitiesByid(parseInt(request.params.plantFunctionalitiesId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0015");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFunctionalitiesByid', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/functionalities-deleted-by-plantpart/{plantId}/{plantPartId):
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants functionalities by plant part ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: plantPartId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete plants functionalities by plant part ID
     *     responses:
     *       200:
     *         description: Plant functionalities Delete Successfully.
     * 
     */

    public deleteFunctionalitiesByPlantPartId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteFunctionalitiesByPlantPartId(parseInt(request.params.plantId), parseInt(request.params.plantPartId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0015");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFunctionalitiesByPlantPartId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /plants/all-functionalities/{plantId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants functionalities by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete plants functionalities by plant ID
     *     responses:
     *       200:
     *         description: Plant functionalities Delete Successfully.
     * 
     */

    public deleteFunctionalities(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteFunctionalities(parseInt(request.params.plantId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0015");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFunctionalities', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/search?scientificName={scientificName}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants list detail by suggestion
     *     parameters:
     *       - in: path
     *         name: scientificName
     *         schema:
     *           type: string
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants list detail by suggestion
     *     responses:
     *       200:
     *         description: Plant list display Successfully.
     * 
     */


    public seachPlants(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.seachTasks(request.query, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'seachPlants', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/search-for-replacement/{functionalitiesId}?searchKey={searchKey}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants list detail by suggestion
     *     parameters:
     *       - in: path
     *         name: functionalitiesId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: searchKey
     *         schema:
     *           type: string
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants list detail by suggestion
     *     responses:
     *       200:
     *         description: Plant list display Successfully.
     * 
     */


    public seachPlantsReplacement(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.seachPlantsReplacement(parseInt(request.params.functionalitiesId), request.query, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0013", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'seachPlantsReplacement', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /plants/search-plant-replacement-suggestion/{plantId}/{additiveId}:
      *   post:
      *     tags:
      *       - PlantsController
      *     summary: Get a plants replacement suggestion
      *     parameters:
      *       - in: path
      *         name: additiveId
      *         schema:
      *           type: integer
      *       - in: path
      *         name: plantId
      *         schema:
      *           type: integer
      *         required: true
      *       - name: token
      *         in: header
      *         type: string
      *         required: true
      *         description: Get a plants list suggestion for replacement.
      *     responses:
      *       200:
      *         description: Plant suggestion list display Successfully.
      * 
      */


    public searchPlantsReplacementSuggestions(): any {
        return [
            authenticateJWT,
            //this.plantsValidation.plantReplacementSuggestion(),

            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.searchPlantsReplacementSuggestions(parseInt(request.params.additiveId), request, function (error: boolean, code: string, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.ErrorResponse(response, code);
                        })

                    }

                } catch (err) {
                    createLog(err, 'searchPlantsReplacementSuggestions', null, "plantsController");
                    console.log(err)
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


    /**
     * @swagger
     * /plants/save-files/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants Api
     *     consumes:
     *       - multipart/form-data
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: formData
     *         name: images1
     *         type: file
     *         required: true
     *       - in: formData
     *         name: images2
     *         type: file
     *       - in: formData
     *         name: images3
     *         type: file
     *       - in: formData
     *         name: images4
     *         type: file
     *       - in: formData
     *         name: images5
     *         type: file
     *       - in: formData
     *         name: images6
     *         type: file
     *       - in: formData
     *         name: images7
     *         type: file
     *       - in: formData
     *         name: images8
     *         type: file
     *       - in: formData
     *         name: images9
     *         type: file
     *       - in: formData
     *         name: images10
     *         type: file
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant images uploaded Successfully
     * 
     */

    public saveFilesPlant(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let plantId = request.params.plantId
                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });
                        s3.fileUploadOnLocal('uploadPlantDocs', subFolderName, request, response, ['images'], function (err) {

                            if (err) {
                                return apiResponse.ErrorResponse(response, "GEN0010");
                            } else {
                                s3.resizeImage('uploadPlantDocs', subFolderName, 4, 3, function (err) {

                                    if (err) {
                                        return apiResponse.ErrorResponse(response, "GEN0010");
                                    } else {
                                        s3.uploadFilesS3('plants/images', 'uploadPlantDocs/resize', subFolderName, plantId, function (err, docName) {
                                            if (err) {
                                                return apiResponse.ErrorResponse(response, "PLANT0018");
                                            } else {
                                                let files = [];
                                                let responseData = [];
                                                docName.forEach(function (name, index) {
                                                    files.push({
                                                        "plant_id": request.params.plantId,
                                                        "file_name": request.files[index] && request.files[index].originalname ? request.files[index].originalname : '',
                                                        "file_path": name,
                                                        "status": 1,
                                                        "default": (request.files[index].originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) ? 1 : 0,
                                                        "created_by": request.headers.userId || 0,
                                                    });
                                                });

                                                plantsModel.saveFileData(files, function (error: boolean, data) {

                                                    if (!error) {
                                                        data.forEach(element => {
                                                            responseData.push({
                                                                "plantId": element.plant_id,
                                                                "plantImageId": element.id,
                                                                "fileName": element.file_name,
                                                                "filePath": element.file_path,
                                                                "status": element.status,
                                                                "default": element.default,
                                                                "createdBy": element.created_by
                                                            });
                                                        });
                                                        return apiResponse.successResponseWithData(response, "PLANT0016", responseData);
                                                    }

                                                    return apiResponse.unauthorizedResponse(response, "PLANT0002");
                                                })
                                            }
                                        });
                                    }
                                });
                            }


                        })

                    }

                } catch (err) {
                    createLog(err, 'saveFilesPlant', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/set-default-image:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Set default plant image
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
     *             - plantId
     *             - plantImageId
     *           properties:
     *             plantId:
     *               type: number
     *             plantImageId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Set default plant image Successfully
     * 
     */

    public setDefaultImage(): any {
        return [
            authenticateJWT,
            this.plantsValidation.setDefaultImage(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            plantId: request.body.plantId,
                            plantImageId: request.body.plantImageId,
                            updatedBy: request.headers.userId
                        };

                        plantsModel.setDefaultImage(plantData, function (error: boolean) {
                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0042");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'setDefaultImage', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/plant-image/{imageId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants images by image ID
     *     parameters:
     *       - in: path
     *         name: imageId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description:  Delete plants images by image ID
     *     responses:
     *       200:
     *         description: Plant image Deleted Successfully.
     * 
     */

    public deleteImagePlant(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteImagePlant(parseInt(request.params.imageId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0019");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteImagePlant', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /plants/plant-image-list/{plantId}?statusId={statusId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants image list by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: statusId
     *         schema:
     *           type: string
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants image list by plant ID
     *     responses:
     *       200:
     *         description: plants images list display Successfully.
     * 
     */

    public getImagePlantList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getImagePlantList(parseInt(request.params.plantId), (request.query.statusId ? request.query.statusId : 1), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0020", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getImagePlantList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/plant-image-detail/{imageId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants image detail by image ID
     *     parameters:
     *       - in: path
     *         name: imageId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants image detail by image ID
     *     responses:
     *       200:
     *         description: plants images detail display Successfully.
     * 
     */

    public getImagePlantDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getImagePlantDetail(parseInt(request.params.imageId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0021", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getImagePlantDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /plants/physico-chemical:
     *   put:
     *     tags:
     *       - PlantsController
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
     *             - plantId
     *             - plantPartId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             meltingFreezingPoint:
     *               type: string
     *             boilingPoint:
     *               type: string
     *             pka:
     *               type: string
     *             phMaximumConcentration:
     *               type: string
     *             ec:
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
     *             impact:
     *               type: string
     *             zetaPotential:
     *               type: string
     *             others:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant updated Successfully
     * 
     */

    public updatePhysicoChemicalPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePhysicoChemicalPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            created_by: request.headers.userId,
                        };

                        request.body.meltingFreezingPoint ? plantData.melting_freezing_point = request.body.meltingFreezingPoint : null;
                        request.body.boilingPoint ? plantData.boiling_point = request.body.boilingPoint : null;
                        request.body.pka ? plantData.pka = request.body.pka : null;
                        request.body.phMaximumConcentration ? plantData.ph_maximum_concentration = request.body.phMaximumConcentration : null;
                        request.body.ec ? plantData.ec = request.body.ec : null;
                        request.body.moisture ? plantData.moisture = request.body.moisture : null;
                        request.body.coefficentOfExpansion ? plantData.coefficent_of_expansion = request.body.coefficentOfExpansion : null;
                        request.body.porosity ? plantData.porosity = request.body.porosity : null;
                        request.body.density ? plantData.density = request.body.density : null;
                        request.body.flammability ? plantData.flammability = request.body.flammability : null;
                        request.body.thermalStability ? plantData.thermal_stability = request.body.thermalStability : null;
                        request.body.viscosity ? plantData.viscosity = request.body.viscosity : null;

                        request.body.gelificationEmulsification ? plantData.gelification_emulsification = request.body.gelificationEmulsification : null;
                        request.body.crystallization ? plantData.crystallization = request.body.crystallization : null;
                        request.body.adhesiveStrength ? plantData.adhesive_strength = request.body.adhesiveStrength : null;
                        request.body.cohesiveStrength ? plantData.cohesive_strength = request.body.cohesiveStrength : null;
                        request.body.leaveningPower ? plantData.leavening_power = request.body.leaveningPower : null;
                        request.body.micMlcMicrobial ? plantData.mic_mlc_microbial = request.body.micMlcMicrobial : null;
                        request.body.oxidation ? plantData.oxidation = request.body.oxidation : null;
                        request.body.compressiveStrength ? plantData.compressive_strength = request.body.compressiveStrength : null;
                        request.body.tensileStrength ? plantData.tensile_strength = request.body.tensileStrength : null;
                        request.body.shearResistance ? plantData.shearResistance = request.body.shearResistance : null;
                        request.body.impact ? plantData.tensile_strength = request.body.impact : null;
                        request.body.others ? plantData.others = request.body.others : null;

                        request.body.zeta_potential ? plantData.zeta_potential = request.body.zeta_potential : null;

                        plantsModel.updatePhysicoChemicalPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePhysicoChemicalPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/nutrional-information:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update nutrional information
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
     *             - plantId
     *             - plantPartId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             calories:
     *               type: string
     *             proteins:
     *               type: string
     *             netCarbohydrates:
     *               type: string
     *             freeSugars:
     *               type: string
     *             sodium:
     *               type: string
     *             totalFats:
     *               type: string
     *             saturatedFats:
     *               type: string
     *             monoInsaturatedFats:
     *               type: string
     *             polyInsaturatedFats:
     *               type: string
     *             transFats:
     *               type: string
     *             cholesterol:
     *               type: string
     *             totalFiber:
     *               type: string
     *             solubleFiber:
     *               type: string
     *             insolubleFiber:
     *               type: string
     *             vitamins:
     *               type: string
     *             minerals:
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

    public updateNutrionalInformationPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updateNutrionalInformationPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            created_by: request.headers.userId,
                        };

                        request.body.calories ? plantData.calories = request.body.calories : null;
                        request.body.proteins ? plantData.proteins = request.body.proteins : null;
                        request.body.netCarbohydrates ? plantData.net_carbohydrates = request.body.netCarbohydrates : null;
                        request.body.freeSugars ? plantData.free_sugars = request.body.freeSugars : null;
                        request.body.sodium ? plantData.sodium = request.body.sodium : null;
                        request.body.totalFats ? plantData.total_fats = request.body.totalFats : null;

                        request.body.saturatedFats ? plantData.saturated_fats = request.body.saturatedFats : null;
                        request.body.monoInsaturatedFats ? plantData.mono_insaturated_fats = request.body.monoInsaturatedFats : null;

                        request.body.polyInsaturatedFats ? plantData.poly_insaturated_fats = request.body.polyInsaturatedFats : null;

                        request.body.transFats ? plantData.trans_fats = request.body.transFats : null;
                        request.body.cholesterol ? plantData.cholesterol = request.body.cholesterol : null;
                        request.body.totalFiber ? plantData.total_fiber = request.body.totalFiber : null;

                        request.body.solubleFiber ? plantData.soluble_fiber = request.body.solubleFiber : null;

                        request.body.insolubleFiber ? plantData.insoluble_fiber = request.body.insolubleFiber : null;
                        request.body.vitamins ? plantData.vitamins = request.body.vitamins : null;

                        request.body.minerals ? plantData.minerals = request.body.minerals : null;


                        plantsModel.updateNutrionalInformationPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateNutrionalInformationPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/organoleptic:
     *   put:
     *     tags:
     *       - PlantsController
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
     *             - plantId
     *             - plantPlantId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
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
     *             sound:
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

    public updateOrganolepticPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updateOrganolepticPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            created_by: request.headers.userId,
                        };

                        request.body.formShapeSize ? plantData.form_shape_size = request.body.formShapeSize : null;
                        request.body.tastePurgeTrap ? plantData.taste_purge_trap = request.body.tastePurgeTrap : null;
                        request.body.juiciness ? plantData.juiciness = request.body.juiciness : null;
                        request.body.greasiness ? plantData.greasiness = request.body.greasiness : null;
                        request.body.texture ? plantData.texture = request.body.texture : null;
                        request.body.hardness ? plantData.hardness = request.body.hardness : null;

                        request.body.plasticity ? plantData.plasticity = request.body.plasticity : null;
                        request.body.elasticity ? plantData.elasticity = request.body.elasticity : null;

                        request.body.smell ? plantData.smell = request.body.smell : null;

                        request.body.sound ? plantData.sound = request.body.sound : null;
                        request.body.colorAppearance ? plantData.color_appearance = request.body.colorAppearance : null;

                        plantsModel.updateOrganolepticPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateOrganolepticPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/toxicology:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update toxicology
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
     *             - plantId
     *             - plantPlantId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             toxicity:
     *               type: number
     *             healthRelatedConcern:
     *               type: string
     *             explanation:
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

    public updateToxicologyPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updateToxicologyPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            created_by: request.headers.userId
                        };

                        plantData.toxicity = request.body.toxicity ? request.body.toxicity : 0;
                        request.body.healthRelatedConcern ? plantData.health_related_concern = request.body.healthRelatedConcern : null;
                        request.body.explanation ? plantData.explanation = request.body.explanation : null;

                        plantsModel.updateToxicologyPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateToxicologyPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/sustainability:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update sustainability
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
     *             - plantId
     *             - plantPlantId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             zoneAvailability:
     *               type: string
     *             landConsumption:
     *               type: string
     *             waterConsumption:
     *               type: string
     *             energyConsumption:
     *               type: string
     *             timeConsumption:
     *               type: string
     *             carbonFootprint:
     *               type: string
     *             socialConcerns:
     *               type: number
     *             socialConcernsExplanation:
     *               type: string
     *             sourcesOfInfo:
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

    public updateSustainabilityPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updateSustainabilityPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };

                        request.body.zoneAvailability ? plantData.zone_availability = request.body.zoneAvailability : null;
                        request.body.landConsumption ? plantData.land_consumption = request.body.landConsumption : null;
                        request.body.waterConsumption ? plantData.water_consumption = request.body.waterConsumption : null;

                        request.body.energyConsumption ? plantData.energy_consumption = request.body.energyConsumption : null;
                        request.body.timeConsumption ? plantData.time_consumption = request.body.timeConsumption : null;
                        request.body.carbonFootprint ? plantData.carbon_footprint = request.body.carbonFootprint : null;

                        plantData.social_concerns = request.body.socialConcerns ? request.body.socialConcerns : 0;
                        request.body.socialConcernsExplanation ? plantData.social_concerns_explanation = request.body.socialConcernsExplanation : null;
                        request.body.sourcesOfInfo ? plantData.sources_of_info = request.body.sourcesOfInfo : null;

                        plantsModel.updateSustainabilityPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateSustainabilityPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/ayurveda:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Update ayurveda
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
     *             - plantId
     *             - plantPlantId
     *           properties:
     *             plantId:
     *               type: number
     *             plantPartId:
     *               type: number
     *             rasa:
     *               type: string
     *             guna:
     *               type: string
     *             dosha:
     *               type: string
     *             panchabuta:
     *               type: string
     *             temperature:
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

    public updateAyurvedaPlant(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updateAyurvedaPlant(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData: { [k: string]: any } = {
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            plant_part_id: request.body.plantPartId ? request.body.plantPartId : 0,
                            updated_by: request.headers.userId,
                            created_by: request.headers.userId
                        };

                        request.body.rasa ? plantData.rasa = request.body.rasa : null;
                        request.body.guna ? plantData.guna = request.body.guna : null;
                        request.body.dosha ? plantData.dosha = request.body.dosha : null;

                        request.body.panchabuta ? plantData.panchabuta = request.body.panchabuta : null;
                        request.body.temperature ? plantData.temperature = request.body.temperature : null;


                        plantsModel.updateAyurvedaPlant(plantData, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updateAyurvedaPlant', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/properties/{plantExtractionId}/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Get a plants properties
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantExtractionId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: plantId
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
     *             physicoChemical:
     *               type: boolean
     *             organoleptic:
     *               type: boolean
     *             nutrional:
     *               type: boolean
     *             toxicology:
     *               type: boolean
     *             sustainability:
     *               type: boolean
     *             ayurveda:
     *               type: boolean
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: plants properties display Successfully.
     * 
     */

    public getPlantProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantProperties(parseInt(request.params.plantExtractionId), parseInt(request.params.plantId), request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0047", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantProperties', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/update-properties:
     *   put:
     *     tags:
     *       - PlantsController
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
     *             - plantId
     *             - plantExtractionId
     *             - propertyName
     *             - propertyType
     *             - propertyValue
     *           properties:
     *             plantId:
     *               type: number
     *             plantExtractionId:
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

    public updatePlantProperties(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePlantProperties(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.updatePlantProperties(request, function (error: boolean, code: string) {

                            if (!error) {
                                return apiResponse.successResponse(response, "GEN0006");
                            }

                            return apiResponse.ErrorResponse(response, code);
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePlantProperties', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/update-sustainability-ayurveda-properties:
     *   put:
     *     tags:
     *       - PlantsController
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
     *             - plantId
     *             - propertyName
     *             - propertyType
     *             - propertyValue
     *           properties:
     *             plantId:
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

    public updatePlantSusatainAyurveda(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePlantSusatainAyurveda(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.updatePlantSusatainAyurveda(request, function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePlantSusatainAyurveda', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/add-product-categories:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants product categories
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
     *             - plantId
     *             - productCategoryId
     *           properties:
     *             plantId:
     *               type: number
     *             productCategoryId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant product categories save Successfully
     * 
     */

    public addPlantProductCat(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addPlantProductCat(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            plantId: request.body.plantId,
                            productCategoryId: request.body.productCategoryId,
                            status: 1,
                            createdBy: request.headers.userId
                        };

                        plantsModel.addPlantProductCat(plantData, function (error: boolean, data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0025", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addPlantProductCat', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-product-categories-list/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants product categories by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants product categories by plant ID
     *     responses:
     *       200:
     *         description: plants product categories display Successfully.
     * 
     */

    public getPlantProductCatList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantProductCatList(parseInt(request.params.plantId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0027", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantProductCatList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-product-categories-detail/{plantProductCatId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants product categories detail by plant categories ID
     *     parameters:
     *       - in: path
     *         name: plantProductCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants product categories detail by plant categories ID
     *     responses:
     *       200:
     *         description: plants product categories display Successfully.
     * 
     */

    public getProductCatDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getProductCatDetail(parseInt(request.params.plantProductCatId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0027", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getProductCatDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/product-categories/{plantProductCatId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants product categories by plant categories ID
     *     parameters:
     *       - in: path
     *         name: plantProductCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete plants product categories by plant categories ID
     *     responses:
     *       200:
     *         description: Plant product categories Delete Successfully.
     * 
     */

    public deleteProductCatByid(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteProductCatByid(parseInt(request.params.plantProductCatId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0028");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteProductCatByid', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/all-product-categories/{plantId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete all plants product categories by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete all plants product categories by plant ID
     *     responses:
     *       200:
     *         description: Plant product categories Delete Successfully.
     * 
     */

    public deleteProductCat(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteProductCat(parseInt(request.params.plantId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0028");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteProductCat', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/add-food-categories:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants food categories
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
     *             - plantId
     *             - foodCategoryId
     *           properties:
     *             plantId:
     *               type: number
     *             foodCategoryId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant food categories save Successfully
     * 
     */

    public addPlantFoodCat(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addPlantFoodCat(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            plantId: request.body.plantId,
                            foodCategoryId: request.body.foodCategoryId,
                            status: 1,
                            createdBy: request.headers.userId
                        };

                        plantsModel.addPlantFoodCat(plantData, function (error: boolean, data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0029", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addPlantFoodCat', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-food-categories-list/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants food categories by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a food product categories by plant ID
     *     responses:
     *       200:
     *         description: plants food categories display Successfully.
     * 
     */

    public getPlantFoodCatList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFoodCatList(parseInt(request.params.plantId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0030", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFoodCatList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-food-categories-detail/{plantFoodCatId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants food categories detail by plant categories ID
     *     parameters:
     *       - in: path
     *         name: plantFoodCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a plants food categories detail by plant categories ID
     *     responses:
     *       200:
     *         description: plants food categories display Successfully.
     * 
     */

    public getFoodCatDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getFoodCatDetail(parseInt(request.params.plantFoodCatId), function (error: boolean, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0030", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getFoodCatDetail', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/food-categories/{plantFoodCatId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete plants food categories by plant categories ID
     *     parameters:
     *       - in: path
     *         name: plantFoodCatId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete plants food categories by plant categories ID
     *     responses:
     *       200:
     *         description: Plant food categories Delete Successfully.
     * 
     */

    public deleteFoodCatByid(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteFoodCatByid(parseInt(request.params.plantFoodCatId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0031");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFoodCatByid', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/all-food-categories/{plantId}:
     *   delete:
     *     tags:
     *       - PlantsController
     *     summary: Delete all plants food categories by plant ID
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete all food product categories by plant ID
     *     responses:
     *       200:
     *         description: Plant Food categories Delete Successfully.
     * 
     */

    public deleteFoodCat(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.deleteFoodCat(parseInt(request.params.plantId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "PLANT0031");
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteFoodCat', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-functionalities-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get functionalities list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get functionalities list
     *     responses:
     *       200:
     *         description: Functionalities list display Successfully.
     * 
     */

    public getFunctionalitiesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        functionalitiesModel.getFunctionalitiesList(function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getFunctionalitiesList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/add-plant-extraction:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants extraction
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
     *             - plantId
     *             - plantPart
     *             - plantForm
     *             - preparation
     *           properties:
     *             plantId:
     *               type: number
     *             plantPart:
     *               type: number
     *             plantForm:
     *               type: number
     *             plantSubPart:
     *               type: number
     *             preparation:
     *               type: string
     *             labSamples:
     *               type: array
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant extraction save Successfully
     * 
     */

    public addPlantExtraction(): any {
        return [
            authenticateJWT,
            this.plantsValidation.addPlantExtraction(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            plantId: request.body.plantId ? request.body.plantId : null,
                            plantPartId: request.body.plantPart ? request.body.plantPart : null,
                            formId: request.body.plantForm,
                            plantSubPartId: request.body.plantSubPart || 0,
                            preparation: request.body.preparation,
                            labSample: request.body.labSamples ? request.body.labSamples : [],
                            sourceLink: request?.body?.sourceLink || null,
                            status: 1,
                            createdBy: request.headers.userId
                        };

                        plantsModel.addPlantExtraction(plantData, function (error: boolean, data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0044", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'addPlantExtraction', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/list-paginate:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants list
     *     parameters:
     *       - name: keyword
     *         in: query
     *         type: string
     *         required: false
     *         description: search plant by keyword name
     *       - name: page
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get plant list by page
     *       - name: limit
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get plant list by limit
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get plant list Successfully.
     * 
     */

    public plantListWithPagination(): any {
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
                        plantsModel.getPlantListWithPagination(keyword, page, limit, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'plantListWithPagination', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-plant-extraction:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get plants extraction
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get plants extraction
     *     responses:
     *       200:
     *         description: Plants extraction list display Successfully.
     */

    public getPlantExtraction(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.getPlantExtraction(function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })
                    }

                } catch (err) {
                    createLog(err, 'getPlantExtraction', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-plant-extraction/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get plants extraction
     *     parameters:
     *       - in: path
     *         name: plantId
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
     *         description: Get plants extraction
     *     responses:
     *       200:
     *         description: Plants extraction list display Successfully.
     * 
     */

    public getPlantExtractionByPlantId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantExtractionByPlantId(parseInt(request.params.plantId), request, function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantExtractionByPlantId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-plant-extraction/{plantId}/{plantPartId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get plants extraction
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: path
     *         name: plantPartId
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
     *         description: Get plants extraction
     *     responses:
     *       200:
     *         description: Plants extraction list display Successfully.
     * 
     */

    public getPlantExtractionByPlantPartId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantExtractionByPlantPartId(parseInt(request.params.plantId), parseInt(request.params.plantPartId), request, function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantExtractionByPlantPartId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/update-plant-extraction/{plantExtractionId}:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add plants extraction
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantExtractionId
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
     *             plantPart:
     *               type: number
     *             plantForm:
     *               type: number
     *             plantSubPart:
     *               type: number
     *             preparation:
     *               type: string
     *             labSamples:
     *               type: array
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant extraction save Successfully
     * 
     */

    public updatePlantExtraction(): any {
        return [
            authenticateJWT,
            this.plantsValidation.updatePlantExtraction(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            plantPartId: request.body.plantPart !== null ? request.body.plantPart : null,
                            formId: request.body.plantForm !== null ? request.body.plantForm : null,
                            plantSubPartId: request.body.plantSubPart !== null ? request.body.plantSubPart : null,
                            preparation: request.body.preparation !== null ? request.body.preparation : null,
                            labSample: request.body.labSamples ? request.body.labSamples : [],
                            sourceLink: request?.body?.sourceLink ? request.body.sourceLink : null,
                            updatedBy: request.headers.userId
                        };

                        plantsModel.updatePlantExtraction(parseInt(request.params.plantExtractionId), plantData, function (error: boolean, data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0050", data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'updatePlantExtraction', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /plants/get-form-list-by-plantPartId/{plantPartId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get plants forms
     *     parameters:
     *       - in: path
     *         name: plantPartId
     *         schema:
     *           type: integer
     *         required: true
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

    public getPlantFormByPlantPartId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFormByPlantPartId(parseInt(request.params.plantPartId), request, function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFormByPlantPartId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-plants-parts-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get plants forms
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

    public getPlantFormWithPlantPart(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantFormWithPlantPart(function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFormWithPlantPart', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    public emailReportCron(): any {

        let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
        let subject = "Daily Report sheet";
        let body = "";

        let objData: { [key: string]: any } = {};


        plantsModel.getPlantReportDailyDataFromLog(objData, function (error: boolean, data: any) {
            additivesModel.getAdditivesReportDailyDataFromLog(data, null, function (error: boolean, dataAdd: any) {

                var dir = './reports';
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir);
                }

                dir = './reports/' + moment(new Date()).format("YYYY-MM-DD");
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir);
                }

                let fileName = "dailyReport_" + moment(new Date()).format("YYYY-MM-DD") + ".xls";
                let path = dir + "/" + fileName;

                var writeStream = fs.createWriteStream(path);

                var header = "Reporting date" + "\t" + "User" + "\t" + "Category" + "\t" + "Reviewed" + "\t" + "Review Approved" + "\n";
                writeStream.write(header);

                for (let index in dataAdd) {
                    for (let index1 in dataAdd[index]) {

                        var rowPlant = index + "\t" + (dataAdd[index][index1].plants.userName) + "\t" + "Plants" + "\t" + (dataAdd[index][index1].plants[4]) + "\t" + (dataAdd[index][index1].plants[5]) + "\n";
                        var rowAdditive = index + "\t" + (dataAdd[index][index1].additives.userName) + "\t" + "Additives" + "\t" + (dataAdd[index][index1].additives[4]) + "\t" + (dataAdd[index][index1].additives[5]) + "\n";

                        writeStream.write(rowPlant);
                        writeStream.write(rowAdditive);
                    }
                }


                writeStream.close();

                mailer.sendWithAttachment(process.env.EMAIL_ADDRESS, listOfEmailId, subject, body, fileName, path, (err, result) => {
                    if (err) {
                        console.log(err);
                        console.log("Something went wrong:-Daily Report cron")

                    } else {
                        console.log("Daily Report sent Successfully")

                    }
                    if (fs.existsSync(path)) {
                        fs.unlinkSync(path);
                        fs.rmdirSync(dir);
                    }
                    return false;
                });

            })
        })

    }

    /**
     * @swagger
     * /plants/add-status-to-rework/{plantId}:
     *   put:
     *     tags:
     *       - PlantsController
     *     description:
     *       Add status to rework
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant updated Successfully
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
                        plantsModel.reworkStatus(parseInt(request.params.plantId), userId, request, function (error: boolean, code: any, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })


                    }
                } catch (error) {
                    createLog(error, 'reworkStatus', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/plant-csv-bulkupload:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Plants Bulkupload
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
     *         description: File uploaded Successfully
     * 
     */

    public csvBulkuploadPlants(): any {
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
                        s3.fileUploadOnLocal('uploadPlantBulkDocs', subFolderName, request, response, ['csv'], function (err) {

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
                                                var dataList: { [k: string]: any } = bulkUpload.processCsvPlantData(data);

                                                if (dataList.missingFields.length) {
                                                    let msg = `Field(s) are missing - ${dataList.missingFields}`;

                                                    return apiResponse.ErrorResponseWithMsgStage(response, "GEN0017", msg, 1, null);
                                                }

                                                bulkDataList = bulkDataList.concat(dataList.plantList);
                                                jsonData.bulkDataList = bulkDataList;

                                                bulkUpload.bulkDuplicate(data, 'plant', function (err, errData) {
                                                    if (err) {
                                                        let responseData: { [key: string]: any } = {};
                                                        let msg;
                                                        if (errData.matchedCommonName.length) {
                                                            msg = `Duplicate Records found`;
                                                            responseData = {
                                                                data: errData.errorFields ? errData.errorFields : null,
                                                                dataList: dataList.plantList ? dataList.plantList : null,
                                                                field: errData.fields ? errData.fields : null,
                                                                //isDataValidType: Object.keys(errData.isDataValidType).length ? errData.isDataValidType : null
                                                            }

                                                        };
                                                        return apiResponse.ErrorResponseWithMsgStage(response, "GEN0020", msg, 2, responseData);
                                                    } else {
                                                        let validation: { [key: string]: any } = bulkUpload.plantValidation(dataList.plantList);

                                                        if (validation.data && Object.keys(validation.data).length) {
                                                            let data = {
                                                                dataList: dataList.plantList,
                                                                data: validation.data,
                                                                field: validation.fields
                                                            }

                                                            return apiResponse.ErrorResponseWithMsgStage(response, "GEN0019", null, 2, data);
                                                        }
                                                        plantsModel.savePlantBulkuploadData(dataList.plantList, userId, function (error: boolean, data: any, code: string, stage: number) {

                                                            if (error) {
                                                                let responseData = {
                                                                    dataList: dataList.plantList,
                                                                    data: data ? data.data : null,
                                                                    field: data ? data.fields : null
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
                    createLog(error, 'csvBulkuploadPlants', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/json-bulkupload:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Plant Json Bulkupload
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
     *             plantBulkuploadList:
     *               type: object
     *               properties:
     *                 name:
     *                   type: string
     *                 scientific_name:
     *                   type: string
     *                 family:
     *                   type: string
     *                 edible_use:
     *                   type: string
     *                 edible_parts:
     *                   type: string
     *                 remarks:
     *                   type: string
     *                 comment:
     *                   type: string
     *                 source_database:
     *                   type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant save Successfully
     * 
     */

    public jsonBulkuploadPlants(): any {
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
                            let plantList = request.body.plantBulkuploadList;
                            let userId = request.headers.userId || 0;

                            bulkUpload.bulkDuplicateJson(plantList, 'plant', function (err, errData, plantData) {
                                if (err) {
                                    let responseData: { [key: string]: any } = {};

                                    // let errorIndex = Object.keys(errData.combinationCheck).toString();
                                    let msg = 'Duplicate Records found';
                                    responseData = {
                                        data: Object.keys(errData.errorFields) ? errData.errorFields : null,
                                        dataList: plantData ? plantData : null,
                                        field: errData.fields ? errData.fields : null,
                                    }

                                    return apiResponse.ErrorResponseWithMsgStage(response, "GEN0020", msg, 2, responseData);

                                }
                                else {
                                    let validation: { [key: string]: any } = bulkUpload.plantValidation(plantList);

                                    if (validation.data && Object.keys(validation.data).length) {
                                        let data = {
                                            dataList: plantList,
                                            data: validation.data,
                                            field: validation.fields
                                        }

                                        return apiResponse.ErrorResponseWithMsgStage(response, "GEN0019", null, 2, data);
                                    }

                                    plantsModel.savePlantBulkuploadData(plantList, userId, function (error: boolean, data: any, code: string, stage: number) {

                                        if (error) {
                                            let responseData = {
                                                dataList: plantList,
                                                data: data ? data.data : null,
                                                field: data ? data.fields : null
                                            }

                                            return apiResponse.ErrorResponseWithMsgStage(response, code, null, stage, responseData);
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
                    createLog(error, 'jsonBulkuploadPlants', null, "plantsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
 * @swagger
 * /plants/add-lab-sample:
 *   post:
 *     tags:
 *       - PlantsController
 *     description:
 *       Add plants extraction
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
 *             - plantId
 *             - plantPart
 *             - plantForm
 *             - preparation
 *           properties:
 *             sampleNo:
 *               type: string
 *             plantId:
 *               type: number
 *             plantPart:
 *               type: number
 *             plantForm:
 *               type: number
 *             plantSubPart:
 *               type: number
 *             preparation:
 *               type: string
 *             supplierId:
 *               type: number
 *       - name: token
 *         in: header
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Plant extraction save Successfully
 * 
 */

    public addLabSample(): any {
        return [
            authenticateJWT,
            //this.plantsValidation.addPlantExtraction(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    //const errors = validationResult(request);
                    //if (!errors.isEmpty()) {
                    // Display sanitized values/errors messages.
                    //    return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    //} else {

                    let labSampleData: addLabSample = {
                        sampleNo: request.body.sampleNo ?? null,
                        plantId: request.body.plantId ? request.body.plantId : null,
                        plantPartId: request.body.plantPart ? request.body.plantPart : null,
                        formId: request.body.plantForm,
                        plantSubPartId: request.body.plantSubPart || 0,
                        preparation: request.body.preparation,
                        geographicalArea: request.body.geographicalArea ? request.body.geographicalArea : null,
                        supplierId: request.body.supplierId ?? null,
                        status: 1,
                        createdBy: request.headers.userId
                    };

                    plantsModel.addLabSample(labSampleData, function (error: boolean, data: any) {
                        if (!error) {
                            return apiResponse.successResponseWithData(response, "LABSAMPLE0001", data);
                            /*
                                                        let labSampleValidationData: addLabSampleValidation = {
                                                            labSampleId: data,
                                                            observationInputs: {},
                                                            ph: -0.0,
                                                            ohc: -0.0,
                                                            dsg: -0.0,
                                                            whc: -0.0,
                                                            bd: -0.0,
                                                            fc: -0.0,
                                                            fs: -0.0,
                                                            lgc: -0.0,
                                                            moisture: -0.0,
                                                            analysisStatus: 0,
                                                            disposalStatus: 0,
                                                            createdBy: labSampleData.createdBy
                                                        }
                                                        plantsModel.addLabSampleValidation(labSampleValidationData, (error: boolean, data: any) => {
                                                            console.log("addLabSampleValidation", error, data);
                                                            if (!error) {
                                                                return apiResponse.successResponseWithData(response, "LABSAMPLE0001", data);
                                                            }
                                                            return apiResponse.ErrorResponse(response, "LABSAMPLE0002");
                                                        });
                                                        */
                        }

                        return apiResponse.unauthorizedResponse(response, "PLANT0002");
                    })
                    // }
                } catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /plants/update-lab-sample:
*   post:
*     tags:
*       - PlantsController
*     description:
*       Add plants extraction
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
*             - labSampleId
*             - plantPart
*             - plantForm
*             - preparation
*             - supplierId
*           properties:
*             labSampleId:
*               type: number
*             sampleNo:
*               type: string
*             plantPart:
*               type: number
*             plantForm:
*               type: number
*             plantSubPart:
*               type: number
*             preparation:
*               type: string
*             supplierId:
*               type: number
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Plant extraction save Successfully
* 
*/

    public  updateLabSample(): any {
        return [
            authenticateJWT,
            //this.plantsValidation.addPlantExtraction(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                    // Display sanitized values/errors messages.
                       return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } 
                    else {
                        // Extract inventory data
                        let averagePrice = 0;
                        if(request.body.labValidation.observation_inputs.inventory && request.body.labValidation.observation_inputs.inventory){
                            const inventoryData = request.body.labValidation.observation_inputs.inventory.inventoryData;

                            // Calculate average price
                            let totalPrice = 0;
                            let totalQuantity= 0;
                            inventoryData.forEach((item) => {
                                
                                if(item.inventoryFlag=="credit"){
                                    const price = parseFloat(item.price);
                                    const quantity = parseFloat(item.quantity);
                                    if (!isNaN(price)) { totalPrice += price; }
                                    if (!isNaN(quantity)) { totalQuantity += quantity; }
                                }
                                
                              });  
                              
                             averagePrice =  totalPrice / totalQuantity;
                            console.log(averagePrice);       
                        }
                          
                        let labSampleData = {
                            sampleNo: request.body.sampleNo ?? null,
                            plantPartId: request.body.plantPart ? request.body.plantPart : null,
                            formId: request.body.plantForm,
                            plantSubPartId: request.body.plantSubPart || 0,
                            preparation: request.body.preparation,
                            geographicalArea: request.body.geographicalArea ? request.body.geographicalArea : null,
                            supplierId: request.body.supplierId ?? null,
                            avgPrice: averagePrice,
                            updatedBy: request.headers.userId,
                        };
    
                        let labValidation: updateLabSampleValidation = {
                            observation_inputs: request.body.labValidation.observation_inputs,
                            ph: request.body.labValidation.ph,
                            ohc: request.body.labValidation.ohc,
                            dsg: request.body.labValidation.dsg,
                            whc: request.body.labValidation.whc,
                            bd: request.body.labValidation.bd,
                            fc: request.body.labValidation.fc,
                            fs: request.body.labValidation.fs,
                            lgc: request.body.labValidation.lgc,
                            ec: request.body.labValidation.ec,
                            es: request.body.labValidation.es,
                            moisture: request.body.labValidation.moisture,
                            analysisStatus: request.body.labValidation.analysis_status,
                            disposalStatus: request.body.labValidation.disposal_status,
                            updatedBy: request.headers.userId,
                            labSampleId: request.body.labSampleId
                        }

                        plantsModel.updateLabSampleValidation(request.body.labValidation.id,labValidation, (error: boolean, inventory: any)=>{
                            if (error) return apiResponse.ErrorResponse(response, "PLANT0002");
                            plantsModel.updateLabSample(request.body.labSampleId, labSampleData, function (error: boolean, data: any) {
                                if (!error) {
                                    return apiResponse.successResponseWithData(response, "LABSAMPLE0002", inventory);
                                }
                                return apiResponse.ErrorResponse(response, "PLANT0002");
                            })
                        })
                    }

                } catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    public  updateLabSampleBySampleIDs(): any {
        return [
            authenticateJWT,
            //this.plantsValidation.addPlantExtraction(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                    // Display sanitized values/errors messages.
                       return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } 
                    else {
                        if (request.body.id) {
                            try {
                                let isError = false
                                const res:any = await new Promise((resolve, reject) => {
                                    //Fetching samples data to get observation_inputs
                                    plantsModel.getLabInventoryBySampleId(request.body.id, request, (error:Error, data:any, code) => {
                                        if (error) {
                                            reject(error);
                                        } else {
                                            resolve({ data, code });
                                        }
                                    });
                                });
                                console.log(res.data);
                            
                                //const resData = res.data.rowList;
                                //Checking if both the ids have required attributes
                                /**resData.map((item:any, index:number) => {
                                    const labValidation = resData[index].data.labValidation;
                                    if (
                                        !labValidation.observation_inputs ||
                                        !labValidation.observation_inputs.inventory ||
                                        !labValidation.observation_inputs.inventory.inventoryData ||
                                        !labValidation.observation_inputs.inventory.totalQuantity === null
                                    ) {
                                        console.log("Validation failed, sending error response");
                                        isError = true
                                    }
                                })**/
                                if(!res.data || res.data.stock_quantity<request.body.sampleData[0].quantity){
                                    isError = true
                                }
                                if (isError) {
                                    return apiResponse.ErrorResponse(response, "PLANT0002");
                                }else{
                                    console.log("res.data.stock_quantity");
                                    request.body.sampleData[0].stock_quantity =   parseInt(res.data.stock_quantity, 10) - parseInt(request.body.sampleData[0].quantity, 10);
                                    console.log(parseInt(request.body.sampleData[0].quantity, 10));
                                    console.log(parseInt(res.data.stock_quantity, 10));
                                    console.log(request.body.sampleData[0].stock_quantity );
                                    plantsModel.updateLabInventoryBySampleId(request.body.id, request, (error:Error, data:any, code) => {
                                       });
                                    /**   
                                    for (let index = 0; index < resData.length; index++) {
                                        let labValidation = resData[index].data.labValidation;

                                        let totalValue = 0;
                                        let sampleData = request.body.sampleData[index];
                                        let inventoryDataArray =labValidation.observation_inputs.inventory.inventoryData;
                                        let nextDataId = inventoryDataArray.length + 1;

                                        inventoryDataArray.forEach((obj) => {
                                        totalValue += obj.quantity * 1;
                                        });

                                        sampleData.dataId = nextDataId;
                                        const currentTotalQuantity = totalValue + sampleData.quantity * 1;
                                        inventoryDataArray.push(sampleData);

                                        labValidation.observation_inputs.inventory.totalQuantity = currentTotalQuantity;

                                        let updatePayload = {
                                        observation_inputs: labValidation.observation_inputs,
                                        ph: labValidation.ph,
                                        ohc: labValidation.ohc,
                                        dsg: labValidation.dsg,
                                        whc: labValidation.whc,
                                        bd: labValidation.bd,
                                        fc: labValidation.fc,
                                        fs: labValidation.fs,
                                        lgc: labValidation.lgc,
                                        ec: labValidation.ec,
                                        es: labValidation.es,
                                        moisture: labValidation.moisture,
                                        analysisStatus: labValidation.analysis_status,
                                        disposalStatus: labValidation.disposal_status,
                                        updatedBy: request.headers.userId,
                                        };

                                        // updating labSampleValidation Data
                                        plantsModel.updateLabSampleValidation(
                                        labValidation.id,
                                        updatePayload,
                                        () => {}
                                        );
                                    }**/
                                    return apiResponse.successResponseWithData(
                                        response,
                                        "LABSAMPLE0002",
                                        res.data
                                    );
                                }
                            } catch (error) {
                                console.error("Error occurred:", error);
                                return apiResponse.ErrorResponse(response, "PLANT0002");
                            }
                        }else{
                            return apiResponse.ErrorResponse(response, "GEN0007")
                        }
                    }
                } catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /plants/get-lab-sample/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Get plants extraction
     *     parameters:
     *       - in: path
     *         name: plantId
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
     *         description: Get plants extraction
     *     responses:
     *       200:
     *         description: Plants extraction list display Successfully.
     * 
     */

    public getLabSampleByPlantId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getLabSampleByPlantId(parseInt(request.params.plantId), request, function (error: boolean, data: any, code: string) {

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

       /**
     * @swagger
     * /plants/get-duplicate-plant-name/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get duplicate plants
     *     parameters:
     *       - in: path
     *         name: plantId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get duplicate plants
     *     responses:
     *       200:
     *         description: Duplicate plants list display Successfully.
     * 
     */

 
    public getDuplicatePlants(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.getDuplicatePlants(parseInt(request.params.plantId), function (error: boolean, code: string, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getDuplicatePlants', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

           /**
     * @swagger
     * /plants/mark-plant-original/{plantId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Mark plants as original
     *     parameters:
     *       - in: path
     *         name: plantId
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
     *            otherPlants:
     *               type: array
     *               items:
     *                 type: object
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: mark plant to original.
     *     responses:
     *       200:
     *         description: Plant marked original Successfully.
     * 
     */


    public markPlantAsOriginal(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let isOriginal: number = request.body.isOriginal;
                        let scientificName: string = request.body.scientificName;

                        plantsModel.markPlantAsOriginal(parseInt(request.params.plantId), isOriginal, scientificName, function (error: boolean, code: string, data: any) {

                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }

                            return apiResponse.unauthorizedResponse(response, code);
                        })

                    }

                } catch (err) {
                    createLog(err, 'markPlantAsOriginal', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
     * @swagger
     * /plants/get-plants-sub-parts-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get plants sub parts 
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get plants sub parts
     *     responses:
     *       200:
     *         description: Plants Sub Parts list display Successfully.
     * 
     */

    public getPlantSubParts(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantSubParts(function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        })

                    }

                } catch (err) {
                    createLog(err, 'getPlantFormWithPlantPart', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
    * @swagger
    * /plants/get-latest-lab-sample-id:
    *   post:
    *     tags:
    *       - PlantsController
    *     summary: Get lab sample latest id
    *     parameters:
    *       - name: token
    *         in: header
    *         type: string
    *         required: true
    *         description: Get lab sample latest id.
    *     responses:
    *       200:
    *         description: Lab sample latest id fetched successfully.
    * 
    */

    public getLatestLabSampleId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.getLatestLabSampleId(function (error: boolean, code: string, data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, code);
                        })
                    }

                } catch (err) {
                    createLog(err, 'getLatestLabSampleId', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


     /**
     * @swagger
     * /plants/get-lab-sample-no-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get lab sample list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get lab sample list
     *     responses:
     *       200:
     *         description: Lab sample list display Successfully.
     * 
     */

     public getLabSampleNoList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getLabSampleNoList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getLabSampleNoList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
/**
     * @swagger
     * /plants/get-lab-sample-no-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get lab sample list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get lab sample list
     *     responses:
     *       200:
     *         description: Lab sample list display Successfully.
     * 
     */

 public getLabSampleNoListByPlantId(): any {
    return [
        authenticateJWT,
        async (request: Request, response: Response) => {
            try {
                const errors = validationResult(request);
                if (!errors.isEmpty()) {
                    // Display sanitized values/errors messages.
                    return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                } else {
                    plantsModel.getLabSampleNoListById(parseInt(request.params.plantId),function (error, data, code) {
                        if (error) {
                            return apiResponse.ErrorResponse(response, code);
                        } else {
                            return apiResponse.successResponseWithData(response, code, data);
                        }
                    })
                }

            } catch (err) {
                createLog(err, 'getLabSampleNoList', null, "plantsController");
                return apiResponse.ErrorResponse(response, "GEN0004");
            }
        }
    ]
}


       /**
     * @swagger
     * /plants/get-geographical-area-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get geographical list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get geographical list
     *     responses:
     *       200:
     *         description: Geographical area list display Successfully.
     * 
     */

       public getGeographicalAreaList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getGeographicalAreaList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getGeographicalAreaList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


      /**
     * @swagger
     * /plants/save-sample-sheet/{labSampleId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Lab Sample Sheet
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
     *         description: File uploaded Successfully
     * 
     */
    public addSheetForLabSamples(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId: number = +request.headers.userId || 0;
                        // Limit number of files
                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                       
                        if (+request.files.length > maxFileLimit) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } else {
                            let labSampleData = {
                                labSampleId: +request.params.labSampleId,
                            }

                            console.log(request.files[0].originalname,'-->>')
                            if (+request.files.length > 0) {
                                let subFolderName = randomstring.generate({
                                    length: 6,
                                    charset: 'alphabetic'
                                });
                                s3.uploadFileToLocalAndSaveToS3('uploadLabSampleSheet', 'labSamples/files', subFolderName, request, response, ['files'], labSampleData.labSampleId, async function (err: any, docName: any) {
                                    if (err) {
                                        return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                    } else {
                                        let files = [];

                                        docName.forEach(function (name, index) {
                                            files.push({
                                                "labSampleSheetId": labSampleData.labSampleId,
                                                "originalName": request.files[0].originalname,
                                                "file": name,
                                                "status": 1
                                            });
                                        });
                                        
                                        plantsModel.addLabSampleSheet(labSampleData.labSampleId, files, userId, function (error: boolean, code: string, data: any) {
                                            if (error) {
                                                return apiResponse.ErrorResponse(response, code);
                                            } else {
                                                return apiResponse.successResponseWithData(response, code,  data );
                                            }
                                        });
                                    }
                                });
                            } else {
                                return apiResponse.ErrorResponse(response, "PLANT0067");
                            }
                        }
                    }
                } catch (err) {
                    createLog(err, 'addSheetForLabSamples', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

      /**
     * @swagger
     * /plants/save-functionality-sheet/{plantFunctionalityId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       functionality Sheet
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
     *         description: File uploaded Successfully
     * 
     */
       public addSheetForfunctionality(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId: number = +request.headers.userId || 0;
                        // Limit number of files
                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                       
                        if (+request.files.length > maxFileLimit) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } else {
                            let plantFunctionalityId= +request.params.plantFunctionalityId;

                            if (+request.files.length > 0) {
                                let subFolderName = randomstring.generate({
                                    length: 6,
                                    charset: 'alphabetic'
                                });
                                s3.uploadFileToLocalAndSaveToS3('uploadfunctionalitySheet', 'plantFunctionality/files', subFolderName, request, response, ['files'], plantFunctionalityId, async function (err: any, docName: any) {
                                    if (err) {
                                        return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                    } else {
                                        let files = [];

                                        docName.forEach(function (name, index) {
                                            files.push({
                                                "functionalityId": plantFunctionalityId,
                                                "originalName": request.files[0].originalname,
                                                "file": name,
                                                "status": 1
                                            });
                                        });
                                        
                                        plantsModel.addFunctionalitySheet(plantFunctionalityId, files, userId, function (error: boolean, code: string, data: any) {
                                            if (error) {
                                                return apiResponse.ErrorResponse(response, code);
                                            } else {
                                                return apiResponse.successResponseWithData(response, code,  data );
                                            }
                                        });
                                    }
                                });
                            } else {
                                return apiResponse.ErrorResponse(response, "PLANT0067");
                            }
                        }
                    }
                } catch (err) {
                    createLog(err, 'addSheetForLabSamples', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };    
      /**
     * @swagger
     * /plants/get-extractions-list:
     *   post:
     *     tags:
     *       - PlantsController
     *     summary: Plant extraction list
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
     *             formId:
     *               type: number
     *             plantPartId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Plant extraction list.
     *     responses:
     *       200:
     *         description: Plant extraction list display Successfully
     * 
     */

      public getPlantExtractions(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        plantsModel.getPlantExtractions(request, function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "PLANT0072",data);
                            }

                            return apiResponse.ErrorResponse(response, "GEN0007");
                        })
                    }

                } catch (err) {
                    createLog(err, 'getPlantExtractions', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

       /**
     * @swagger
     * /plants/extraction-filters-list:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get plant extraction filters list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Plant extraction filters list
     *     responses:
     *       200:
     *         description: Pant extraction filters list display Successfully.
     * 
     */

       public extractionFiltersList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        plantsModel.preparationFiltersList(function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'extractionFiltersList', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


      /**
     * @swagger
     * /plants/save-inventory-documents/{labSampleId}:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Lab Sample Sheet
     *     consumes:
     *       - multipart/form-data
     *     parameters:
     *       - in: path
     *         name: labSampleId
     *         schema:
     *           type: integer
     *         required: true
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
     *         description: File uploaded Successfully
     * 
     */
    public saveInventoryDocuments(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        if (+request.files.length > 0) {
                            let labSampleId = +request.params.labSampleId;
                            let filedIds = Array.isArray(request.files) && request.files.map((file) => {
                                return file.fieldname
                            });
                            let inventoryIds = [];

                            if (filedIds.length) {
                                if (typeof request.body.inventory === 'string') {
                                    request.body.inventory = JSON.parse(request.body.inventory);
                                }

                                const inventoryMap = new Map();
                                request.body?.inventory.forEach(data => {
                                    inventoryMap.set(data.dataId, data.dbId);
                                });

                                inventoryIds = filedIds.map(id => {
                                    if (id.startsWith('dt')) {
                                        const dbId = inventoryMap.get(id);
                                        if (dbId !== undefined) {
                                            return parseInt(dbId);
                                        }
                                    } else {
                                        return parseInt(id);
                                    }
                                    return id;
                                });
                            };

                            let subFolderName = randomstring.generate({
                                length: 6,
                                charset: 'alphabetic'
                            });
                            s3.uploadFileToLocalAndSaveToS3('uploadLabSampleSheet', process.env.INVENTORY_FILE_URL, subFolderName, request, response, ['files'], labSampleId, async function (err: any, docName: any) {
                                if (err) {
                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                } else {
                                    plantsModel.getLabValidationFromId(labSampleId, function (error: boolean, inventoryData: any) {
                                        if (!error) {

                                            inventoryData?.map((inventory: any) => {
                                                let fileDataId = inventoryIds.length && inventoryIds.find((fieldId: number) => fieldId == inventory.id);
                                                if (Number.isInteger(fileDataId)) {
                                                    let fieldIndex = inventoryIds.findIndex((fieldId: number) => fieldId == fileDataId)
                                                    if (fieldIndex !== -1 && docName[fieldIndex]) {
                                                        inventory.sampleDocument = docName[fieldIndex];
                                                    };
                                                }
                                            }); 

                                            let updatedBy = +request.headers.userId || 0;
                                            plantsModel.updateLabSampleInventoryValidation(labSampleId, inventoryData, updatedBy, function (error: boolean) {
                                                if (!error) {
                                                    return apiResponse.successResponse(response, "LABSAMPLE0002");
                                                } else {
                                                    return apiResponse.ErrorResponse(response, "GEN0004");
                                                }
                                            })
                                        };
                                    });
                                }
                            });
                        } else {
                            return apiResponse.ErrorResponse(response, "PLANT0069");
                        }
                    }
                } catch (err) {
                    createLog(err, 'addSheetForLabSamples', null, "plantsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };


}

export default PlantsController;