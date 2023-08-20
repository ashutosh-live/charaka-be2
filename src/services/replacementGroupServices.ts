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
import productServices from "./productServices";




class replacementGroups {
  private additiveReplacementGroup;
  private productReplacementGroupLogs;
  private replacementGroupDetails;
  private productReplacementGroupAdditives;
  private product;
  private additivesPlantReplacements;
  private plantsExtraction;
  private plantsParts;
  private additives;
  private forms;
  private productAdditiveReplacements;
  private functionalities;
  private productAdditives;
  private additiveReplacementTags;
  private productCategory;
  private foodCategory;
  private plants;
  private plantsImages;
  private plantsPhysico;
  private plantsOrganoleptic
  private users;
  private company;
  constructor() {
    this.additiveReplacementGroup = productModel.additiveReplacementGroup;
    this.productReplacementGroupLogs = productModel.productReplacementGroupLogs;
    this.replacementGroupDetails = productModel.replacementGroupDetails;
    this.productReplacementGroupAdditives = productModel.productReplacementGroupAdditives;
    this.product = productModel.product;
    this.additivesPlantReplacements = productModel.additivesPlantReplacements;
    this.plantsExtraction = productModel.plantsExtraction;
    this.plantsParts = productModel.plantsParts;
    this.additives = productModel.additives;
    this.forms = productModel.forms;
    this.productAdditiveReplacements = productModel.productAdditiveReplacements;
    this.functionalities = productModel.functionalities;
    this.productAdditives = productModel.productAdditives;
    this.additiveReplacementTags = productModel.additiveReplacementTags;
    this.productCategory = productModel.productCategory;
    this.foodCategory = productModel.foodCategory;
    this.plants = productModel.plants;
    this.plantsImages = productModel.plantsImages;
    this.plantsPhysico = productModel.plantsPhysico;
    this.plantsOrganoleptic = productModel.plantsOrganoleptic
    this.users = productModel.users;
    this.company = productModel.company;
  }
  public async createReplacementGroup(productId, userId, data, callback: Function): Promise<any> {
    try {
      //let error = true;

      if (!data.groupName) return callback(true, "PRODUCT0049", null);

      if (!productId) return callback(true, 'PRODUCT0005', null);

      let groupNameValidate = await this.additiveReplacementGroup.findAll({
        attributes: ["group_id"],
        where: {
          group_name: data.groupName,
          product_id: productId
        },
      }).catch(err => console.log(err));

      groupNameValidate = JSON.parse(JSON.stringify(groupNameValidate));

      if (groupNameValidate.length > 0) return callback(true, "PRODUCT0046", null);

      let replacementGroupArray = [];
      let replacementGroupDetailsData;
      let additiveReplacementGroupLog = null;

      if (data.groupData && typeof data.groupData === "object") {

        let additiveReplacementGroup = await this.additiveReplacementGroup.create(
          {
            product_id: productId,
            group_name: data.groupName,
            created_by: userId,
            updated_by: userId,
            is_from_FA: 0
          }
        ).catch(err => console.log(err))

        if (!additiveReplacementGroup) return callback(true, "PRODUCT0047", null);

        additiveReplacementGroupLog = await this.productReplacementGroupLogs.create(
          {
            user_product_id: productId,
            user_product_additive_replacement_group_id: additiveReplacementGroup.group_id,
            comment: data.comment,
            created_by: userId,
            updated_by: userId
          }
        ).catch(err => console.log(err))

        //if (!additiveReplacementGroupLog) return callback(true, "PRODUCT0088", null);

        Object.entries(data.groupData).forEach(([key, value]: any) => {
          let obj: { [k: string]: any } = {};
          obj = {
            group_id: additiveReplacementGroup.group_id,
            additives_plant_replacement_id: key,
            percentage: value.percent,
          };

          replacementGroupArray.push(obj);
        });

        replacementGroupDetailsData = await this.replacementGroupDetails.bulkCreate(replacementGroupArray);

        this.updateProductReplacementGroupAdditives(additiveReplacementGroup.group_id, data, function (err, data) {
          if (err) return callback(true, 'PRODUCT0052', null)
        })
      } else {
        return callback(true, "PRODUCT0050", null);
      }

      if (replacementGroupDetailsData.length > 0) {
        return callback(false, "PRODUCT0045", {
          groupData: replacementGroupDetailsData,
          comment: additiveReplacementGroupLog?.comment,
        });
      }

    } catch (error) {
      createLog(error, 'createReplacementGroup', { "productId": productId, "data": data }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }
  public async updateProductReplacementGroupAdditives(groupId, data, callback: Function): Promise<any> {
    try {


      let replacementGroupAdditiveData = await this.productReplacementGroupAdditives.findAll({
        where: {
          group_id: groupId
        }
      });
      if (replacementGroupAdditiveData.length > 0) {
        await this.productReplacementGroupAdditives.destroy({
          where: {
            group_id: groupId
          }
        })
      }
      console.log(JSON.parse(JSON.stringify(data)))
      let additiveGroupIdObj = []
      data.additives && data.additives.forEach((data: any) => {
        let obj = {
          group_id: groupId,
          additive_id: data.value
        }
        additiveGroupIdObj.push(obj)
      });

      let productReplacementGroup;
      if (additiveGroupIdObj.length > 0) {
        productReplacementGroup = await this.productReplacementGroupAdditives.bulkCreate(additiveGroupIdObj).catch(err => console.log(err))
      } else {
        return callback(false, null);
      }

      if (!productReplacementGroup) return callback(true, null);

      return callback(false, productReplacementGroup);

    } catch (error) {
      createLog(error, 'updateProductReplacementGroupAdditives', {
        "groupId": groupId,
        "data": data
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async updateReplacementGroup(groupId, userId, productId, data, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!groupId) return callback(true, 'PRODUCT0005', null);

      let additiveReplacementGroup = await this.additiveReplacementGroup.findAll({
        attributes: ["group_name"],
        where: {
          product_id: productId,
          group_id: groupId
        }
      }).catch(err => console.log(err))

      additiveReplacementGroup = JSON.parse(JSON.stringify(additiveReplacementGroup));

      if (additiveReplacementGroup.length == 0) return callback(true, 'PRODUCT0053', null);

      let replacementGroupDetails = await this.replacementGroupDetails.findAll({
        where: {
          group_id: groupId
        }
      }).catch(err => console.log(err))

      if (!replacementGroupDetails) return callback(true, 'PRODUCT0005', null);

      let checkIfGroupNameExists = await this.additiveReplacementGroup.findAll({
        attributes: ["group_name"],
        where: {
          group_name: data.groupName,
          product_id: productId,
          group_id: {
            [Op.ne]: groupId
          }
        },
      }).catch(err => console.log(err))

      if (checkIfGroupNameExists.length > 0) return callback(true, "PRODUCT0046", null);

      let updateGroupName = await this.additiveReplacementGroup.update({
        group_name: data.groupName,
        updated_by: userId,
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      },
        {
          where: {
            product_id: productId,
            group_id: groupId,
          }
        }).catch(err => console.log(err))

      if (!updateGroupName) return callback(true, 'PRODUCT0052', null);

      let deleteExistingGroupDetails = await this.replacementGroupDetails.destroy({
        where: {
          group_id: groupId
        }
      });

      if (!deleteExistingGroupDetails) return callback(true, 'PRODUCT0052', null);

      let replacementGroupArray = [];

      if (data.groupData && typeof data.groupData === "object") {
        Object.entries(data.groupData).forEach(([key, value]: any) => {
          let obj: { [k: string]: any } = {};
          obj = {
            group_id: groupId,
            additives_plant_replacement_id: key,
            percentage: value.percent,
          };

          replacementGroupArray.push(obj);
        });

        let updatingGroupDetails = await this.replacementGroupDetails.bulkCreate(replacementGroupArray);



        let updatingGroupLogs = await this.productReplacementGroupLogs.update({
          comment: data.comment,
          created_by: userId,
          updated_by: userId
        }, {
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_additive_replacement_group_id: groupId,
                status: 1
              },
            ],
          },
        }

        );

        updatingGroupLogs = await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_additive_replacement_group_id: groupId,
                status: 1
              },
            ],
          },
        });
        this.updateProductReplacementGroupAdditives(groupId, data, function (err, data) {
          if (err) return callback(true, 'PRODUCT0052', null)
        })
        if (!updatingGroupDetails) return callback(true, 'PRODUCT0052', null);

        return callback(false, 'PRODUCT0051', {
          groupData: updatingGroupDetails,
          comment: updatingGroupLogs ? updatingGroupLogs.comment : null
        });

      } else {
        return callback(true, "PRODUCT0050", null);
      }

    } catch (error) {
      console.log(error)
      createLog(error, 'updateReplacementGroup', { "productId": productId, "data": data, "groupId": groupId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  public async deletePlantAdditiveReplacementGroup(groupId, productId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!groupId) return callback(true, 'PRODUCT0005', null);

      let additiveReplacementGroup = await this.additiveReplacementGroup.findAll({
        attributes: ["group_id"],
        where: {
          [Op.and]: {
            group_id: groupId,
            product_id: productId
          }
        }
      });

      if (!additiveReplacementGroup) return callback(true, 'PRODUCT0053', null);

      await this.replacementGroupDetails.destroy({
        where: {
          group_id: groupId
        }
      });


      await this.additiveReplacementGroup.destroy({
        where: {
          [Op.and]: {
            group_id: groupId,
            product_id: productId
          }
        }
      });

      await this.productReplacementGroupAdditives.destroy({
        where: {
          group_id: groupId,
        }
      });

      return callback(false, 'PRODUCT0054', 'Successfull');


    } catch (error) {
      createLog(error, 'deletePlantAdditiveReplacementGroup', { "productId": productId, "groupId": groupId }, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }

  public async getReplacementGroupsForProduct(productId, callback: Function): Promise<any> {
    try {

      let [replacementGroupList, metaData] = await db.query(
        "Select rg.group_id as groupId, rg.group_name as groupName, rg.is_from_FA as is_from_FA, p.name, rgd.additives_plant_replacement_id as additivesPlantReplacementId, rgd.percentage, rgl.comment from user_product_replacements_groups as rg join user_product_replacements_groups_details as rgd on rgd.group_id = rg.group_id join additives_plant_replacements apr on apr.id = rgd.additives_plant_replacement_id join plants_extractions as pe on pe.id = apr.plant_extraction_id join plants as p on p.id = pe.plant_id  left join user_product_replacement_group_logs as rgl on rgl.user_product_additive_replacement_group_id = rg.group_id  where product_id = " +
        productId + " order by rg.group_id ASC "
      );

      replacementGroupList = JSON.parse(JSON.stringify(replacementGroupList));

      let replacementGroupListOutput = [];
      let replacementGroupAdditiveIds = [];
      let replacementGroupAdditive;

      if (replacementGroupList.length > 0) {
        replacementGroupList.forEach((data: any) => {
          replacementGroupAdditiveIds.push(data.groupId)
        })

        replacementGroupAdditive = await this.productReplacementGroupAdditives.findAll({
          attributes: [
            ["group_id", "groupId"],
            ["additive_id", "additiveId"]
          ],
          where: {
            group_id: {
              [Op.in]: _.uniq(replacementGroupAdditiveIds)
            }
          },
        });

      }


      if (replacementGroupList.length > 0) {
        replacementGroupList.forEach((data: any) => {

          let index = replacementGroupListOutput.length > 0 && replacementGroupListOutput.findIndex(object => {
            return object.groupId == data.groupId;
          })

          if (Number.isInteger(index) && index !== -1) {
            replacementGroupListOutput[index].replacement += ", " + `${data.name}` + ` ${data.percentage}` + "%"
            replacementGroupListOutput[index].groupData.push(data);

          }
          else {
            let obj: { [k: string]: any } = {};
            let groupData = [data];
            replacementGroupAdditive = JSON.parse(JSON.stringify(replacementGroupAdditive));
            obj = {
              groupName: data.groupName,
              groupId: data.groupId,
              replacement: `${data.name} ` + `${data.percentage} ` + "%",
              groupData: groupData,
              comment: data.comment,
              is_from_FA: data.is_from_FA,
              additives: replacementGroupAdditive.map(obj => {
                if (obj.groupId == data.groupId) {
                  return obj.additiveId
                }
              }).filter((item => !!item))
            }

            replacementGroupListOutput.push(obj);
          }

        })
      }

      return callback(false, 'PRODUCT0041', replacementGroupListOutput);

    } catch (error) {
      createLog(error, 'getReplacementGroupsForProduct', { "productId": productId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }
  public async createDuplicateReplacementGroup(productId, groupIds: number[], userId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      const additiveReplacementGroups = await this.additiveReplacementGroup.findAll({
        where: {
          [Op.and]: [
            {
              group_id: { [Op.in]: groupIds },
              product_id: productId,
            },
          ],
        },
        include: [
          {
            model: this.replacementGroupDetails,
            as: "replacementGroupDetails",
            required: false,
          },
        ],
      });
      const duplicateReplacementGroupArray = [];
      for (let i = 0; i < additiveReplacementGroups.length; i++) {
        const additiveReplacementGroup = JSON.parse(JSON.stringify(additiveReplacementGroups[i]));
        additiveReplacementGroup.created_by = userId;
        additiveReplacementGroup.updated_by = userId;
        additiveReplacementGroup.created_at = moment(new Date()).format("YYYY-MM-DD HH:mm:ss");
        additiveReplacementGroup.updated_at = moment(new Date()).format("YYYY-MM-DD HH:mm:ss");
        additiveReplacementGroup.group_name = `duplicateOf${additiveReplacementGroup.group_name}`;
        additiveReplacementGroup.is_from_FA = 0;
        additiveReplacementGroup.orig_group_id = additiveReplacementGroup.group_id;
        delete additiveReplacementGroup.group_id;
        let newAdditiveReplacementGroup = await this.additiveReplacementGroup.create(additiveReplacementGroup);
        const replacementGroupDetails = additiveReplacementGroup.replacementGroupDetails.map((replacementGroupDetail) => {
          delete replacementGroupDetail.id;
          replacementGroupDetail.group_id = newAdditiveReplacementGroup.group_id;
          return replacementGroupDetail;

        });
        const newReplacementGroupDetails = await this.replacementGroupDetails.bulkCreate(replacementGroupDetails);
        duplicateReplacementGroupArray.push({
          ...JSON.parse(JSON.stringify(newAdditiveReplacementGroup)),
          replacementGroupDetails: newReplacementGroupDetails
        })
      }
      if (!duplicateReplacementGroupArray.length) return callback(true, 'PRODUCT0091', null);
      if (duplicateReplacementGroupArray.length > 0) {
        return callback(false, "PRODUCT0089", {
          groupData: duplicateReplacementGroupArray,
        });
      }
    } catch (error) {
      return callback(true, "GEN0004", "null");
    }
  }


  public async SearchProductReplacementsWithTags(
    user_id: number,
    productId: number,
    additivesId: number[],
    keyword: string,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let allFunctionalityArr = []
      let allPlantPartsArr = []
      let allFormsArr = []
      let allProductAdditiveArr = []
      let allProductAdditiveReplacementArr = []
      let additiveReplacementTagsArr = []
      let userAuthorisedCategories = []
      let additiveReplacementTags;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        userAuthorisedCategories = await productServices.getUserAuthorisedCategories(user_id);
        let productAdditivesIds = additivesId;
        if (!productAdditivesIds.length) {
          const productAdditives = await this.productAdditives.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additive_name",
              "additive_id",
              "status",
            ],
            required: true,
          });
          productAdditivesIds = productAdditives.map((productAdditive)=>productAdditive.additive_id);
          let allProductCategories = await this.productCategory.findAll({
            attributes: [
              "id", "name"
              ],
          });
          userAuthorisedCategories = [];
          for(let i = 0; i < allProductCategories.length; i++){
            userAuthorisedCategories.push(allProductCategories[i].id); 
        }
        }
        if(keyword){
          const productAdditives = await this.additives.findAll({
            attributes: [
              "id",
              "name",
            ],
            required: true,
          });
          productAdditivesIds = productAdditives.map((productAdditive)=>productAdditive.id);
          let allProductCategories = await this.productCategory.findAll({
            attributes: [
              "id", "name"
              ],
          });
          userAuthorisedCategories = [];
          for(let i = 0; i < allProductCategories.length; i++){
            userAuthorisedCategories.push(allProductCategories[i].id); 
        }
        }
        const FindAdditivesPlantsReplacements =
          await this.additivesPlantReplacements.findAndCountAll({
            where: { additive_id: { [Op.in]: productAdditivesIds } },
            attributes: ["id", "additive_id", "plant_functionality_id"],
            include: [
              {
                model: this.plantsExtraction,
                attributes: ["id", "plant_id", "plant_part_id", "form_id", "status"],
                as: "plantExtractions",
                where: {
                  status: 1,
                },
                required: true,
              },
            ],
            distinct: true,
            order: [
              ["plant_extraction_id", "DESC"],
            ],
          }).catch(err => console.log(err))

        const allPlantParts = await this.plantsParts.findAll({
          attributes: ["id", "name"],
          where: { status: 1 }
        })
        const allForms = await this.forms.findAll({
          attributes: ["id", "name"],
          where: { status: 1 }
        })
        const allFunctionality = await this.functionalities.findAll({
          attributes: ["id", "name"],
        }).catch(err => console.log(err))
        const productAdditive = await this.productAdditives.findAll({
          where: {
            [Op.and]: [{ user_product_id: productId, status: 1 }],
          },
          attributes: [
            "id",
            "user_product_id",
            "additive_name",
            "additive_id",
            "status",
          ],
          required: true,
          include: [
            {
              model: this.additives,
              attributes: ["id", "name", "functionality_id"],
              required: true,
            },
          ],
        })

        const productAdditiveReplacements = await this.productAdditiveReplacements.findAll({
          where: {
            [Op.and]: [{ user_product_id: productId, status: 1 }],
          },
          attributes: [
            "id",
            "user_product_id",
            "additives_plant_replacement_id",
            "status",
          ],
        })

        if(additivesId.length){
          additiveReplacementTags = await this.additiveReplacementTags.findAll({
            where: {
              additive_id: { [Op.in]: productAdditivesIds },
              product_category : { [Op.in]: userAuthorisedCategories }
            },
            include: [
              {
                model: this.productCategory,
                as: "productCategory",
                attributes: ["id", "name", "status"],
                required: false,
              },
              {
                model: this.foodCategory,
                as: "foodCategory",
                attributes: ["id", "name", "status"],
                required: false,
              },
            ],
          });
        }else {
          additiveReplacementTags = await this.additiveReplacementTags.findAll({
            where: {
              additive_id: { [Op.in]: productAdditivesIds },
              product_category : { [Op.in]: userAuthorisedCategories }
            },
          });
        }


        allPlantPartsArr = JSON.parse(JSON.stringify(allPlantParts))
        allFormsArr = JSON.parse(JSON.stringify(allForms))
        allProductAdditiveArr = JSON.parse(JSON.stringify(productAdditive))
        allProductAdditiveReplacementArr = JSON.parse(JSON.stringify(productAdditiveReplacements))
        additiveReplacementTagsArr = JSON.parse(JSON.stringify(additiveReplacementTags))

        let dataArr = []
        let functionalityIds = []
        let plantIds = []
        let FindAdditivesPlantsReplacements2 = []
        let allPlantsArr = []
        let allPlantphysicoArr = []
        let allplantsOrganolepticArr = []
        if (FindAdditivesPlantsReplacements) {
          FindAdditivesPlantsReplacements.rows.forEach(data => {
            dataArr = JSON.parse(JSON.stringify(data))
            plantIds.push(dataArr["plantExtractions"]["plant_id"])
            functionalityIds.push(dataArr["plant_functionality_id"])
          })


          const allPlants = await this.plants.findAll({
            attributes: [
              ["id", "plant_id"],
              ["name", "plant_name"],
              ["geo_area", "geo_area"],
            ],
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
                ],
                where: {
                  status: 1,
                },
                required: false,
              },
            ],
            where: { id: { [Op.in]: plantIds } }
          }).catch(err => console.log(err))
          const allPlantphysico = await this.plantsPhysico.findAll({
            where: { plant_id: { [Op.in]: plantIds } }
          }).catch(err => console.log(err))

          const allplantsOrganoleptic = await this.plantsOrganoleptic.findAll({
            where: { plant_id: { [Op.in]: plantIds } }
          }).catch(err => console.log(err));
          allFunctionalityArr = JSON.parse(JSON.stringify(allFunctionality))
          allPlantsArr = JSON.parse(JSON.stringify(allPlants))
          allPlantphysicoArr = JSON.parse(JSON.stringify(allPlantphysico))
          allplantsOrganolepticArr = JSON.parse(JSON.stringify(allplantsOrganoleptic))
          FindAdditivesPlantsReplacements.rows.forEach(data => {
            dataArr = JSON.parse(JSON.stringify(data))
            if (dataArr["additive_id"] && allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])) {
              dataArr["productAdditive"] = allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])
            }
            if (dataArr["id"] && allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])) {
              dataArr["productAdditiveReplacements"] = allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])
            }
            if (dataArr["productAdditive"] && dataArr["productAdditive"]["additive"] && dataArr["productAdditive"]["additive"]["functionality_id"] && allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"])) {
              dataArr["functionality_name"] = allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"]).name
            }
            if (dataArr["plantExtractions"]["form_id"]) {
              dataArr["plants_form_name"] = allFormsArr.find(e => e.id === dataArr["plantExtractions"]["form_id"]).name
            }
            if (dataArr["plantExtractions"]["plant_part_id"]) {
              dataArr["plant_part_name"] = allPlantPartsArr.find(e => e.id === dataArr["plantExtractions"]["plant_part_id"]).name
            }
            if (dataArr["additive_id"]) {
              dataArr["additiveReplacementTags"] = additiveReplacementTagsArr.filter(e => e.additive_id === dataArr["additive_id"] && e.additives_plant_replacement_id === dataArr["id"]);
            } else {
              dataArr["additiveReplacementTags"] = [];
            }

            if (dataArr["plantExtractions"]["plant_id"]) {
              dataArr["plant"] = allPlantsArr.find(e => e.plant_id === dataArr["plantExtractions"]["plant_id"])

              if (allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])) {
                dataArr["plantPhysicochemicalProperties"] = allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
              if (allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["plant_id"])) {
                dataArr["plantOrganolepticSensoryProperties"] = allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
            }
            const isPlantMatchingSearch = dataArr['plant'] && (dataArr['plant']['plant_name'] || '').toLowerCase().indexOf((keyword || '').toLowerCase()) !== -1;
            if (((isPlantMatchingSearch && !additivesId.length) || (additivesId.length && !keyword && dataArr["additiveReplacementTags"].length))) {
              FindAdditivesPlantsReplacements2.push(dataArr);
            }
          });
        }
        return callback(false, { count: FindAdditivesPlantsReplacements2.length,
          //origRows: FindAdditivesPlantsReplacements.rows, 
          rows: FindAdditivesPlantsReplacements2 }, "PRODUCT0032");
      }
    } catch (error) {
      createLog(error, 'SearchProductReplacements', {
        "userId": user_id, "productId": productId, "additivesId": additivesId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
}

export default new replacementGroups()