import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";

import { createLog } from "../models/loggerModel"
// import projectModel from "./projectModel";
// import additiveReplacementModel from "../models/additiveReplacement";
import * as moment from 'moment';
import productModel from "../models/productModel";




class productReplacement {

  private product;
  private additivesPlantReplacements;
  private productAdditiveReplacements;
  private productReplacementLogs;
  private productReplacementLogsFiles;
  private productReplacementLogsTags;
  private plantsFunctionalities;
  private functionalities;
  private plantsExtraction;
  private plants;
  private plantsImages;
  private plantsParts;
  private forms;
  private plantsNutrional;
  private plantsPhysico;
  private plantsOrganoleptic

  constructor() {
    this.product = productModel.product;
    this.additivesPlantReplacements = productModel.additivesPlantReplacements;
    this.productAdditiveReplacements = productModel.productAdditiveReplacements;
    this.productReplacementLogs = productModel.productReplacementLogs;
    this.productReplacementLogsFiles = productModel.productReplacementLogsFiles;
    this.productReplacementLogsTags = productModel.productReplacementLogsTags;
    this.plantsFunctionalities = productModel.plantsFunctionalities;
    this.functionalities = productModel.functionalities;
    this.plantsExtraction = productModel.plantsExtraction;
    this.plants = productModel.plants;
    this.plantsImages = productModel.plantsImages;
    this.plantsParts = productModel.plantsParts;
    this.forms = productModel.forms;
    this.plantsNutrional = productModel.plantsNutrional;
    this.plantsPhysico = productModel.plantsPhysico;
    this.plantsOrganoleptic = productModel.plantsOrganoleptic

  }
  public async AddProductReplacementToList(
    user_id: number,
    productId: number,
    additivePlantReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let productAdditiveReplacementData: any, data: any;
      const findAdditivePlantReplacement =
        await this.additivesPlantReplacements.findOne({
          where: { id: additivePlantReplacementId },
        });
      const findDuplicateResult =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                additives_plant_replacement_id: additivePlantReplacementId,
                status: 1,
              },
            ],
          },
        });
      if (!findAdditivePlantReplacement) {
        error = !findAdditivePlantReplacement;
      } else if (findDuplicateResult) {
        await this.productAdditiveReplacements.update(
          { 
            status: 1,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            updated_by: user_id,
          },
          {
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  additives_plant_replacement_id: additivePlantReplacementId,
                  status: 0,
                },
              ],
            },
          }
        );
        productAdditiveReplacementData =
          await this.productAdditiveReplacements.findOne({
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  additives_plant_replacement_id: additivePlantReplacementId,
                  status: 1,
                },
              ],
            },
          });
      } else {
        productAdditiveReplacementData =
          await this.productAdditiveReplacements.create({
            user_product_id: productId,
            additives_plant_replacement_id: additivePlantReplacementId,
            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            created_by: user_id,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            updated_by: user_id,
          });
      }
      if (productAdditiveReplacementData) {
        data = {
          id: productAdditiveReplacementData.id,
          user_product_id: productAdditiveReplacementData.user_product_id,
          additives_plant_replacement_id:
            productAdditiveReplacementData.additives_plant_replacement_id,
          status: productAdditiveReplacementData.status,
        };
      }
      return callback(
        error,
        data,
        !findAdditivePlantReplacement
          ? "PRODUCT0005"
          :!findAdditivePlantReplacement
            ? "PRODUCT0004"
            : findDuplicateResult
              ? "PRODUCT0006"
              : "PRODUCT0033"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementToList', {
        "userId": user_id, "productId": productId, "additivePlantReplacementId": additivePlantReplacementId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async deleteProductReplacement(
    user_id: number,
    productId: number,
    productReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProductAdditiveReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: productReplacementId,
                user_product_id: productId,
                status: 1,
              },
            ],
          },
        });
       if (!findProductAdditiveReplacement) {
        error = !findProductAdditiveReplacement;
        return callback(error, null, "PRODUCT0037");
      } else {
        const deleteWhereObj = {
          user_product_id: productId,
          id: productReplacementId,
          status: 1,
        };
        await this.productAdditiveReplacements.update(
          {
            status: 0,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            updated_by: user_id,
           },
          {
            where: deleteWhereObj,
          }
        );
        return callback(false, null, "PRODUCT0034");
      }
    } catch (error) {
      createLog(error, 'deleteProductReplacement', { "userId": user_id, "productId": productId, "productReplacementId": productReplacementId }, "productsModel");

      return callback(true, null, "GEN0004");
    }
  }
  public async AddProductReplacementLog(replacementLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let productReplacementLogObj: any = {};
      const findProductAdditivesReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.productAdditiveReplacementId,
                user_product_id: replacementLogData.productId,
                status: 1,
              },
            ],
          },
        });
      const findProductReplacementLog =
        await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: replacementLogData.productId,
                user_product_additive_replacement_id:
                  replacementLogData.productAdditiveReplacementId,
                status: replacementLogData.status,
              },
            ],
          },
        });
      if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else if (findProductReplacementLog) {
        error = true;
      } else {
        productReplacementLogObj = await this.productReplacementLogs.create({
          user_product_id: replacementLogData.productId,
          user_product_additive_replacement_id:
          replacementLogData.productAdditiveReplacementId,
          comment: replacementLogData.comment,
          status: replacementLogData.status,
          created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          created_by: userId,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          updated_by: userId,
        });
      }
      return callback(
        error,
        productReplacementLogObj,
        !findProductAdditivesReplacement
          ? "PRODUCT0037"
          : findProductReplacementLog
            ? "PRODUCT0006"
            : "PRODUCT0036"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementLog', { "replacementLogData": replacementLogData }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveDataForFilesAndTags(
    replacementLogId: number,
    userId: number,
    files: Array<any>,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductReplacement(files);
        await this.saveTagsForProductReplacement(
          replacementLogId,
          userId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0) {
          await this.saveTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0036");
        }
      }
    } catch (error) {
      createLog(error, 'saveDataForFilesAndTags', {
        "replacementLogId": replacementLogId, "files": files,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async saveFilesDataForProductReplacement(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductReplacement', {
        "files": files,
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async saveTagsForProductReplacement(
    replacementLogId: number,
    userId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      const findLogTag = await this.productReplacementLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_log_id: replacementLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_log_id: replacementLogId,
        tag: tagName,
        status: 1,
        created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        created_by: userId,
        updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        updated_by: userId,
      }));
      await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveTagsForProductReplacement', {
        "replacementLogId": replacementLogId, "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getProductReplacementLogDetail(
    productId: number,
    productAdditiveReplacementId: number,
    productReplacementLogId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let getProductReplacementData: any;
      const findProductAdditivesReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: productAdditiveReplacementId,
                user_product_id: productId,
                status: 1,
              },
            ],
          },
        });
      if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else {
        getProductReplacementData = await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: productReplacementLogId,
                user_product_id: productId,
                user_product_additive_replacement_id:
                  productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
          include: [
            {
              model: this.productReplacementLogsFiles,
              as: "productReplacementLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productReplacementLogsTags,
              as: "productReplacementLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        });
        if (!getProductReplacementData) {
          error = !getProductReplacementData;
        }
      }
      return callback(
        error,
        getProductReplacementData,
        !getProductReplacementData
          ? "PRODUCT0035"
          : !findProductAdditivesReplacement
            ? "PRODUCT0037"
            : "PRODUCT0039"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementLogDetail', {
        "productId": productId,
        "productAdditiveReplacementId": productAdditiveReplacementId,
        "productReplacementLogId": productReplacementLogId,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async updateProductReplacementLog(
    replacementLogData: any,
    userId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let updateProductReplacementLogObj: any = {};
      const findProductReplacementLog =
        await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.id,
                user_product_id: replacementLogData.productId,
                user_product_additive_replacement_id:
                replacementLogData.productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
        });
      const findProductAdditivesReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.productAdditiveReplacementId,
                user_product_id: replacementLogData.productId,
                status: 1,
              },
            ],
          },
        });
      if (!findProductReplacementLog) {
        error = !findProductReplacementLog;
      } else if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else {
        let productreplacementLogDataObj: { [k: string]: any } = {};

        if (replacementLogData.comment) 
        {
          productreplacementLogDataObj.comment = replacementLogData.comment,
          productreplacementLogDataObj.updated_at = moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          productreplacementLogDataObj.updated_by = userId
        }
        updateProductReplacementLogObj =
          await this.productReplacementLogs.update(
            productreplacementLogDataObj,
            {
              where: {
                [Op.and]: [
                  {
                    id: replacementLogData.id,
                    user_product_id: replacementLogData.productId,
                    user_product_additive_replacement_id:
                    replacementLogData.productAdditiveReplacementId,
                    status: 1,
                  },
                ],
              },
            }
          );
      }
      return callback(
        error,
        updateProductReplacementLogObj,
        !findProductReplacementLog
          ? "PRODUCT0035"
          : !findProductAdditivesReplacement
            ? "PRODUCT0037"
            : "PRODUCT0040"
      );
    } catch (error) {
      createLog(error, 'updateProductReplacementLog', {
        "replacementLogData": replacementLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateDataForFilesAndTags(
    replacementLogId: number,
    userId: number,
    files: Array<any>,
    tags: string[],
    fileIds: number[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductReplacement(files);
        await this.deleteProductReplacementFilesOnUpdate(
          replacementLogId,
          userId,
          fileIds
        );
        await this.updateTagsForProductReplacement(
          replacementLogId,
          userId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            userId,
            fileIds
          );
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            userId,
            fileIds
          );
          await this.updateFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            userId,
            fileIds
          );
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0) {
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length === 0) {
          await this.updateTagsForProductReplacement(
            replacementLogId,
            userId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            userId,
            fileIds,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0040");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForFilesAndTags', {
        "replacementLogId": replacementLogId,
        "files": files,
        "tags": tags,
        "fileIds": fileIds
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async updateFilesDataForProductReplacement(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductReplacement', { "files": files, }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async deleteProductReplacementFilesOnUpdate(
    replacementLogId: number,
    userId: number,
    fileIds: number[],
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.update(
        { 
          status: 0,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          updated_by: userId,
        },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_replacement_log_id: replacementLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'deleteProductReplacementFilesOnUpdate', { "replacementLogId": replacementLogId, "fileIds": fileIds }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async updateTagsForProductReplacement(
    replacementLogId: number,
    userId: number, 
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsTags.update(
        { 
          status: 0,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          updated_by: userId,
        },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_replacement_log_id: replacementLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productReplacementLogsTags.update(
        { 
          status: 1,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          updated_by: userId,
        },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_replacement_log_id: replacementLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productReplacementLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_log_id: replacementLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_log_id: replacementLogId,
        tag: tagName,
        status: 1,
        created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        created_by: userId,
        updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        updated_by: userId,
      }));
      await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'updateTagsForProductReplacement', { "replacementLogId": replacementLogId, "tags": tags }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async getProductReplacementDetail(
    user_id: number,
    productId: number,
    additivePlantReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let productAdditivePlantReplacementDetail: any;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      const findAdditivePlantReplacement =
        await this.additivesPlantReplacements.findOne({
          where: { id: additivePlantReplacementId },
        });
      if (!findProduct) {
        error = !findProduct;
      } else if (!findAdditivePlantReplacement) {
        error = !findAdditivePlantReplacement;
      } else {
        productAdditivePlantReplacementDetail =
          await this.additivesPlantReplacements.findOne({
            where: { id: additivePlantReplacementId },
            attributes: [
              "id",
              "additive_id",
              "plant_extraction_id",
              "plant_functionality_id",
            ],
            include: [
              {
                model: this.plantsFunctionalities,
                as: "plantFunctionality",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "functionality_id",
                  "plant_sub_part",
                  "source",
                  "source_link",
                  "edible_parts",
                  ["comment", "additionalInfo"],
                  ["bio_active_compounds", "bioActiveCompounds"],
                  ["explanation", "functionalityJustification"],
                  "status",
                ],
                required: false,
                include: [
                  {
                    model: this.functionalities,
                    as: "functionality",
                    attributes: [
                      ["id", "functionality_id"],
                      ["name", "functionality_name"],
                      ["description", "functionality_desc"],
                      ["status", "functionality_status"],
                    ],
                    required: false,
                  },
                ],
              },
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "form_id",
                  "preparation",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: true,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [
                      ["id", "plant_id"],
                      ["name", "plant_name"],
                      ["scientific_name", "plant_scientific_name"],
                      ["family", "plant_family_name"],
                      ["species", "plant_species_name"],
                      ["genus", "plant_genus_name"],
                    ],
                    required: true,
                    include: [
                      {
                        model: this.plantsImages,
                        as: "plantImages",
                        attributes: [
                          "id",
                          "plant_id",
                          "file_name",
                          "file_path",
                          "default",
                          "status",
                          "created_at",
                          "updated_at",
                        ],
                        where: {
                          status: 1,
                        },
                        required: false,
                      },
                    ],
                  },
                  {
                    model: this.plantsParts,
                    as: "plantParts",
                    attributes: [["name", "plants_part_name"]],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.forms,
                    as: "plantForms",
                    attributes: ["id", "name", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.plantsNutrional,
                    as: "plantNutrionalProperties",
                    attributes: [
                      "calories",
                      "proteins",
                      "net_carbohydrates",
                      "free_sugars",
                      "sodium",
                      "total_fats",
                      "saturated_fats",
                      "mono_insaturated_fats",
                      "poly_insaturated_fats",
                      "trans_fats",
                      "cholesterol",
                      "total_fiber",
                      "soluble_fiber",
                      "insoluble_fiber",
                      "vitamins",
                      "minerals",
                    ],
                    required: false,
                  },
                  {
                    model: this.plantsPhysico,
                    as: "plantPhysicochemicalProperties",
                    attributes: [
                      "melting_freezing_point",
                      "boiling_point",
                      "pka",
                      "ph_maximum_concentration",
                      "ec",
                      "moisture",
                      "coefficent_of_expansion",
                      "porosity",
                      "density",
                      "flammability",
                      "thermal_stability",
                      "viscosity",
                      "gelification_emulsification",
                      "crystallization",
                      "adhesive_strength",
                      "cohesive_strength",
                      "leavening_power",
                      "mic_mlc_microbial",
                      "oxidation",
                      "compressive_strength",
                      "tensile_strength",
                      "shear_resistance",
                      "impact",
                      "others",
                    ],
                    required: false,
                  },
                  {
                    model: this.plantsOrganoleptic,
                    as: "plantOrganolepticSensoryProperties",
                    attributes: [
                      "form_shape_size",
                      "taste_purge_trap",
                      "juiciness",
                      "greasiness",
                      "texture",
                      "hardness",
                      "plasticity",
                      "elasticity",
                      "smell",
                      "sound",
                      "color_appearance",
                    ],
                    required: false,
                  },
                ],
              },
            ],
          });
      }

      return callback(
        error,
        productAdditivePlantReplacementDetail
          ? productAdditivePlantReplacementDetail
          : null,
        !findProduct && !findAdditivePlantReplacement
          ? "PRODUCT0005"
          : !findProduct
            ? "PRODUCT0007"
            : !findAdditivePlantReplacement
              ? "PRODUCT0004"
              : "PRODUCT0041"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementDetail', {
        "userId": user_id,
        "productId": productId,
        "additivePlantReplacementId": additivePlantReplacementId
      }, "productsModel");

      return callback(true, null, "GEN0004");
    }
  }
}

export default new productReplacement()