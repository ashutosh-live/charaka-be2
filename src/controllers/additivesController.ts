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
     *       - AdditivesController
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
                            createdAt:  moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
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


                        additivesModel.updatePhysicoChemicalAdditives(additiveData, function (error: boolean,data: any) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, "GEN0006",data);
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
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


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