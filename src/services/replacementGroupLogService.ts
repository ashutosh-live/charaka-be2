import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";

import { createLog } from "../models/loggerModel"
import * as moment from 'moment';
import productModel from "../models/productModel";



class replacementGroupLogs {

  private additiveReplacementGroup;
  private productReplacementGroupLogs;
  private productReplacementGroupLogsFiles;
  private productReplacementGroupLogsTags;
  private replacementGroupDetails

  constructor() {
    this.additiveReplacementGroup = productModel.additiveReplacementGroup;
    this.productReplacementGroupLogs = productModel.productReplacementGroupLogs;
    this.productReplacementGroupLogsFiles = productModel.productReplacementGroupLogsFiles;
    this.productReplacementGroupLogsTags = productModel.productReplacementGroupLogsTags;
    this.replacementGroupDetails = productModel.replacementGroupDetails

  }

  public async AddProductReplacementGroupLog(replacementGroupLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let productReplacementGroupLogObj: any = {};

      const productReplacementGroup = await this.additiveReplacementGroup.findOne({
        attributes: ["group_id"],
        where: {
          group_id: replacementGroupLogData.productReplacementGroupId,
          product_id: replacementGroupLogData.productId,
        },
      }).catch(err => console.log(err));

      const productReplacementGroupLog =
        await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: replacementGroupLogData.productId,
                user_product_additive_replacement_group_id: replacementGroupLogData.productReplacementGroupId,
                status: replacementGroupLogData.status,
              },
            ],
          },
        });
      if (!productReplacementGroup) {
        error = !productReplacementGroup;
      } else if (productReplacementGroupLog) {
        error = true;
      } else {
        productReplacementGroupLogObj = await this.productReplacementGroupLogs.create({
          user_product_id: replacementGroupLogData.productId,
          user_product_additive_replacement_group_id: replacementGroupLogData.productReplacementGroupId,
          comment: replacementGroupLogData.comment,
          status: replacementGroupLogData.status,
          created_by: userId,
          updated_by: userId
        });
      }
      return callback(
        error,
        productReplacementGroupLogObj,
        !productReplacementGroup
          ? "PRODUCT0062"
          : productReplacementGroupLog
            ? "PRODUCT0006"
            : "PRODUCT0061"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementGroupLog', {
        "replacementGroupLogData": replacementGroupLogData
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveDataForReplacementGroupFilesAndTags(replacementGroupLogId: number, files: Array<any>, tags: string[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductReplacementGroup(files);
        await this.saveTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
          if (error) {
            return callback(true, null, "GEN0004");
          } else {
            return callback(false, data, code);
          }
        }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.saveTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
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
      createLog(error, 'saveDataForReplacementGroupFilesAndTags', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForProductReplacementGroup(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductReplacementGroup', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async saveTagsForProductReplacementGroup(replacementGroupLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      const findLogTag = await this.productReplacementGroupLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_group_log_id: replacementGroupLogId,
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
        user_product_replacement_group_log_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementGroupLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveTagsForProductReplacementGroup', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async updateProductReplacementGroupLog(replacementGroupLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let updateProductReplacementGroupLogObj: any = {};

      const findProductReplacementGroupLog =
        await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.id,
                user_product_id: replacementGroupLogData.productId,
                user_product_additive_replacement_group_id:
                  replacementGroupLogData.productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
        });

      const findPlantAdditivesReplacementGroup =
        await this.additiveReplacementGroup.findOne({
          attributes: ["group_id"],
          where: {
            [Op.and]: [
              {
                group_id: replacementGroupLogData.productAdditiveReplacementId,
                product_id: replacementGroupLogData.productId,
              },
            ],
          },
        }).catch(err => console.log(err))
      if (!findProductReplacementGroupLog) {
        error = !findProductReplacementGroupLog;
      } else if (!findPlantAdditivesReplacementGroup) {
        error = !findPlantAdditivesReplacementGroup;
      } else {
        let productreplacementGroupLogDataObj: { [k: string]: any } = {};

        if (replacementGroupLogData.comment) {
          productreplacementGroupLogDataObj.comment = replacementGroupLogData.comment;
        }
        updateProductReplacementGroupLogObj =
          await this.productReplacementGroupLogs.update({
            productreplacementGroupLogDataObj,
            updated_by: userId,
            updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
          },

            {
              where: {
                [Op.and]: [
                  {
                    id: replacementGroupLogData.id,
                    user_product_id: replacementGroupLogData.productId,
                    user_product_additive_replacement_group_id:
                      replacementGroupLogData.productAdditiveReplacementId,
                    status: 1,
                  },
                ],
              },
            }
          );
      }
      return callback(
        error,
        updateProductReplacementGroupLogObj,
        !findProductReplacementGroupLog
          ? "PRODUCT0035"
          : !findPlantAdditivesReplacementGroup
            ? "PRODUCT0059"
            : "PRODUCT0058"
      );
    } catch (error) {
      createLog(error, 'updateProductReplacementGroupLog', {
        "replacementGroupLogData": replacementGroupLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async updateDataForReplacementGroupFilesAndTags(replacementGroupLogId: number, files: Array<any>, tags: string[], fileIds: number[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductReplacementGroup(files);
        await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
        await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
          if (error) {
            return callback(true, null, "GEN0004");
          } else {
            return callback(false, data, code);
          }
        }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
          await this.updateFilesDataForProductReplacementGroup(files, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (replacementGroupLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (replacementGroupLogId && tags.length === 0) {
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else {
          return callback(false, null, "PRODUCT0058");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForReplacementGroupFilesAndTags', {
        "replacementGroupLogId": replacementGroupLogId,
        "fileIds": fileIds,
        "tags": tags,
        "files": files
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId: number, fileIds: number[], callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'deleteProductReplacementGroupFilesOnUpdate', {
        "replacementGroupLogId": replacementGroupLogId,
        "fileIds": fileIds
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async updateFilesDataForProductReplacementGroup(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductReplacementGroup', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async updateTagsForProductReplacementGroup(replacementGroupLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productReplacementGroupLogsTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productReplacementGroupLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_group_log_id: replacementGroupLogId,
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
        user_product_replacement_group_log_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementGroupLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'updateTagsForProductReplacementGroup', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async getProductReplacementGroupLogDetail(productId: number, productAdditiveReplacementGroupId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let getProductReplacementGroupData: any;

      const productReplacementGroup =
        await this.additiveReplacementGroup.findOne({
          attributes: ["group_id"],
          where: {
            [Op.and]: [
              {
                group_id: productAdditiveReplacementGroupId,
                product_id: productId,
              },
            ],
          },
        }).catch(err => console.log(err))

      if (!productReplacementGroup) {
        error = !productReplacementGroup;
      } else {

        getProductReplacementGroupData = await this.productReplacementGroupLogs.findOne({
          attributes: [
            "id",
            ["user_product_id", "userProductId"],
            ["user_product_additive_replacement_group_id", "userProductReplacementGroupId"],
            "comment",
            "status",
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
          ],
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_additive_replacement_group_id:
                  productAdditiveReplacementGroupId,
                status: 1,
              },
            ],
          },
          include: [
            {
              model: this.productReplacementGroupLogsFiles,
              as: "productReplacementGroupLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productReplacementGroupLogsTags,
              as: "productReplacementGroupLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        }).catch(err => console.log(err))

      }
      return callback(
        error,
        getProductReplacementGroupData,
        !productReplacementGroup
          ? "PRODUCT0053"
          : "PRODUCT0057"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementGroupLogDetail', {
        "productId": productId,
        "productAdditiveReplacementGroupId": productAdditiveReplacementGroupId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async getUniqueReplacementGroupLogTags(callback: Function): Promise<any> {
    try {
      const uniqueTags = await this.productReplacementGroupLogsTags.findAll({
        where: { status: 1 },
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],
      });
      const tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
            return data.tag;
          })
          : [];
      return callback(false, tags, "PRODUCT0083");
    } catch (error) {
      createLog(error, 'getUniqueReplacementLogTags', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


}

export default new replacementGroupLogs();