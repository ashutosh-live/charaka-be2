import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import versionCodeModel from '../models/versionCode';

class VersionCodeController {
    constructor() {}
    /**
     * @swagger
     * /versionCode/get-version-codes:
     *   get:
     *     tags:
     *       - VersionCodeController
     *     summary: Get version code list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report list
     *     responses:
     *       200:
     *         description: Version Code list display Successfully.
     * 
     */

    public versionCodeList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "VER0001", errors.array());
                    } else {

                        versionCodeModel.getVersionCodeList(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "VER0002");
                }
            }
        ]
    };


}
export default VersionCodeController;