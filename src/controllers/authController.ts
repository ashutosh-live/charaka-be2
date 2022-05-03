import { Request, Response } from 'express';
import * as moment from 'moment';
import * as jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import AuthValidation from "./validation/authValidation";
import userModel from "../models/userModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";


class AuthController {
    private authValidation: AuthValidation;

    constructor() {
        this.authValidation = new AuthValidation();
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

    public register(): any {
        return [
            this.authValidation.registration(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let userData = {
                            firstName: request.body.firstName,
                            lastName: request.body.lastName ? request.body.lastName : '',
                            email: request.body.email,
                            password: request.body.password,
                            status: parseInt(process.env.DEFAULT_USER_STATUS_ID),
                            createdBy: request.body.headerUser.id || 1,
                            createdAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        };

                        userModel.registration(userData, function (error) {
                            if (!error) {
                                return apiResponse.successResponse(response, "AUTH0001");
                            }

                            return apiResponse.unauthorizedResponse(response, "AUTH0002");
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

    public login(): any {
        return [
            this.authValidation.login(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        userModel.emailIsExist(request.body.email, true, function (error, data) {
                            if (!error) {
                                userModel.login({ email: request.body.email, password: request.body.password }, function (error, code, user) {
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
                                        return apiResponse.successResponseWithData(response, "AUTH0007", userData);
                                    } else {
                                        return apiResponse.unauthorizedResponse(response, code);
                                    }
                                });
                            } else {
                                return apiResponse.unauthorizedResponse(response, "AUTH0005");
                            }
                        });

                    }
                } catch (error) {
                    return apiResponse.ErrorResponse(response, error);
                }
            }];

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

    public changePassword(): any {
        return [
            authenticateJWT,
            this.authValidation.changePassword(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let userId: number = parseInt(request.body.headerUser.id);
                        let password: string = request.body.newPassword;

                        userModel.updatePassword({ userId, password }, function (error, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }];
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

    public editProfile(): any {
        return [
            authenticateJWT,
            this.authValidation.editProfile(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let data = {
                            userId:request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id): 0,
                            // firstName: request.body.firstName ? request.body.firstName:null,
                            // lastName: request.body.lastName ? request.body.lastName:null,
                            phone: request.body.phone ? request.body.phone:null,
                            address: request.body.address ? request.body.address:null,
                            updatedBy: request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id): null,
                            updatedAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        }

                        userModel.updateProfile(data, function (error, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }];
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

    public updateUserStatus(): any{
        return [
            authenticateJWT,
            this.authValidation.updateUserStatus(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let data = {
                            userId: request.body.userId ? parseInt(request.body.userId): null,
                            statusId: request.body.statusId,
                            updatedBy: request.body.headerUser && request.body.headerUser.id ? parseInt(request.body.headerUser.id): null,
                            updatedAt: moment(new Date()). format("YYYY-MM-DD HH:mm:ss")
                        }

                        userModel.updateUserStatus(data, function (error, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }];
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

    public deleteUser(): any{
        return [
            authenticateJWT,
            this.authValidation.userIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        userModel.deleteUser(parseInt(request.params.userId), function (error, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }];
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

    public userDetail():any {
        return [
            authenticateJWT,
            this.authValidation.userIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        userModel.getUserDetail(parseInt(request.params.userId), function (error, data,code) {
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
            }];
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

    public userList():any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        userModel.getUserList(function (error, data,code) {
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
            }];
    }

}

export default AuthController