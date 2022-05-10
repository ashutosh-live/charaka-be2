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
const randomstring = require("randomstring");
const express_validator_1 = require("express-validator");
const plantsValidation_1 = require("./validation/plantsValidation");
const plantsModel_1 = require("../models/plantsModel");
const apiResponse_1 = require("../helpers/apiResponse");
const jwt_1 = require("../middlewares/jwt");
const S3_1 = require("../helpers/S3");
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
     *               - plantStatusId
     *             properties:
     *               plantId:
     *                 type: number
     *               plantStatusId:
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
     *           required:
     *             - page
     *             - limit
     *           properties:
     *             plantStatusId:
     *               type: number
     *             taskStatus:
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
                        plantsModel_1.default.getPlantTaskDetail(parseInt(request.params.plantId), function (error, data) {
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
    addPlantRegions() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.addPlantRegions(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let regionData = {
                            plantId: request.body.plantId,
                            regionId: request.body.regionId,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            createdBy: request.headers.userId || 0
                        };
                        plantsModel_1.default.addPlantRegions(regionData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "REGION0002", data);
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
    getPlantRegionsList() {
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
                        plantsModel_1.default.getPlantRegionsList(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "REGION0003", data);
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
    getPlantRegionsDetail() {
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
                        plantsModel_1.default.getPlantRegionsDetail(parseInt(request.params.plantRegionId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "REGION0004", data);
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
     *             - functionalityId
     *           properties:
     *             plantId:
     *               type: number
     *             functionalityId:
     *               type: number
     *             explanation:
     *               type: string
     *             bioActiveCompounds:
     *               type: string
     *             comment:
     *               type: string
     *             source:
     *               type: string
     *             sourceId:
     *               type: number
     *             sourceLink:
     *               type: string
     *             editableParts:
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
    addFunctionalities() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.addFunctionalities(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let functionalitiesData = {
                            plantId: request.body.plantId,
                            functionalityId: request.body.functionalityId,
                            explanation: request.body.explanation ? request.body.explanation : null,
                            bioActiveCompounds: request.body.bioActiveCompounds ? request.body.bioActiveCompounds : null,
                            comment: request.body.comment ? request.body.comment : null,
                            editableParts: request.body.editableParts ? request.body.editableParts : null,
                            sourceId: request.body.sourceId ? request.body.sourceId : null,
                            sourceLink: request.body.sourceLink ? request.body.sourceLink : null,
                            source: request.body.source ? request.body.source : null,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            createdBy: request.headers.userId || 0
                        };
                        plantsModel_1.default.addFunctionalities(functionalitiesData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0010", data);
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
     *             functionalityId:
     *               type: number
     *             explanation:
     *               type: string
     *             bioActiveCompounds:
     *               type: string
     *             comment:
     *               type: string
     *             source:
     *               type: string
     *             sourceId:
     *               type: number
     *             sourceLink:
     *               type: string
     *             editableParts:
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
    updatePlantFunctionalities() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updatePlantFunctionalities(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let functionalitiesData = {
                            plantFunctionalitiesId: request.params.plantFunctionalitiesId,
                            plantId: request.body.plantId ? request.body.plantId : null,
                            functionalityId: request.body.functionalityId ? request.body.functionalityId : null,
                            explanation: request.body.explanation ? request.body.explanation : null,
                            bioActiveCompounds: request.body.bioActiveCompounds ? request.body.bioActiveCompounds : null,
                            comment: request.body.comment ? request.body.comment : null,
                            editableParts: request.body.editableParts ? request.body.editableParts : null,
                            source: request.body.source ? request.body.source : null,
                            sourceId: request.body.sourceId ? request.body.sourceId : null,
                            sourceLink: request.body.sourceLink ? request.body.sourceLink : null,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            updatedBy: request.headers.userId || 0
                        };
                        plantsModel_1.default.updatePlantFunctionalities(functionalitiesData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0010", data);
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
     * /plants/get-functionalities-list/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants functionalities list by plant ID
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
     *         description: Get a plants functionalities list by plant ID
     *     responses:
     *       200:
     *         description: plants functionalities list display Successfully.
     *
     */
    getPlantFunctionalities() {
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
                        plantsModel_1.default.getPlantFunctionalities(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0013", data);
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
    getPlantFunctionalitiesDetail() {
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
                        plantsModel_1.default.getPlantFunctionalitiesDetail(parseInt(request.params.plantFunctionalitiesId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0014", data);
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
    deleteFunctionalitiesByid() {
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
                        plantsModel_1.default.deleteFunctionalitiesByid(parseInt(request.params.plantFunctionalitiesId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0015");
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
    deleteFunctionalities() {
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
                        plantsModel_1.default.deleteFunctionalities(parseInt(request.params.plantId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0015");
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
    seachPlants() {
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
                        plantsModel_1.default.seachTasks(request.query, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0013", data);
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
     *         required: true
     *       - in: formData
     *         name: images3
     *         type: file
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Plant images uploaded Successfully
     *
     */
    saveFilesPlant() {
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
                        let pantId = request.params.plantId;
                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });
                        S3_1.default.fileUploadOnLocal('uploadPlantDocs', subFolderName, request, response, ['images'], function (err) {
                            if (err) {
                                return apiResponse_1.default.ErrorResponseWithMsg(response, "GEN0000", err);
                            }
                            else {
                                S3_1.default.uploadFilesS3('plants/images', 'uploadPlantDocs/original', subFolderName, pantId, function (err, docName) {
                                    if (err) {
                                        return apiResponse_1.default.ErrorResponse(response, "PLANT0018");
                                    }
                                    else {
                                        let files = [];
                                        docName.forEach(function (name, index) {
                                            files.push({
                                                "plant_id": request.params.plantId,
                                                "file_name": request.files[index] && request.files[index].originalname ? request.files[index].originalname : '',
                                                "file_path": name,
                                                "status": 1,
                                                "default": (request.files[index].originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) ? 1 : 0,
                                                "created_by": request.headers.userId || 0,
                                                "created_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                            });
                                        });
                                        plantsModel_1.default.saveFileData(files, function (error) {
                                            if (!error) {
                                                return apiResponse_1.default.successResponseWithData(response, "PLANT0016", files);
                                            }
                                            return apiResponse_1.default.unauthorizedResponse(response, "PLANT0002");
                                        });
                                    }
                                });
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
    deleteImagePlant() {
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
                        plantsModel_1.default.deleteImagePlant(parseInt(request.params.imageId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0019");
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
    getImagePlantList() {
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
                        plantsModel_1.default.getImagePlantList(parseInt(request.params.plantId), (request.query.statusId ? request.query.statusId : 1), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0020", data);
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
    getImagePlantDetail() {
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
                        plantsModel_1.default.getImagePlantDetail(parseInt(request.params.imageId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0021", data);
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
     *           properties:
     *             plantId:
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
    updatePhysicoChemicalPlant() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updatePhysicoChemicalPlant(),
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
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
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
                        plantsModel_1.default.updatePhysicoChemicalPlant(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "GEN0006", data);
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
     * /plants/get-physico-chemical-detail/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants physico detail by plant ID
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
     *         description: Get a plants physico detail by plant ID
     *     responses:
     *       200:
     *         description: plants physico detail display Successfully.
     *
     */
    getPhysicoChemicalDetail() {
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
                        plantsModel_1.default.getPhysicoChemicalDetail(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0022", data);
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
     *           properties:
     *             plantId:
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
    updateNutrionalInformationPlant() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updateNutrionalInformationPlant(),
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
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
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
                        plantsModel_1.default.updateNutrionalInformationPlant(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "GEN0006", data);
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
     * /plants/get-nutrional-information-detail/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants nutrional information detail by plant ID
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
     *         description: Get a plants nutrional information detail by plant ID
     *     responses:
     *       200:
     *         description: plants nutrional information detail display Successfully.
     *
     */
    getNutrionalInformationDetail() {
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
                        plantsModel_1.default.getNutrionalInformationDetail(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0023", data);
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
     *           properties:
     *             plantId:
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
    updateOrganolepticPlant() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.updateOrganolepticPlant(),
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
                            plant_id: request.body.plantId ? request.body.plantId : 0,
                            updated_by: request.headers.userId,
                            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId,
                            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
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
                        plantsModel_1.default.updateOrganolepticPlant(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "GEN0006", data);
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
     * /plants/get-organoleptic-detail/{plantId}:
     *   get:
     *     tags:
     *       - PlantsController
     *     summary: Get a plants organoleptic detail by plant ID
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
     *         description: Get a plants organoleptic detail by plant ID
     *     responses:
     *       200:
     *         description: plants organoleptic detail display Successfully.
     *
     */
    getOrganolepticDetail() {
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
                        plantsModel_1.default.getOrganolepticDetail(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0024", data);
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
    addPlantProductCat() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.addPlantProductCat(),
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
                            plantId: request.body.plantId,
                            productCategoryId: request.body.productCategoryId,
                            status: 1,
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        plantsModel_1.default.addPlantProductCat(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0025", data);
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
    getPlantProductCatList() {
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
                        plantsModel_1.default.getPlantProductCatList(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0027", data);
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
    getProductCatDetail() {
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
                        plantsModel_1.default.getProductCatDetail(parseInt(request.params.plantProductCatId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0027", data);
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
    deleteProductCatByid() {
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
                        plantsModel_1.default.deleteProductCatByid(parseInt(request.params.plantProductCatId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0028");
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
    deleteProductCat() {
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
                        plantsModel_1.default.deleteProductCat(parseInt(request.params.plantId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0028");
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
    addPlantFoodCat() {
        return [
            jwt_1.authenticateJWT,
            this.plantsValidation.addPlantFoodCat(),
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
                            plantId: request.body.plantId,
                            foodCategoryId: request.body.foodCategoryId,
                            status: 1,
                            createdBy: request.headers.userId,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        plantsModel_1.default.addPlantFoodCat(plantData, function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0029", data);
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
    getPlantFoodCatList() {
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
                        plantsModel_1.default.getPlantFoodCatList(parseInt(request.params.plantId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0030", data);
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
    getFoodCatDetail() {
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
                        plantsModel_1.default.getFoodCatDetail(parseInt(request.params.plantFoodCatId), function (error, data) {
                            if (!error) {
                                return apiResponse_1.default.successResponseWithData(response, "PLANT0030", data);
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
    deleteFoodCatByid() {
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
                        plantsModel_1.default.deleteFoodCatByid(parseInt(request.params.plantFoodCatId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0031");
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
    deleteFoodCat() {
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
                        plantsModel_1.default.deleteFoodCat(parseInt(request.params.plantId), function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "PLANT0031");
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
