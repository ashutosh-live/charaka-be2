import { authenticateJWT } from "../middlewares/jwt";
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import projectModel from '../models/projectModel';
import { Request, Response } from 'express';
import responseCode from "../helpers/response";


class ProjectController {

    constructor() {

    }

    public getProjectSetting(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let appName = request.body.appName || null;
                        let flagName = request.body.flagName || null;

                        projectModel.getProjectSetting(appName, flagName, function (error, data, code) {
                            if (error) {
                                return apiResponse.notFoundResponse(response, code);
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


}

export default ProjectController;