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
const additivesValidation_1 = require("./validation/additivesValidation");
const additivesModel_1 = require("../models/additivesModel");
const apiResponse_1 = require("../helpers/apiResponse");
const jwt_1 = require("../middlewares/jwt");
class PlantsController {
    constructor() {
        this.additivesValidation = new additivesValidation_1.default();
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
    addAdditives() {
        return [
            jwt_1.authenticateJWT,
            this.additivesValidation.addAdditives(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    // Extract the validation errors from a request.
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let additivesData = {
                            name: request.body.name,
                            number: request.body.number,
                            maxLevel: request.body.maxLevel,
                            foodCategoryId: request.body.foodCategoryId,
                            status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        additivesModel_1.default.addAdditives(additivesData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "ADTIVE0001", data);
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "GEN0007");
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
    updateAdditives() {
        return [
            jwt_1.authenticateJWT,
            this.additivesValidation.updateAdditives(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    // Extract the validation errors from a request.
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let additivesData = {
                            additiveId: parseInt(request.params.additiveId),
                            name: request.body.name ? request.body.name : null,
                            number: request.body.number ? request.body.number : null,
                            maxLevel: request.body.maxLevel ? request.body.maxLevel : null,
                            status: request.body.status ? parseInt(request.body.status) : null,
                            updatedBy: request.headers.userId,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        additivesModel_1.default.updateAdditives(additivesData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "ADTIVE0002", data);
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "GEN0007");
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
    additivesDetail() {
        return [
            jwt_1.authenticateJWT,
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        additivesModel_1.default.getAdditiveDetail(parseInt(request.params.additiveId), function (error, data, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponseWithData(response, code, data);
                            }
                        });
                    }
                }
                catch (err) {
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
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
    additivesList() {
        return [
            jwt_1.authenticateJWT,
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        additivesModel_1.default.getAdditiveList(function (error, data, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponseWithData(response, code, data);
                            }
                        });
                    }
                }
                catch (err) {
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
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
    updateAdditiveTask() {
        return [
            jwt_1.authenticateJWT,
            this.additivesValidation.updateAdditiveTask(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        additivesModel_1.default.updateAdditiveTask(request, function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "ADTIVE0005");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "GEN0007");
                        });
                    }
                }
                catch (err) {
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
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
    getAdditiveTaskDetail() {
        return [
            jwt_1.authenticateJWT,
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        additivesModel_1.default.getAdditiveTaskDetail(parseInt(request.params.additiveId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "ADTIVE0008", data);
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "GEN0007");
                        });
                    }
                }
                catch (err) {
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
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
    deleteAdditiveTaskByid() {
        return [
            jwt_1.authenticateJWT,
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        additivesModel_1.default.deleteAdditiveTaskByid(parseInt(request.params.additiveTaskId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "ADTIVE0009");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "GEN0007");
                        });
                    }
                }
                catch (err) {
                    return apiResponse_1.default.ErrorResponse(response, "GEN0004");
                }
            })
        ];
    }
}
exports.default = PlantsController;
