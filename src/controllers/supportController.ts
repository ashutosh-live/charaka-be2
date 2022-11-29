import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import SupportValidation from "./validation/supportValidation";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import s3 from "../helpers/S3";
import supportModel from '../models/supportModel';

class SupportController {
    private supportValidation: SupportValidation;

    constructor() {
        this.supportValidation = new SupportValidation();
    }
    /**
     * @swagger
     * /support/list:
     *   get:
     *     tags:
     *       - SupportController
     *     summary: Get Tickets list
     *     parameters:
     *       - name: keyword
     *         in: query
     *         type: string
     *         required: false
     *         description: search ticket by keyword name
     *       - name: page
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get ticket list by page
     *       - name: limit
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get ticket list by limit
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get tickets list Successfully.
     * 
     */

         public listTickets(): any {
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
                            const keyword: string = request.query.keyword ? request.query.keyword.toString() : null;
                            const page: number = request.query.page ? +request.query.page : null;
                            const limit: number = request.query.limit ? +request.query.limit : null;
    
                            supportModel.getTicketsList(user_id, keyword, page, limit, function (error: boolean, data: any, code: string) {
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
    * /support/status/{supportTicketId}:
    *   put:
    *     tags:
    *       - SupportController
    *     summary: Mark ticket status as resolved
    *     parameters:
    *       - in: path
    *         name: supportTicketId
    *         type: integer
    *         required: true
    *       - name: token
    *         in: header
    *         type: string
    *         required: true
    *     responses:
    *       200:
    *         description: Update ticket status as resolved successfully.
    * 
    */

        public updateStatusAsResolved(): any {
            return [
                authenticateJWT,
                this.supportValidation.supportTicketIdValidation(),
                async (request: Request, response: Response) => {
                    try {
                        const errors = validationResult(request);
                        if (!errors.isEmpty()) {
                            // Display sanitized values/errors messages.
                            return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                        } else {
                            supportModel.updateStatusAsResolved(parseInt(request.params.supportTicketId), function (error: boolean, code: string) {
                                if (!error) {
                                    return apiResponse.successResponse(response, code);
                                }
                                return apiResponse.ErrorResponse(response, code);
                            })
                        }
                    } catch (err) {
                        return apiResponse.ErrorResponse(response, "GEN0004");
                    }
                }
            ]
        }
}
export default SupportController;