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
const jwt = require("jsonwebtoken");
const express_validator_1 = require("express-validator");
const authValidation_1 = require("./validation/authValidation");
const userModel_1 = require("../models/userModel");
const apiResponse_1 = require("../helpers/apiResponse");
const jwt_1 = require("../middlewares/jwt");
class AuthController {
    constructor() {
        this.authValidation = new authValidation_1.default();
    }
    /**
     * @swagger
     * /auth/register:
     *   post:
     *     tags:
     *       - AuthController
     *     description:
     *       User registration Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Registration object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - firstName
     *             - lastName
     *             - email
     *             - password
     *           properties:
     *             firstName:
     *               type: string
     *             lastName:
     *               type: string
     *             email:
     *               type: string
     *             password:
     *               type: string
     *     responses:
     *       200:
     *         description: User Created Successfully
     *
     */
    register() {
        return [
            this.authValidation.registration(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    // Extract the validation errors from a request.
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let userData = {
                            firstName: request.body.firstName,
                            lastName: request.body.lastName ? request.body.lastName : '',
                            email: request.body.email,
                            password: request.body.password,
                            status: parseInt(process.env.DEFAULT_USER_STATUS_ID),
                            createdBy: request.body.headerUser.id || 1,
                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        userModel_1.default.registration(userData, function (error) {
                            if (!error) {
                                return apiResponse_1.default.successResponse(response, "AUTH0001");
                            }
                            return apiResponse_1.default.unauthorizedResponse(response, "AUTH0002");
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
     * /auth/login:
     *   post:
     *     tags:
     *       - AuthController
     *     description: Login Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Login object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - email
     *             - password
     *           properties:
     *             email:
     *               type: string
     *             password:
     *               type: string
     *     responses:
     *       200:
     *         description: Login Successfully
     *
     */
    login() {
        return [
            this.authValidation.login(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        userModel_1.default.emailIsExist(request.body.email, true, function (error, data) {
                            if (!error) {
                                userModel_1.default.login({ email: request.body.email, password: request.body.password }, function (error, code, user) {
                                    if (!error && user) {
                                        let userData = user;
                                        //Prepare JWT token for authentication
                                        const jwtPayload = userData;
                                        // const jwtData = {
                                        // 	expiresIn: process.env.JWT_TIMEOUT_DURATION,
                                        // };
                                        const secret = process.env.JWT_SECRET;
                                        //Generated JWT token with Payload and secret.
                                        userData.token = jwt.sign(jwtPayload, secret);
                                        return apiResponse_1.default.successResponseWithData(response, "AUTH0007", userData);
                                    }
                                    else {
                                        return apiResponse_1.default.unauthorizedResponse(response, code);
                                    }
                                });
                            }
                            else {
                                return apiResponse_1.default.unauthorizedResponse(response, "AUTH0005");
                            }
                        });
                    }
                }
                catch (error) {
                    return apiResponse_1.default.ErrorResponse(response, error);
                }
            })
        ];
    }
    /**
     * @swagger
     * /auth/change-password:
     *   put:
     *     tags:
     *       - AuthController
     *     description: Change password Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Request object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - currentPassword
     *             - newPassword
     *             - confirmPassword
     *           properties:
     *             currentPassword:
     *               type: string
     *             newPassword:
     *               type: string
     *             confirmPassword:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Password Updated Successfully.
     *
     */
    changePassword() {
        return [
            jwt_1.authenticateJWT,
            this.authValidation.changePassword(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let userId = parseInt(request.body.headerUser.id);
                        let password = request.body.newPassword;
                        userModel_1.default.updatePassword({ userId, password }, function (error, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponse(response, code);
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
     * /auth/edit-profile:
     *   put:
     *     tags:
     *       - AuthController
     *     description: Update user profile detail
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Request object
     *         in: body
     *         required: false
     *         schema:
     *           type: object
     *           required:
     *             - phone
     *             - address
     *           properties:
     *             phone:
     *               type: number
     *             address:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: Profile Updated Successfully.
     *
     */
    editProfile() {
        return [
            jwt_1.authenticateJWT,
            this.authValidation.editProfile(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let data = {
                            userId: request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id) : 0,
                            // firstName: request.body.firstName ? request.body.firstName:null,
                            // lastName: request.body.lastName ? request.body.lastName:null,
                            phone: request.body.phone ? request.body.phone : null,
                            address: request.body.address ? request.body.address : null,
                            updatedBy: request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id) : null,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        userModel_1.default.updateProfile(data, function (error, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponse(response, code);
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
     * /auth/update-user-status:
     *   put:
     *     tags:
     *       - AuthController
     *     description: Update user status
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: Request object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - userId
     *             - statusId
     *           properties:
     *             userId:
     *               type: number
     *             statusId:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description: User Status Updated Successfully.
     *
     */
    updateUserStatus() {
        return [
            jwt_1.authenticateJWT,
            this.authValidation.updateUserStatus(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        let data = {
                            userId: request.body.userId ? parseInt(request.body.userId) : null,
                            statusId: request.body.statusId,
                            updatedBy: request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id) : null,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        };
                        userModel_1.default.updateUserStatus(data, function (error, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponse(response, code);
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
     * /auth/delete-user/{userId}:
     *   delete:
     *     tags:
     *       - AuthController
     *     summary: Delete a user by ID
     *     parameters:
     *       - in: path
     *         name: userId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: user ID of the user to delete
     *     responses:
     *       200:
     *         description: User deleted Successfully.
     *
     */
    deleteUser() {
        return [
            jwt_1.authenticateJWT,
            this.authValidation.userIdValidation(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        userModel_1.default.deleteUser(parseInt(request.params.userId), function (error, code) {
                            if (error) {
                                return apiResponse_1.default.ErrorResponse(response, code);
                            }
                            else {
                                return apiResponse_1.default.successResponse(response, code);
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
     * /auth/user-details/{userId}:
     *   get:
     *     tags:
     *       - AuthController
     *     summary: Get a user by ID
     *     parameters:
     *       - in: path
     *         name: userId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a user by ID
     *     responses:
     *       200:
     *         description: Get User detail Successfully.
     *
     */
    userDetail() {
        return [
            jwt_1.authenticateJWT,
            this.authValidation.userIdValidation(),
            (request, response) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const errors = (0, express_validator_1.validationResult)(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse_1.default.validationErrorWithData(response, "GEN0003", errors.array());
                    }
                    else {
                        userModel_1.default.getUserDetail(parseInt(request.params.userId), function (error, data, code) {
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
     * /auth/user-list:
     *   get:
     *     tags:
     *       - AuthController
     *     summary: Get a user list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a user list
     *     responses:
     *       200:
     *         description: Get User List Successfully.
     *
     */
    userList() {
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
                        userModel_1.default.getUserList(function (error, data, code) {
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
}
exports.default = AuthController;
