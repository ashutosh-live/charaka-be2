import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import { createLog } from "../models/loggerModel";
import notificationsModel from "../models/notificationsModel";
import NotificationsValidation from './validation/notificationsValidation';

class NotificationsController {
    private notificationsValidation: NotificationsValidation;

    constructor() {
        this.notificationsValidation = new NotificationsValidation();
    }

    /**
      * @swagger
      * /notifications/list:
      *   get:
      *     tags:
      *       - NotificationsController
      *     summary: Get Notifications List
      *     parameters:
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Notifications Fetched Successfully.
      */

    public getNotificationsByUserId(): any {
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
                        notificationsModel.getNotificationsByUserId(user_id, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getNotificationsByUserId', null, "notificationsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /notifications/add:
      *   post:
      *     tags:
      *       - NotificationsController
      *     summary: Add Notification
      *     parameters:
      *       - name: body
      *         description: object
      *         in: body
      *         required: true
      *         schema:
      *           type: object
      *           required:
      *             - user_id
      *             - notification_text
      *           properties:
      *             user_id:
      *               type: integer
      *             notification_text:
      *               type: string
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Notification Added Successfully.
      */

    public addNotificationByUserId(): any {
        return [
            authenticateJWT,
            this.notificationsValidation.addNotificationValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let user_ids = request.body.user_id || [+request.headers.userId];
                        const notification_text = request.body.notification_text || "";
                        const notificationComment = request.body.notificationComment || ""
                        notificationsModel.addNotificationByUserId(user_ids, notification_text, notificationComment, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'addNotificationByUserId', null, "notificationsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /notifications/update:
      *   put:
      *     tags:
      *       - NotificationsController
      *     summary: Update Notification
      *     parameters:
      *       - name: body
      *         description: object
      *         in: body
      *         required: true
      *         schema:
      *           type: object
      *           required:
      *             - status
      *             - notification_ids
      *           properties:
      *             notification_ids:
      *               type: array
      *               items:
      *                  type: number
      *                  required: true
      *             status:
      *               type: integer
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Notifications updated successfully.
      */

    public updateNotificationById(): any {
        return [
            authenticateJWT,
            this.notificationsValidation.updateNotificationValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const notificationIds = request.body.notification_ids || [];
                        const status = request.body.status;
                        notificationsModel.updateNotificationById(user_id, notificationIds, status, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateNotificationById', null, "NotificationsModel");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
}

export default NotificationsController;