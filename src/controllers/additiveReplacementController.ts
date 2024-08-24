import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import AdditivesValidation from "./validation/additivesValidation";
import additiveReplacement from "../models/additiveReplacement";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import s3 from "../helpers/S3";
import { createLog } from "../models/loggerModel";


class AdditiveReplacementController {

    constructor() {
    }

    /**
    * @swagger
    * /additiveReplacements/create-replacement-group/{additiveId}:
    *   post:
    *     tags:
    *       - AdditivesReplacementController
    *     description:
    *       Additive Create additive replacement group
    *     produces:
    *       - application/json
    *     parameters:
    *       - in: path
    *         name: additiveId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Additive id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - groupData
    *             - groupName
    *             - additiveId
    *             - functionalityId
    *           properties:
    *             groupData:
    *               type: object
    *             groupName:
    *               type: string
    *             additiveId:
    *               type: integer
    *             functionalityId:
    *               type: integer
    *       - name: token
    *         in: header
    *         type: string
    *         required: true
    *     responses:
    *       200:
    *         description: Additives replacement group created successfully
    * 
    */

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
                        additiveReplacement.createAdditiveReplacementGroup(additiveId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createAdditiveReplacementGroup', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
   * @swagger
   * /additiveReplacements/update-replacement-group/{additiveId}/{groupId}:
   *   post:
   *     tags:
   *       - AdditivesReplacementController
   *     description:
   *       Additive Delete additive replacement group
   *     produces:
   *       - application/json
   *     parameters:
   *       - in: path
   *         name: additiveId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Additive id
   *       - in: path
   *         name: groupId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Additive replacement group id
   *       - in: body
   *         name: body
   *         schema:
   *           type: object
   *           required:
   *             - groupData
   *             - groupName
   *             - additiveId
   *             - functionalityId
   *           properties:
   *             groupData:
   *               type: object
   *             groupName:
   *               type: string
   *             additiveId:
   *               type: integer
   *             functionalityId:
   *               type: integer
   *       - name: token
   *         in: header
   *         type: string
   *         required: true
   *     responses:
   *       200:
   *         description: Additives replacement group updated successfully
   * 
   */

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

                        additiveReplacement.updateAdditiveReplacementGroup(groupId, userId, additiveId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementGroup', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
   * @swagger
   * /additiveReplacements/delete-replacement-group/{additiveId}/{groupId}:
   *   delete:
   *     tags:
   *       - AdditivesReplacementController
   *     description:
   *       Additive delete additive replacement group
   *     produces:
   *       - application/json
   *     parameters:
   *       - in: path
   *         name: additiveId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Additive id
   *       - in: path
   *         name: groupId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Additive replacement group id
   *       - name: token
   *         in: header
   *         type: string
   *         required: true
   *     responses:
   *       200:
   *         description: Additives replacement group deleted successfully
   * 
   */

    public deleteAdditiveReplacementGroup(): any {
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

                        additiveReplacement.deleteAdditiveReplacementGroup(groupId, additiveId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteAdditiveReplacementGroup', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
* @swagger
* /additiveReplacements/get-additive-replacement-groups/{additiveId}:
*   get:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Additive Get additive replacement group
*     produces:
*       - application/json
*     parameters:
*       - in: path
*         name: additiveId
*         schema:
*           type: integer
*         required: true
*         description: Additive id
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Additives group fetched successfully
* 
*/


    public getAdditiveReplacementGroups(): any {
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

                        additiveReplacement.getAdditiveReplacementGroupDetails(additiveId, request, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacementGroups', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
* @swagger
* /additiveReplacements/replacement-group-log-tags:
*   get:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Additive Get replacement group log tags
*     produces:
*       - application/json
*     parameters:
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Replacement group tags fetched successfully
* 
*/

    public getReplacementGroupLogTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        additiveReplacement.getReplacementGroupLogTags(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getReplacementGroupLogTags', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
       * @swagger
       * /additiveReplacements/create-replacement-group-logs/:additiveId/:additiveReplacementGroupId:
       *   post:
       *     tags:
       *       - AdditivesReplacementController
       *     description:
       *       Additive Create replacement group logs
       *     produces:
       *       - application/json
       *     parameters:
       *       - in: path
       *         name: additiveId
       *         schema:
       *           type: integer
       *         required: true
       *         description: Additive id
       *       - in: path
       *         name: additiveReplacementGroupId
       *         schema:
       *           type: integer
       *         required: true
       *         description: Additive replacement group id
       *       - in: formData
       *         name: comment
       *         type: string
       *         required: true
       *         description: comment
       *       - in: formData
       *         name: file1
       *         required: false
       *         description: file1
       *       - in: formData
       *         name: file2
       *         type: file
       *         required: false
       *         description: file2
       *       - in: formData
       *         name: tags
       *         type: array
       *         items:
       *           type: string
       *         example: ["str1", "str2"]
       *         required: false
       *         description: tags
       *       - name: token
       *         in: header
       *         type: string
       *         required: true
       *     responses:
       *       200:
       *         description: Additives group log created successfully
       * 
       */

    public addLogForGroupReplacement(): any {
        return [
            authenticateJWT,
            //this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id: number = +request.headers.userId || 0;

                        let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                        // Limit number of files
                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                        if (+request.files.length > maxFileLimit) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } else {

                            let ReplacementGroupDataForLogs = {
                                additiveId: parseInt(request.params.additiveId),
                                additiveReplacementGroupId: parseInt(request.params.additiveReplacementGroupId),
                                comment: request.body.comment,
                                status: 1
                            }
                            additiveReplacement.AddAdditiveReplacementGroupLog(ReplacementGroupDataForLogs, user_id, function (error: boolean, replacementGroupLogData: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {

                                    if (+request.files.length > 0) {
                                        let subFolderName = randomstring.generate({
                                            length: 6,
                                            charset: 'alphabetic'
                                        });
                                        s3.uploadFileToLocalAndSaveToS3('uploadAdditiveReplacementGroupLogDocs', 'additiveReplacementGroupLog/files', subFolderName, request, response, ['files'], replacementGroupLogData.id, async function (err: any, docName: any) {
                                            if (err) {
                                                return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                            } else {
                                                let files = [];
                                                docName.forEach(function (name, index) {
                                                    files.push({
                                                        "additive_replacement_group_log_id": replacementGroupLogData.id,
                                                        "file": name,
                                                        "status": 1
                                                    });
                                                });

                                                additiveReplacement.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, files, tags, function (error: boolean, data: any, code: string) {
                                                    if (error) {
                                                        return apiResponse.ErrorResponse(response, code);
                                                    } else {
                                                        return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                                    }
                                                });
                                            }
                                        });
                                    } else {
                                        additiveReplacement.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, [], tags, function (error: boolean, data: any, code: string) {
                                            if (error) {
                                                return apiResponse.ErrorResponse(response, code);
                                            } else {
                                                return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                            }
                                        });
                                    }
                                }
                            })
                        }
                    }
                } catch (err) {
                    createLog(err, 'addLogForGroupReplacement', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
 * @swagger
 * /additiveReplacements/update-replacement-group-logs/{additiveId}/{additiveReplacementGroupId}/{additiveReplacementLogId}:
 *   post:
 *     tags:
 *       - AdditivesReplacementController
 *     description:
 *       Additive Update replacement group logs
 *     produces:
 *       - application/json
 *     parameters:
 *       - in: path
 *         name: additiveId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Additive id
 *       - in: path
 *         name: additiveReplacementGroupId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Additive replacement group id
 *       - in: path
 *         name: additiveReplacementLogId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Additive replacement log id
 *       - in: formData
 *         name: comment
 *         type: string
 *         required: true
 *         description: comment
 *       - in: formData
 *         name: file1
 *         type: file
 *         required: false
 *         description: file1
 *       - in: formData
 *         name: file2
 *         type: file
 *         required: false
 *         description: file2
 *       - in: formData
 *         name: tags
 *         type: array
 *         items:
 *           type: string
 *         example: ["str1", "str2"]
 *         required: false
 *         description: tags
 *       - name: token
 *         in: header
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Additives replacement group log updated successfully
 * 
 */

    public updateAdditiveReplacementGroupLog(): any {
        return [
            authenticateJWT,
            // this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id: number = +request.headers.userId;

                        let ReplacementDataForLogs = {
                            additiveId: parseInt(request.params.additiveId),
                            additiveReplacementGroupId: parseInt(request.params.additiveReplacementGroupId),
                            id: parseInt(request.params.additiveReplacementLogId),
                            comment: request.body.comment,
                        }
                        let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                        let fileIds: number[] = request.body && request.body.fileIds ? request.body.fileIds.split(",") : [];
                        // Limit number of files

                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                        if (+request.files.length > maxFileLimit) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } else {
                            additiveReplacement.updateAdditiveReplacementGroupLog(ReplacementDataForLogs, user_id, function (error: boolean, replacementLogDataObj: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    if (+request.files.length > 0) {
                                        let subFolderName = randomstring.generate({
                                            length: 6,
                                            charset: 'alphabetic'
                                        });
                                        s3.uploadFileToLocalAndSaveToS3('uploadAdditiveReplacementGroupLogDocs', 'additiveReplacementGroupLog/files', subFolderName, request, response, ['files'], ReplacementDataForLogs.id, async function (err: any, docName: any) {
                                            if (err) {
                                                return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                            } else {
                                                let files = [];
                                                docName.forEach(function (name, index) {
                                                    files.push({
                                                        "additive_replacement_group_log_id": ReplacementDataForLogs.id,
                                                        "file": name,
                                                        "status": 1
                                                    });
                                                });
                                                additiveReplacement.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, files, tags, fileIds, function (error: boolean, data: any, code: string) {
                                                    if (error) {
                                                        return apiResponse.ErrorResponse(response, code);
                                                    } else {
                                                        return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                    }
                                                });
                                            }
                                        });
                                    } else {
                                        additiveReplacement.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, [], tags, fileIds, function (error: boolean, data: any, code: string) {
                                            if (error) {
                                                return apiResponse.ErrorResponse(response, code);
                                            } else {
                                                return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                            }
                                        });
                                    }
                                }
                            })
                        }
                    }
                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementGroupLog', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
 * @swagger
 * /additiveReplacements/additive-replacement-group-log-details/{additiveId}/{additiveReplacementGroupId}:
 *   get:
 *     tags:
 *       - AdditivesReplacementController
 *     description:
 *       Additive Get replacement group log detail
 *     produces:
 *       - application/json
 *     parameters:
 *       - in: path
 *         name: additiveId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Additive id
 *       - in: path
 *         name: additiveReplacementGroupId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Additive replacement group id
 *       - name: token
 *         in: header
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Replacement group log detail fetched successfully
 * 
 */

    public getAdditiveReplacementGroupLogDetail(): any {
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
                        let additiveId = +request.params.additiveId;
                        let additiveReplacementGroupId = +request.params.additiveReplacementGroupId;

                        additiveReplacement.getAdditiveReplacementGroupLogDetail(additiveId, additiveReplacementGroupId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })

                    }

                } catch (err) {
                    createLog(err, 'getAdditiveReplacementGroupLogDetail', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
  * @swagger
  * /additiveReplacements/update-replacement-group-log-status/{additiveId}/{additiveReplacementGroupId}:
  *   put:
  *     tags:
  *       - AdditivesReplacementController
  *     description:
  *       Additive Update replacement group log status
  *     produces:
  *       - application/json
  *     parameters:
  *       - in: path
  *         name: additiveId
  *         schema:
  *           type: integer
  *         required: true
  *         description: Additive id
  *       - in: path
  *         name: additiveReplacementGroupId
  *         schema:
  *           type: integer
  *         required: true
  *         description: Additive replacement group id
  *       - in: body
  *         name: body
  *         schema:
  *           type: object
  *           required:
  *             - isApproved
  *           properties:
  *             isApproved:
  *               type: string
  *       - name: token
  *         in: header
  *         type: string
  *         required: true
  *     responses:
  *       200:
  *         description: Replacement group status updated successfully
  * 
  */

    public approveAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = +request.headers.userId;
                        let additveId = +request.params.additiveId;
                        let additiveReplacementGroupId = +request.params.additiveReplacementGroupId;
                        let approvedStatus = request.body.isApproved;

                        additiveReplacement.approveAdditiveReplacementGroup(additveId, additiveReplacementGroupId, userId, approvedStatus, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'approveAdditiveReplacementGroup', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /additiveReplacements/update-replacement-tags/{additiveId}/{additiveReplacementId}:
*   put:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Additive Update replacement group log status
*     produces:
*       - application/json
*     parameters:
*       - in: path
*         name: additiveId
*         schema:
*           type: integer
*         required: true
*         description: Additive id
*       - in: path
*         name: additiveReplacementGroupId
*         schema:
*           type: integer
*         required: true
*         description: Additive replacement group id
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*             - isApproved
*           properties:
*             isApproved:
*               type: string
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Replacement group status updated successfully
* 
*/

    public updateAdditiveReplacementTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = +request.headers.userId;
                        let additveId = +request.params.additiveId;
                        let additiveReplacementId = +request.params.additiveReplacementId;

                        let dataSet = {
                            productCategory: request.body.productCategory || [],
                            foodCategory: request.body.foodCategory || [],
                            replacementType: request.body.replacementType ? request.body.replacementType : null,
                            replacementStatus: request.body.status ? request.body.status : null,
                            comment: request.body.comment ? request.body.comment : ''
                        };

                        additiveReplacement.updateAdditiveReplacementTags(additveId, additiveReplacementId, userId, dataSet, function (error: boolean, code: string) {

                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateAdditiveReplacementTags', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
* @swagger
* /additiveReplacements/get-additive-replacement-tags/{additiveId}/{additiveReplacementId}:
*   get:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Fetch plant replacement tags.
*     produces:
*       - application/json
*     parameters:
*       - in: path
*         name: additiveId
*         schema:
*           type: integer
*         required: true
*         description: Additive id
*       - in: path
*         name: additiveReplacementGroupId
*         schema:
*           type: integer
*         required: true
*         description: Additive replacement group id
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Replacement tag fetched successfully
* 
*/

    public getAdditivePlantReplacementTags(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let additveId = +request.params.additiveId;
                        let additiveReplacementId = +request.params.additiveReplacementId;

                        additiveReplacement.getAdditivePlantReplacementTags(additveId, additiveReplacementId, function (error: boolean, code: string, data: any) {
                            console.log(error,);
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getAdditivePlantReplacementTags', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /additiveReplacements/replacement-group-properties/{replacementGroupId}/{functionalityId}:
*   post:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Fetch replacement group properties.
*     produces:
*       - application/json
*     parameters:
*       - in: path
*         name: functionalityId
*         schema:
*           type: integer
*         required: true
*         description: Functionality id
*       - in: path
*         name: replacementGroupId
*         schema:
*           type: integer
*         required: true
*         description: Additive replacement group id
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*             - functionalityName
*           properties:
*             functionalityName:
*               type: string
*       - name: token
*         in: header
*         type: string
*         required: true
*     responses:
*       200:
*         description: Replacement group properties fetched successfully.
* 
*/
    public getReplacementGroupProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let replacementGroupId = +request.params.replacementGroupId;
                        let functionalityId = +request.params.functionalityId;
                        let functionalityName = request.body.functionalityName || '';
                        additiveReplacement.getReplacementGroupProperties(replacementGroupId, functionalityId, functionalityName, function (error, data, code) {
                            if (error) {
                                return apiResponse.notFoundResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getReplacementGroupProperties', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /additiveReplacements/update-replacement-group-properties/{replacementGroupId}/{functionalityId}:
*   put:
*     tags:
*       - AdditivesReplacementController
*     description:
*       Update properties
*     produces:
*       - application/json
*     parameters:
*       - name: body
*         description: object
*         in: body
*         required: false
*         schema:
*           type: object
*           required:
*             - replacementGroupId
*             - propertyName
*             - propertyValue
*           properties:
*             replacementGroupId:
*               type: number
*             propertyName:
*               type: string
*             propertyValue:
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

    public updateReplacementGroupProperties(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let replacementGroupId = +request.params.replacementGroupId;
                        let userId = +request.headers.userId;
                        let functionalityId = +request.params.functionalityId;

                        additiveReplacement.updateReplacementGroupProperties(request, replacementGroupId, userId, functionalityId, function (error: boolean, code: any) {

                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }

                            return apiResponse.unauthorizedResponse(response, code);
                        })
                    }
                } catch (error) {
                    createLog(error, 'updateAdditiveProperties', null, "additiveReplacementController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

       /**
     * @swagger
     * /additiveReplacements/get-other-additives/{additiveReplacementId}:
     *   get:
     *     tags:
     *       - AdditivesReplacementController
     *     summary: Get other additive replacement
     *     parameters:
     *       - in: path
     *         name: additiveReplacementId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Other Replacement Displayed Successfully.
     */


       public getOtherReplacements(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let replacementId = +request.params.additiveReplacementId;

                        additiveReplacement.getOtherReplacements(replacementId, request, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'getOtherReplacements', null, "additiveReplacementController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    };

         /**
     * @swagger
     * /additives/get-replacements-comment-history/{additiveReplacementId}:
     *   get:
     *     tags:
     *       - AdditivesReplacementController
     *     summary: Get a additives replacement comment history list by additive replacement id
     *     parameters:
     *       - in: path
     *         name: additiveReplacementId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a additives replacement comment history.
     *     responses:
     *       200:
     *         description: Additives replacement comment history list display Successfully
     *
     */

         public getAdditiveReplacementCommentHistory(): any {
            return [
                authenticateJWT,
                async (request: Request, response: Response) => {
                    try {
                        const errors = validationResult(request);
                        if (!errors.isEmpty()) {
                            // Display sanitized values/errors messages.
                            return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                        } else {
    
                            additiveReplacement.getAdditiveReplacementCommentHistory(parseInt(request.params.additiveReplacementId), function (error: boolean, code: string, data: any) {
                                if (!error) {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
    
                                return apiResponse.ErrorResponse(response, "GEN0007");
                            })
                        }
                    } catch (err) {
                        createLog(err, 'getAdditiveReplacementCommentHistory', null, "additiveReplacementController");
                        return apiResponse.ErrorResponse(response, "GEN0004");
                    }
                }
            ]
        };

}

export default AdditiveReplacementController;