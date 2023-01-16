import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import AdditivesValidation from "./validation/additivesValidation";
import additivesModel from "../models/additivesModel";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import s3 from "../helpers/S3";
import plantsModel from "../models/plantsModel";

import bulkUpload from "../helpers/bulkUpload";
import * as xlsx from 'xlsx';
import * as rimraf from 'rimraf';
import { conforms } from 'lodash';
import responseCode from "../helpers/response";
import {createLog} from "../models/loggerModel";
import projectModel from 'src/models/projectModel';


class AdditiveReplacementController {

    constructor() {
    }


    public deleteAdditiveReplacement(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        let additiveReplacementId = request.params.additiveReplacementId;
                        
                        additivesModel.deleteAdditiveReplacement(additiveReplacementId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteAdditiveReplacement', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    public createAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const additiveId = +request.params.additiveId;
                        const userId = +request.headers.userId;
                        let data = request.body
                        additivesModel.createAdditiveReplacementGroup(additiveId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    public updateAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additiveId = +request.params.additiveId;
                        let groupId = +request.params.groupId;
                        let userId = +request.headers.userId;
                        let data = request.body;

                        additivesModel.updateAdditiveReplacementGroup(groupId, userId, additiveId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementGroup', null, "additivesController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }



}

export default AdditiveReplacementController;