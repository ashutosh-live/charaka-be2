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
     *             - partOfThePlant
     *             - species
     *             - genus
     *             - family
     *             - edibleRating
     *             - description
     *             - edibleParts
     *             - sourceDatabase
     *             - sourceDatabaseId
     *           properties:
     *             commonName:
     *               type: string
     *             scientificName:
     *               type: string
     *             foodCategoryId:
     *               type: number
     *             partOfThePlant:
     *               type: string
     *             species:
     *               type: string
     *             genus:
     *               type: string
     *             family:
     *               type: string
     *             edibleRating:
     *               type: string
     *             description:
     *               type: string
     *             edibleParts:
     *               type: string
     *             sourceDatabase:
     *               type: string
     *             sourceDatabaseId:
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
                        let plantData = {
                            commonName: request.body.commonName,
                            scientificName: request.body.scientificName,
                            partOfThePlant: request.body.partOfThePlant,
                            foodCategoryId: request.body.foodCategoryId,
                            species: request.body.species,
                            genus: request.body.genus,
                            family: request.body.family,
                            edibleRating: request.body.edibleRating,
                            description: request.body.description,
                            edibleParts: request.body.edibleParts,
                            sourceDatabase: request.body.sourceDatabase,
                            sourceDatabaseId: request.body.sourceDatabaseId,
                            status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        plantsModel_1.default.addPlants(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0001", data);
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
     *             - scientificName
     *             - partOfThePlant
     *             - species
     *             - genus
     *             - family
     *             - edibleRating
     *             - description
     *             - edibleParts
     *             - sourceDatabase
     *             - sourceDatabaseId
     *           properties:
     *             commonName:
     *               type: string
     *             scientificName:
     *               type: string
     *             partOfThePlant:
     *               type: string
     *             species:
     *               type: string
     *             genus:
     *               type: string
     *             family:
     *               type: string
     *             edibleRating:
     *               type: string
     *             description:
     *               type: string
     *             edibleParts:
     *               type: string
     *             sourceDatabase:
     *               type: string
     *             sourceDatabaseId:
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
    updatePlant() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updatePlants(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    // Extract the validation errors from a request.
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let plantData = {
                            plantId: parseInt(request.params.plantId),
                            commonName: request.body.commonName ? request.body.commonName : null,
                            scientificName: request.body.scientificName ? request.body.scientificName : null,
                            partOfThePlant: request.body.partOfThePlant ? request.body.partOfThePlant : null,
                            species: request.body.species ? request.body.species : null,
                            genus: request.body.genus ? request.body.genus : null,
                            family: request.body.family ? request.body.family : null,
                            edibleRating: request.body.edibleRating ? request.body.edibleRating : null,
                            description: request.body.description ? request.body.description : null,
                            edibleParts: request.body.edibleParts ? request.body.edibleParts : null,
                            sourceDatabase: request.body.sourceDatabase ? request.body.sourceDatabase : null,
                            sourceDatabaseId: request.body.sourceDatabaseId ? request.body.sourceDatabaseId : null,
                            status: request.body.status ? parseInt(request.body.status) : null,
                            updatedBy: request.headers.userId,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        plantsModel_1.default.updatePlants(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0003", data);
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
    plantDetail() {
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
                        plantsModel_1.default.getPlantDetail(parseInt(request.params.plantId), function (error, data, code) {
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
    plantList() {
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
                        plantsModel_1.default.getPlantList(function (error, data, code) {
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
     *             required:
     *               - plantId
     *             properties:
     *               plantId:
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
     *         description: Plant save Successfully
     *
     */
    updatePlantTask() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updatePlantTask(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        plantsModel_1.default.updatePlantTask(request, function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0006");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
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
     * /plants/get-task-list:
     *   post:
     *     tags:
     *       - PlantsController
     *     description:
     *       Get plants Task List Api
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
     *             - status
     *             - lastUpdatedBy
     *             - assignedFrom
     *             - assignedTo
     *             - dueDateFrom
     *             - dueDateTo
     *             - source
     *             - page
     *             - limit
     *           properties:
     *             status:
     *               type: number
     *             lastUpdatedBy:
     *               type: number
     *             assignedFrom:
     *               type: number
     *             assignedTo:
     *               type: number
     *             dueDateFrom:
     *               type: string
     *             dueDateTo:
     *               type: string
     *             source:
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
    getPlantTaskList() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.getPlantTaskList(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        plantsModel_1.default.getPlantTaskList(request, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0006", data);
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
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
     * /plants/get-task-detail/{plantTaskId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants task detail by plant task ID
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
     *         description: Get a plants task detail by plant task ID
     *     responses:
     *       200:
     *         description: Plant task detail Successfully.
     *
     */
    getPlantTaskDetail() {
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
                        plantsModel_1.default.getPlantTaskDetail(parseInt(request.params.plantTaskId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0006", data);
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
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
    deletePlantTaskByid() {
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
                        plantsModel_1.default.deletePlantTaskByid(parseInt(request.params.plantTaskId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0009");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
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
    deletePlantTask() {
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
                        plantsModel_1.default.deletePlantTask(parseInt(request.params.plantId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0009");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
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
