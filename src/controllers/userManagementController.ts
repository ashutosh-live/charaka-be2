import { Request, Response } from 'express';
import * as moment from 'moment';
import * as jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import UserManagementValidation from "./validation/userManagementValidation";
import userModel from "../models/userModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";
import * as randomstring from 'randomstring';
import * as mailer from "../helpers/mailer";

class userManagementController {
    private userManagementValidation: UserManagementValidation;

    constructor() {
        this.userManagementValidation = new UserManagementValidation();
    }


    /**
     * @swagger
     * /users/get-roles-count:
     *   get:
     *     tags:
     *       - UserManagementController
     *     summary: Get a user roles count
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a user by ID
     *     responses:
     *       200:
     *         description: user roles count display successfully.
     * 
     */

    public getUserRoleCount():any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        
                        userModel.getUserRoleCount(function (error, data,code) {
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
     * /users/filters-list:
     *   get:
     *     tags:
     *       - UserManagementController
     *     summary: Get filters list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get filters list
     *     responses:
     *       200:
     *         description: Filters list display Successfully.
     * 
     */

    public getUserFilterList(): any {
      return [
          authenticateJWT,
          async (request: Request, response: Response) => {
              try {
                  const errors = validationResult(request);
                  if (!errors.isEmpty()) {
                      // Display sanitized values/errors messages.
                      return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                  } else {

                      userModel.getUserFilterList(function (error, data, code) {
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


}

export default userManagementController