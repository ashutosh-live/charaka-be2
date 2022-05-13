import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import AdditivesValidation from "./validation/additivesValidation";
import additivesModel from "../models/additivesModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";
import s3 from "../helpers/S3";
class PlantsController {
    private additivesValidation: AdditivesValidation;

    constructor() {
        this.additivesValidation = new AdditivesValidation();
    }


    /**
     * @swagger
     * /additives/add:
     *   post:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Add additives Api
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
     *             - name
     *             - number
     *           properties:
     *             name:
     *               type: string
     *             number:
     *               type: number
     *             maxLevel:
     *               type: number
     *             foodCategoryId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additive save Successfully
     * 
     */

    public addAdditives(): any {
        return [
            authenticateJWT,
            this.additivesValidation.addAdditives(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additivesData = {
                            name: request.body.name,
                            number: request.body.number,
                            maxLevel: request.body.maxLevel,
                            foodCategoryId:request.body.foodCategoryId,
                            status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        additivesModel.addAdditives(additivesData, function (error: boolean,data: any) {
                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0001",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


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
     * /additives/update/{additiveId}:
     *   put:
     *     tags:
     *       - AdditivesController
     *     description:
     *       Update additives Api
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
     *             name:
     *               type: string
     *             number:
     *               type: number
     *             maxLevel:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Additives updated Successfully
     * 
     */

    public updateAdditives(): any {
        return [
            authenticateJWT,
            this.additivesValidation.updateAdditives(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let additivesData = {
                            additiveId: parseInt(request.params.additiveId),
                            name: request.body.name?request.body.name:null,
                            number: request.body.number?request.body.number:null,
                            maxLevel: request.body.maxLevel?request.body.maxLevel:null,
                            status: request.body.status?parseInt(request.body.status):null,
                            updatedBy: request.headers.userId,
                            updatedAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        additivesModel.updateAdditives(additivesData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0002",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })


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
     * /additives/detail/{additiveId}:
     *   get:
     *     tags:
     *       - AdditiveController
     *     summary: Get a additives detail by additive ID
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
     *         description: Get a additives detail by additive ID
     *     responses:
     *       200:
     *         description: Get additives detail Successfully.
     * 
     */

    public additivesDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getAdditiveDetail(parseInt(request.params.additiveId), function (error, data,code) {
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
    }

    /**
     * @swagger
     * /additives/list:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives list
     *     responses:
     *       200:
     *         description: Get additives list Successfully.
     * 
     */

    public additivesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        additivesModel.getAdditiveList(function (error, data,code) {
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
     *               - researchStageId
     *             properties:
     *               additiveId:
     *                 type: number
     *               assignedTo:
     *                 type: number
     *               researchStageId:
     *                 type: number
     *               comment:
     *                 type: string
     *               dueDate:
     *                 type: string
     *               status:
     *                 type: number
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
     * /additives/get-task-detail/{additiveId}:
     *   get:
     *     tags:
     *       - AdditivesController
     *     summary: Get a additives task detail by additive ID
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
     *         description: Get a additives task detail by additive ID
     *     responses:
     *       200:
     *         description: Additive task detail Successfully.
     * 
     */


    public getAdditiveTaskDetail(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.getAdditiveTaskDetail(parseInt(request.params.additiveId), function (error: boolean, data:any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "ADTIVE0008",data);
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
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
     * /additives/task/{additiveTaskId}:
     *   delete:
     *     tags:
     *       - AdditivesController
     *     summary: Delete plants task detail by additive task ID
     *     parameters:
     *       - in: path
     *         name: additiveTaskId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Delete plants task detail by additive task ID
     *     responses:
     *       200:
     *         description: Additive Task Delete Successfully.
     * 
     */

    public deleteAdditiveTaskByid(): any{
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {                    
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additivesModel.deleteAdditiveTaskByid(parseInt(request.params.additiveTaskId), function (error: boolean) {

                            if (!error) {
                                return apiResponse.successResponse(response, "ADTIVE0009");
                            }

                            return apiResponse.unauthorizedResponse(response, "GEN0007");
                        })

                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    // /**
    //  * @swagger
    //  * /plants/add-regions:
    //  *   post:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Add plants regions Api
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
    //  *             - plantId
    //  *             - regionId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             regionId:
    //  *               type: number
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant save Successfully
    //  * 
    //  */

    // public addPlantRegions(): any{
    //     return[
    //         authenticateJWT,
    //         this.plantsValidation.addPlantRegions(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {
    //                     let regionData = {
    //                         plantId:request.body.plantId,
    //                         regionId:request.body.regionId,
    //                         createdAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         createdBy: request.headers.userId  || 0
    //                     } 
    //                     plantsModel.addPlantRegions(regionData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "REGION0002", data);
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


    // /**
    //  * @swagger
    //  * /plants/get-regions-list/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants resgions list by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants resgions list by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant resgions list display Successfully.
    //  * 
    //  */

    // public getPlantRegionsList(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantRegionsList(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "REGION0003",data);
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


    // /**
    //  * @swagger
    //  * /plants/get-regions-detail/{plantRegionId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants resgions details by plant region ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantRegionId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants resgions details by plant region ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant resgions details display Successfully.
    //  * 
    //  */

    // public getPlantRegionsDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantRegionsDetail(parseInt(request.params.plantRegionId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "REGION0004",data);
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



    // /**
    //  * @swagger
    //  * /plants/add-functionalities:
    //  *   post:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Add plants functionalities Api
    //  *     description:
    //  *       Add plants functionalities Api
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
    //  *             - plantId
    //  *             - functionalityId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             functionalityId:
    //  *               type: number
    //  *             explanation:
    //  *               type: string
    //  *             bioActiveCompounds:
    //  *               type: string
    //  *             comment:
    //  *               type: string
    //  *             source:
    //  *               type: string
    //  *             sourceId:
    //  *               type: number
    //  *             sourceLink:
    //  *               type: string
    //  *             editableParts:
    //  *               type: string
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant functionalities save Successfully
    //  * 
    //  */

    // public addFunctionalities(): any{
    //     return[
    //         authenticateJWT,
    //         this.plantsValidation.addFunctionalities(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {
    //                     let functionalitiesData = {
    //                         plantId:request.body.plantId,
    //                         functionalityId:request.body.functionalityId,
    //                         explanation:request.body.explanation? request.body.explanation: null,
    //                         bioActiveCompounds:request.body.bioActiveCompounds? request.body.bioActiveCompounds: null,
    //                         comment:request.body.comment? request.body.comment: null,
    //                         editableParts:request.body.editableParts? request.body.editableParts: null,
    //                         sourceId:request.body.sourceId? request.body.sourceId: null,
    //                         sourceLink:request.body.sourceLink? request.body.sourceLink: null,
    //                         source:request.body.source? request.body.source: null,
    //                         createdAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         createdBy: request.headers.userId  || 0
    //                     } 
    //                     plantsModel.addFunctionalities(functionalitiesData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0010", data);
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

    // /**
    //  * @swagger
    //  * /plants/update-functionalities/{plantFunctionalitiesId}:
    //  *   put:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: update plants functionalities Api
    //  *     description:
    //  *       update plants functionalities Api
    //  *     produces:
    //  *       - application/json
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantFunctionalitiesId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: body
    //  *         description: object
    //  *         in: body
    //  *         required: true
    //  *         schema:
    //  *           type: object
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             functionalityId:
    //  *               type: number
    //  *             explanation:
    //  *               type: string
    //  *             bioActiveCompounds:
    //  *               type: string
    //  *             comment:
    //  *               type: string
    //  *             source:
    //  *               type: string
    //  *             sourceId:
    //  *               type: number
    //  *             sourceLink:
    //  *               type: string
    //  *             editableParts:
    //  *               type: string
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant functionalities updated Successfully
    //  * 
    //  */

    // public updatePlantFunctionalities(): any{
    //     return[
    //         authenticateJWT,
    //         this.plantsValidation.updatePlantFunctionalities(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {
                        
    //                     let functionalitiesData = {
    //                         plantFunctionalitiesId: request.params.plantFunctionalitiesId,
    //                         plantId:request.body.plantId ? request.body.plantId : null,
    //                         functionalityId:request.body.functionalityId ? request.body.functionalityId : null,
    //                         explanation:request.body.explanation? request.body.explanation: null,
    //                         bioActiveCompounds:request.body.bioActiveCompounds? request.body.bioActiveCompounds: null,
    //                         comment:request.body.comment? request.body.comment: null,
    //                         editableParts:request.body.editableParts? request.body.editableParts: null,
    //                         source:request.body.source? request.body.source: null,
    //                         sourceId:request.body.sourceId? request.body.sourceId: null,
    //                         sourceLink:request.body.sourceLink? request.body.sourceLink: null,
    //                         updatedAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         updatedBy: request.headers.userId  || 0
    //                     } 
    //                     plantsModel.updatePlantFunctionalities(functionalitiesData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0010", data);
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


    // /**
    //  * @swagger
    //  * /plants/get-functionalities-list/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants functionalities list by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants functionalities list by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants functionalities list display Successfully.
    //  * 
    //  */

    // public getPlantFunctionalities(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantFunctionalities(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0013",data);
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


    // /**
    //  * @swagger
    //  * /plants/get-functionalities-detail/{plantFunctionalitiesId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants functionalities detail by plant Functionalities ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantFunctionalitiesId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants functionalities detail by plant Functionalities ID
    //  *     responses:
    //  *       200:
    //  *         description: plants functionalities details display Successfully.
    //  * 
    //  */

    // public getPlantFunctionalitiesDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantFunctionalitiesDetail(parseInt(request.params.plantFunctionalitiesId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0014",data);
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


    // /**
    //  * @swagger
    //  * /plants/functionalities/{plantFunctionalitiesId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete plants functionalities detail by plant functionalities ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantFunctionalitiesId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description:  Delete plants functionalities detail by plant functionalities ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant functionalities Delete Successfully.
    //  * 
    //  */

    // public deleteFunctionalitiesByid(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteFunctionalitiesByid(parseInt(request.params.plantFunctionalitiesId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0015");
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



    // /**
    //  * @swagger
    //  * /plants/all-functionalities/{plantId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete plants functionalities by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description:  Delete plants functionalities by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant functionalities Delete Successfully.
    //  * 
    //  */

    // public deleteFunctionalities(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteFunctionalities(parseInt(request.params.plantId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0015");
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

    // /**
    //  * @swagger
    //  * /plants/search?scientificName={scientificName}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants list detail by suggestion
    //  *     parameters:
    //  *       - in: path
    //  *         name: scientificName
    //  *         schema:
    //  *           type: string
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants list detail by suggestion
    //  *     responses:
    //  *       200:
    //  *         description: Plant list display Successfully.
    //  * 
    //  */


    // public seachPlants(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.seachTasks(request.query, function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0013",data);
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


    // /**
    //  * @swagger
    //  * /plants/save-files/{plantId}:
    //  *   post:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Add plants Api
    //  *     consumes:
    //  *       - multipart/form-data
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - in: formData
    //  *         name: images1
    //  *         type: file
    //  *         required: true
    //  *       - in: formData
    //  *         name: images2
    //  *         type: file
    //  *         required: true
    //  *       - in: formData
    //  *         name: images3
    //  *         type: file
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant images uploaded Successfully
    //  * 
    //  */

    // public saveFilesPlant(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {
    //                     let pantId = request.params.plantId
    //                     let subFolderName = randomstring.generate({
    //                         length: 6,
    //                         charset: 'alphabetic'
    //                     });
    //                     s3.fileUploadOnLocal('uploadPlantDocs', subFolderName, request, response, ['images'], function (err) {

    //                         if (err) {
    //                             return apiResponse.ErrorResponseWithMsg(response, "GEN0000",err);
    //                         }else{
    //                             s3.uploadFilesS3('plants/images', 'uploadPlantDocs/original', subFolderName, pantId, function (err, docName) {
    //                                if(err){
    //                                  return apiResponse.ErrorResponse(response, "PLANT0018");

    //                                }else{
    //                                 let files = [];
    //                                     docName.forEach(function (name, index) {
    //                                         files.push({
    //                                             "plant_id": request.params.plantId,
    //                                             "file_name": request.files[index] && request.files[index].originalname ? request.files[index].originalname : '',
    //                                             "file_path": name,
    //                                             "status": 1,
    //                                             "default": (request.files[index].originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1 )? 1 : 0,
    //                                             "created_by": request.headers.userId  || 0,
    //                                             "created_at":  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                                         });
    //                                     });

    //                                     plantsModel.saveFileData(files, function (error: boolean) {

    //                                         if (!error) {
    //                                             return apiResponse.successResponseWithData(response, "PLANT0016",files);
    //                                         }
                
    //                                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                                     })
    //                                }
                                    
    //                             });
    //                         }
                            

    //                     })

    //                 }

    //             } catch (err) {
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }

    // /**
    //  * @swagger
    //  * /plants/plant-image/{imageId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete plants images by image ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: imageId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description:  Delete plants images by image ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant image Deleted Successfully.
    //  * 
    //  */

    // public deleteImagePlant(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteImagePlant(parseInt(request.params.imageId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0019");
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



    // /**
    //  * @swagger
    //  * /plants/plant-image-list/{plantId}?statusId={statusId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants image list by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - in: path
    //  *         name: statusId
    //  *         schema:
    //  *           type: string
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants image list by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants images list display Successfully.
    //  * 
    //  */

    // public getImagePlantList(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getImagePlantList(parseInt(request.params.plantId),(request.query.statusId ? request.query.statusId :1) , function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0020",data);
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


    // /**
    //  * @swagger
    //  * /plants/plant-image-detail/{imageId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants image detail by image ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: imageId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants image detail by image ID
    //  *     responses:
    //  *       200:
    //  *         description: plants images detail display Successfully.
    //  * 
    //  */

    // public getImagePlantDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getImagePlantDetail(parseInt(request.params.imageId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0021",data);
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



    // /**
    //  * @swagger
    //  * /plants/physico-chemical:
    //  *   put:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Update physico chemical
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
    //  *             - plantId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             meltingFreezingPoint:
    //  *               type: string
    //  *             boilingPoint:
    //  *               type: string
    //  *             pka:
    //  *               type: string
    //  *             phMaximumConcentration:
    //  *               type: string
    //  *             ec:
    //  *               type: string
    //  *             moisture:
    //  *               type: string
    //  *             coefficentOfExpansion:
    //  *               type: string
    //  *             porosity:
    //  *               type: string
    //  *             density:
    //  *               type: string
    //  *             flammability:
    //  *               type: string
    //  *             thermalStability:
    //  *               type: string
    //  *             viscosity:
    //  *               type: string
    //  *             gelificationEmulsification:
    //  *               type: string
    //  *             crystallization:
    //  *               type: string
    //  *             adhesiveStrength:
    //  *               type: string
    //  *             cohesiveStrength:
    //  *               type: string
    //  *             leaveningPower:
    //  *               type: string
    //  *             micMlcMicrobial:
    //  *               type: string
    //  *             oxidation:
    //  *               type: string
    //  *             compressiveStrength:
    //  *               type: string
    //  *             tensileStrength:
    //  *               type: string
    //  *             shearResistance:
    //  *               type: string
    //  *             impact:
    //  *               type: string
    //  *             others:
    //  *               type: string
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant updated Successfully
    //  * 
    //  */

    // public updatePhysicoChemicalPlant(): any {
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.updatePhysicoChemicalPlant(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 // Extract the validation errors from a request.
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     let plantData: {[k:string]:any} ={
    //                         plant_id: request.body.plantId ? request.body.plantId : 0,
    //                         updated_by: request.headers.userId,
    //                         updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         created_by: request.headers.userId,
    //                         created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
    //                     };

    //                     request.body.meltingFreezingPoint ? plantData.melting_freezing_point = request.body.meltingFreezingPoint : null;
    //                     request.body.boilingPoint ? plantData.boiling_point = request.body.boilingPoint : null;
    //                     request.body.pka ? plantData.pka = request.body.pka : null;
    //                     request.body.phMaximumConcentration ? plantData.ph_maximum_concentration = request.body.phMaximumConcentration : null;
    //                     request.body.ec ? plantData.ec = request.body.ec : null;
    //                     request.body.moisture ? plantData.moisture = request.body.moisture : null;
    //                     request.body.coefficentOfExpansion ? plantData.coefficent_of_expansion = request.body.coefficentOfExpansion : null;
    //                     request.body.porosity ? plantData.porosity = request.body.porosity : null;
    //                     request.body.density ? plantData.density = request.body.density : null;
    //                     request.body.flammability ? plantData.flammability = request.body.flammability : null;
    //                     request.body.thermalStability ? plantData.thermal_stability = request.body.thermalStability : null;
    //                     request.body.viscosity ? plantData.viscosity = request.body.viscosity : null;

    //                     request.body.gelificationEmulsification ? plantData.gelification_emulsification = request.body.gelificationEmulsification : null;
    //                     request.body.crystallization ? plantData.crystallization = request.body.crystallization : null;
    //                     request.body.adhesiveStrength ? plantData.adhesive_strength = request.body.adhesiveStrength : null;
    //                     request.body.cohesiveStrength ? plantData.cohesive_strength = request.body.cohesiveStrength : null;
    //                     request.body.leaveningPower ? plantData.leavening_power = request.body.leaveningPower : null;
    //                     request.body.micMlcMicrobial ? plantData.mic_mlc_microbial = request.body.micMlcMicrobial : null;
    //                     request.body.oxidation ? plantData.oxidation = request.body.oxidation : null;
    //                     request.body.compressiveStrength ? plantData.compressive_strength = request.body.compressiveStrength : null;
    //                     request.body.tensileStrength ? plantData.tensile_strength = request.body.tensileStrength : null;
    //                     request.body.shearResistance ? plantData.shearResistance = request.body.shearResistance : null;
    //                     request.body.impact ? plantData.tensile_strength = request.body.impact : null;
    //                     request.body.others ? plantData.others = request.body.others : null;


    //                     plantsModel.updatePhysicoChemicalPlant(plantData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "GEN0006",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })


    //                 }
    //             } catch (error) {
    //                 //throw error in json response with status 500.
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }



    // /**
    //  * @swagger
    //  * /plants/get-physico-chemical-detail/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants physico detail by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants physico detail by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants physico detail display Successfully.
    //  * 
    //  */

    // public getPhysicoChemicalDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPhysicoChemicalDetail(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0022",data);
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


    // /**
    //  * @swagger
    //  * /plants/nutrional-information:
    //  *   put:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Update nutrional information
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
    //  *             - plantId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             calories:
    //  *               type: string
    //  *             proteins:
    //  *               type: string
    //  *             netCarbohydrates:
    //  *               type: string
    //  *             freeSugars:
    //  *               type: string
    //  *             sodium:
    //  *               type: string
    //  *             totalFats:
    //  *               type: string
    //  *             saturatedFats:
    //  *               type: string
    //  *             monoInsaturatedFats:
    //  *               type: string
    //  *             polyInsaturatedFats:
    //  *               type: string
    //  *             transFats:
    //  *               type: string
    //  *             cholesterol:
    //  *               type: string
    //  *             totalFiber:
    //  *               type: string
    //  *             solubleFiber:
    //  *               type: string
    //  *             insolubleFiber:
    //  *               type: string
    //  *             vitamins:
    //  *               type: string
    //  *             minerals:
    //  *               type: string
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Data updated Successfully
    //  * 
    //  */

    // public updateNutrionalInformationPlant(): any {
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.updateNutrionalInformationPlant(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 // Extract the validation errors from a request.
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     let plantData: {[k:string]:any} ={
    //                         plant_id: request.body.plantId ? request.body.plantId : 0,
    //                         updated_by: request.headers.userId,
    //                         updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         created_by: request.headers.userId,
    //                         created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
    //                     };

    //                     request.body.calories ? plantData.calories = request.body.calories : null;
    //                     request.body.proteins ? plantData.proteins = request.body.proteins : null;
    //                     request.body.netCarbohydrates ? plantData.net_carbohydrates = request.body.netCarbohydrates : null;
    //                     request.body.freeSugars ? plantData.free_sugars = request.body.freeSugars : null;
    //                     request.body.sodium ? plantData.sodium = request.body.sodium : null;
    //                     request.body.totalFats ? plantData.total_fats = request.body.totalFats : null;

    //                     request.body.saturatedFats ? plantData.saturated_fats = request.body.saturatedFats : null;
    //                     request.body.monoInsaturatedFats ? plantData.mono_insaturated_fats = request.body.monoInsaturatedFats : null;

    //                     request.body.polyInsaturatedFats ? plantData.poly_insaturated_fats = request.body.polyInsaturatedFats : null;

    //                     request.body.transFats ? plantData.trans_fats = request.body.transFats : null;
    //                     request.body.cholesterol ? plantData.cholesterol = request.body.cholesterol : null;
    //                     request.body.totalFiber ? plantData.total_fiber = request.body.totalFiber : null;

    //                     request.body.solubleFiber ? plantData.soluble_fiber = request.body.solubleFiber : null;

    //                     request.body.insolubleFiber ? plantData.insoluble_fiber = request.body.insolubleFiber : null;
    //                     request.body.vitamins ? plantData.vitamins = request.body.vitamins : null;

    //                     request.body.minerals ? plantData.minerals = request.body.minerals : null;


    //                     plantsModel.updateNutrionalInformationPlant(plantData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "GEN0006",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })


    //                 }
    //             } catch (error) {
    //                 //throw error in json response with status 500.
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }


    // /**
    //  * @swagger
    //  * /plants/get-nutrional-information-detail/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants nutrional information detail by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants nutrional information detail by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants nutrional information detail display Successfully.
    //  * 
    //  */

    // public getNutrionalInformationDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getNutrionalInformationDetail(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0023",data);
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


    // /**
    //  * @swagger
    //  * /plants/organoleptic:
    //  *   put:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Update organoleptic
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
    //  *             - plantId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             formShapeSize:
    //  *               type: string
    //  *             tastePurgeTrap:
    //  *               type: string
    //  *             juiciness:
    //  *               type: string
    //  *             greasiness:
    //  *               type: string
    //  *             texture:
    //  *               type: string
    //  *             hardness:
    //  *               type: string
    //  *             plasticity:
    //  *               type: string
    //  *             elasticity:
    //  *               type: string
    //  *             smell:
    //  *               type: string
    //  *             sound:
    //  *               type: string
    //  *             colorAppearance:
    //  *               type: string
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Data updated Successfully
    //  * 
    //  */

    // public updateOrganolepticPlant(): any {
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.updateOrganolepticPlant(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 // Extract the validation errors from a request.
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     let plantData: {[k:string]:any} ={
    //                         plant_id: request.body.plantId ? request.body.plantId : 0,
    //                         updated_by: request.headers.userId,
    //                         updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
    //                         created_by: request.headers.userId,
    //                         created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
    //                     };

    //                     request.body.formShapeSize ? plantData.form_shape_size = request.body.formShapeSize : null;
    //                     request.body.tastePurgeTrap ? plantData.taste_purge_trap = request.body.tastePurgeTrap : null;
    //                     request.body.juiciness ? plantData.juiciness = request.body.juiciness : null;
    //                     request.body.greasiness ? plantData.greasiness = request.body.greasiness : null;
    //                     request.body.texture ? plantData.texture = request.body.texture : null;
    //                     request.body.hardness ? plantData.hardness = request.body.hardness : null;

    //                     request.body.plasticity ? plantData.plasticity = request.body.plasticity : null;
    //                     request.body.elasticity ? plantData.elasticity = request.body.elasticity : null;

    //                     request.body.smell ? plantData.smell = request.body.smell : null;

    //                     request.body.sound ? plantData.sound = request.body.sound : null;
    //                     request.body.colorAppearance ? plantData.color_appearance = request.body.colorAppearance : null;

    //                     plantsModel.updateOrganolepticPlant(plantData, function (error: boolean,data: any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "GEN0006",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })


    //                 }
    //             } catch (error) {
    //                 //throw error in json response with status 500.
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }

    // /**
    //  * @swagger
    //  * /plants/get-organoleptic-detail/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants organoleptic detail by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants organoleptic detail by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants organoleptic detail display Successfully.
    //  * 
    //  */

    // public getOrganolepticDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getOrganolepticDetail(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0024",data);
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


    // /**
    //  * @swagger
    //  * /plants/add-product-categories:
    //  *   post:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Add plants product categories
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
    //  *             - plantId
    //  *             - productCategoryId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             productCategoryId:
    //  *               type: number
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant product categories save Successfully
    //  * 
    //  */

    // public addPlantProductCat(): any {
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.addPlantProductCat(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 // Extract the validation errors from a request.
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     let plantData = {
    //                         plantId: request.body.plantId,
    //                         productCategoryId: request.body.productCategoryId,
    //                         status: 1,
    //                         createdBy: request.headers.userId,
    //                         createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
    //                     };

    //                     plantsModel.addPlantProductCat(plantData, function (error: boolean,data: any) {
    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0025",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })


    //                 }
    //             } catch (error) {
    //                 //throw error in json response with status 500.
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }


    // /**
    //  * @swagger
    //  * /plants/get-product-categories-list/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants product categories by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants product categories by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants product categories display Successfully.
    //  * 
    //  */

    // public getPlantProductCatList(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantProductCatList(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0027",data);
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


    // /**
    //  * @swagger
    //  * /plants/get-product-categories-detail/{plantProductCatId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants product categories detail by plant categories ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantProductCatId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants product categories detail by plant categories ID
    //  *     responses:
    //  *       200:
    //  *         description: plants product categories display Successfully.
    //  * 
    //  */

    // public getProductCatDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getProductCatDetail(parseInt(request.params.plantProductCatId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0027",data);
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


    // /**
    //  * @swagger
    //  * /plants/product-categories/{plantProductCatId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete plants product categories by plant categories ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantProductCatId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Delete plants product categories by plant categories ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant product categories Delete Successfully.
    //  * 
    //  */

    // public deleteProductCatByid(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteProductCatByid(parseInt(request.params.plantProductCatId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0028");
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


    // /**
    //  * @swagger
    //  * /plants/all-product-categories/{plantId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete all plants product categories by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Delete all plants product categories by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant product categories Delete Successfully.
    //  * 
    //  */

    // public deleteProductCat(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteProductCat(parseInt(request.params.plantId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0028");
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


    // /**
    //  * @swagger
    //  * /plants/add-food-categories:
    //  *   post:
    //  *     tags:
    //  *       - PlantsController
    //  *     description:
    //  *       Add plants food categories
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
    //  *             - plantId
    //  *             - foodCategoryId
    //  *           properties:
    //  *             plantId:
    //  *               type: number
    //  *             foodCategoryId:
    //  *               type: number
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *     responses:
    //  *       200:
    //  *         description: Plant food categories save Successfully
    //  * 
    //  */

    // public addPlantFoodCat(): any {
    //     return [
    //         authenticateJWT,
    //         this.plantsValidation.addPlantFoodCat(),
    //         async (request: Request, response: Response) => {
    //             try {
    //                 // Extract the validation errors from a request.
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     let plantData = {
    //                         plantId: request.body.plantId,
    //                         foodCategoryId: request.body.foodCategoryId,
    //                         status: 1,
    //                         createdBy: request.headers.userId,
    //                         createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
    //                     };

    //                     plantsModel.addPlantFoodCat(plantData, function (error: boolean,data: any) {
    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0029",data);
    //                         }

    //                         return apiResponse.unauthorizedResponse(response, "PLANT0002");
    //                     })


    //                 }
    //             } catch (error) {
    //                 //throw error in json response with status 500.
    //                 return apiResponse.ErrorResponse(response, "GEN0004");
    //             }
    //         }
    //     ]
    // }


    // /**
    //  * @swagger
    //  * /plants/get-food-categories-list/{plantId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants food categories by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a food product categories by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: plants food categories display Successfully.
    //  * 
    //  */

    // public getPlantFoodCatList(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getPlantFoodCatList(parseInt(request.params.plantId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0030",data);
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


    // /**
    //  * @swagger
    //  * /plants/get-food-categories-detail/{plantFoodCatId}:
    //  *   get:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Get a plants food categories detail by plant categories ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantFoodCatId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Get a plants food categories detail by plant categories ID
    //  *     responses:
    //  *       200:
    //  *         description: plants food categories display Successfully.
    //  * 
    //  */

    // public getFoodCatDetail(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.getFoodCatDetail(parseInt(request.params.plantFoodCatId), function (error: boolean, data:any) {

    //                         if (!error) {
    //                             return apiResponse.successResponseWithData(response, "PLANT0030",data);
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

    // /**
    //  * @swagger
    //  * /plants/food-categories/{plantFoodCatId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete plants food categories by plant categories ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantFoodCatId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Delete plants food categories by plant categories ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant food categories Delete Successfully.
    //  * 
    //  */

    // public deleteFoodCatByid(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteFoodCatByid(parseInt(request.params.plantFoodCatId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0031");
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


    // /**
    //  * @swagger
    //  * /plants/all-food-categories/{plantId}:
    //  *   delete:
    //  *     tags:
    //  *       - PlantsController
    //  *     summary: Delete all plants food categories by plant ID
    //  *     parameters:
    //  *       - in: path
    //  *         name: plantId
    //  *         schema:
    //  *           type: integer
    //  *         required: true
    //  *       - name: token
    //  *         in: header
    //  *         type: string
    //  *         required: true
    //  *         description: Delete all food product categories by plant ID
    //  *     responses:
    //  *       200:
    //  *         description: Plant Food categories Delete Successfully.
    //  * 
    //  */

    // public deleteFoodCat(): any{
    //     return [
    //         authenticateJWT,
    //         async (request: Request, response: Response) => {
    //             try {                    
    //                 const errors = validationResult(request);
    //                 if (!errors.isEmpty()) {
    //                     // Display sanitized values/errors messages.
    //                     return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
    //                 } else {

    //                     plantsModel.deleteFoodCat(parseInt(request.params.plantId), function (error: boolean) {

    //                         if (!error) {
    //                             return apiResponse.successResponse(response, "PLANT0031");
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


}

export default PlantsController;