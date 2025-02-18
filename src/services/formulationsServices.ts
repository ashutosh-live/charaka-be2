import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";

import emailTemplate from "../helpers/template";

import { createLog } from "../models/loggerModel"
// import projectModel from "./projectModel";
// import additiveReplacementModel from "../models/additiveReplacement";
import * as moment from 'moment';
import productModel from "../models/productModel";
import productKpiModel from "../models/productKpi";
import { IS_ACTIVE } from "../helpers/constant";
import productTeamMemberServices from "./productTeamMemberServices";
import versionCode from "src/models/versionCode";

interface FeedbackCounts {
  good: number;
  bad: number;
}

interface FormulationResult extends FeedbackCounts {
  total: number;
  [key: string]: number | FeedbackCounts;
}

class productFormulation {
  private productFormulation;
  private servingSizeMap;
  private productformulationLogs;
  private productformulationkpi;
  private productEvalutionary;
  private productKpiLookup;
  private productFormulationDetails;
  private productAdditives;
  private additives;
  private foodCategory;
  private functionalities;
  private additivesPlantReplacements;
  private plantsExtraction;
  private additiveReplacementGroup;
  private plants;
  private productFormulationLogsFiles;
  private productFormulationLogsTags
  private product;
  private userProductKpi;
  private users;
  private usersProfiles;
  private productformulationWorkflowLogs;
  private teamMemberRoles;
  private plantExtractionSample;
  private labSamples;
  private forms;
  private suppliers;
  private compareFormulation;
  private productCategory;
  private productFormulationTest;
  private productFormulationTestResult;
  private productVariant;
  private productKpi;
  private productSensoryEvaluations;
  private sensoryEvaluationKpi;
  private sensoryTrials;
  private lookupProductVersion;
  private nutrionalMapTable;

  constructor() {
    this.productFormulation = productModel.productFormulation;
    this.servingSizeMap = productModel.servingSizeMap;
    this.productformulationLogs = productModel.productformulationLogs;
    this.productformulationkpi = productModel.productformulationkpi;
    this.productEvalutionary = productModel.productEvalutionary;
    this.userProductKpi = productModel.userProductKpi;
    this.productKpiLookup = productModel.productKpiLookup;
    this.productFormulationDetails = productModel.productFormulationDetails;
    this.productAdditives = productModel.productAdditives;
    this.additives = productModel.additives;
    this.foodCategory = productModel.foodCategory;
    this.functionalities = productModel.functionalities;
    this.additivesPlantReplacements = productModel.additivesPlantReplacements;
    this.plantsExtraction = productModel.plantsExtraction;
    this.additiveReplacementGroup = productModel.additiveReplacementGroup;
    this.plants = productModel.plants;
    this.productFormulationLogsFiles = productModel.productFormulationLogsFiles;
    this.productFormulationLogsTags = productModel.productFormulationLogsTags;
    this.product = productModel.product;
    this.users = productModel.users;
    this.usersProfiles = productModel.usersProfiles;
    this.productformulationWorkflowLogs = productModel.productformulationWorkflowLogs;
    this.teamMemberRoles = productModel.teamMemberRoles;
    this.plantExtractionSample = productModel.plantExtractionSample;
    this.labSamples = productModel.labSamples;
    this.forms = productModel.forms;  
    this.suppliers = productModel.suppliers;  
    this.productCategory = productModel.productCategory;
    this.productFormulationTest = productModel.productFormulationTest;
    this.productFormulationTestResult = productModel.productFormulationTestResult;
    this.productVariant = productModel.productVariant;
    this.productKpi = productModel.productKpi;
    this.productSensoryEvaluations = productKpiModel.productEvalutionary;
    this.sensoryEvaluationKpi = productKpiModel.sensoryEvaluationKpi;
    this.sensoryTrials = productKpiModel.productFormulationTrials;
    
    this.compareFormulation = db.define(
      "formulation_comparison",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        comparison_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        formulation_ids: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        comparison_factors: {
          type: DataTypes.STRING(512),
          allowNull: true,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        },
        updated_at: {
          type: DataTypes.DATE
        }
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );

    this.lookupProductVersion = db.define("lookup_product_version", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      lookup_product_version_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      lookup_product_version_code: {
        type: DataTypes.STRING(8),
        allowNull: false,
      },
      food_category_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      status: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 1,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null,
      },
      updated_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null,
      }
    }, {
      timestamps: false,
      freezeTableName: true,
    });

    this.sensoryTrials.belongsTo(this.productFormulation, {
      foreignKey: 'user_product_formulation_id',
      as: 'sensoryTrialFormulation', 
    });

    this.sensoryTrials.belongsTo(this.sensoryEvaluationKpi, {
      foreignKey: 'user_product_sensory_evaluation_kpi_id',
      as: 'kpiName', 
    });
    this.nutrionalMapTable = [ { "column":"calories","name":"Energy (kcal)", "value":0},
                               { "column":"proteins","name":"Protein (g)", "value":0},
                               { "column":"totalFat","name":"Total Fat (g)", "value":0},
                               { "column":"saturatedFats","name":"Saturated Fat (g)", "value":0},
                               { "column":"monounsaturatedFats","name":"Monounsaturated Fats (g)", "value":0},
                               { "column":"polyunsaturatedFats","name":"Polyunsaturated Fats (g)", "value":0},
                               { "column":"cholesterol","name":"Cholesterol (mg)", "value":0},
                               { "column":"transFats","name":"Trans fat (g)", "value":0},
                               { "column":"carbohydrates","name":"Total Carbohydrate (g)", "value":0},
                               { "column":"fiber","name":"Dietary fiber (g)", "value":0},
                               { "column":"sugar","name":"Total Sugars (g)", "value":0},
                               { "column":"sugarAlcohols","name":"Sugar Alcohols (Polyols) (g)", "value":0},
                               { "column":"addedSugars","name":"Added Sugars (g)", "value":0},
                               { "column":"netCarbohydrates","name":"Net Carbohydrates(g)", "value":0},
                               { "column":"sodium","name":"Sodium (mg)", "value":0},
                          ];

    //this.productFormulation.hasMany(this.sensoryTrials, { as: 'formulationKpis', foreignKey: 'user_product_formulation_id', targetKey: 'formulation_id' });
  }
  public async createFormulation(productId, userId: number, data, callback: Function): Promise<any> {
    try {

      let error = true;

      if (!data.formulationName) return callback(true, "PRODUCT0072", null);

      if (!productId) return callback(true, 'PRODUCT0005', null);

      let productFormulationLogObj = null;

      let formulationNameValidate = await this.productFormulation.findAll({
        where: {
          formulation_name: data.formulationName,
          product_id: productId
        },
      }).catch(err => console.log(err))

      if (formulationNameValidate.length > 0) return callback(true, "PRODUCT0063", null);

      let productFormulationArray = [];
      let formulationDetailsData, productFormulationKPI;
      const product = await this.product.findOne({
        where: {
          id: productId,
          status: 1
        },
      }).catch(err => console.log(err));
      let foodCatagoryId = product.food_category_id;

      const servingSizeMap = await this.servingSizeMap.findOne({
        where: {food_category_id: foodCatagoryId }
      });
      let serving_size = null;
      if (servingSizeMap){
        serving_size = servingSizeMap.serving_size;
      }
      if (data.formulationData && typeof data.formulationData === "object") {

        let additiveReplacementGroup = await this.productFormulation.create(
          {
            product_id: productId,
            formulation_name: data.formulationName,
            prepared_by_user_id: data.preparedByUserId,
            conducted_by_user_id: data.conductedByUserId,
            objective: data.objective,
            prepration_steps: data.preparationSteps,
            approved_by_user_id: data.approvedByUserId,
            formulation_result: data.formulationResult,
            servingSize: serving_size,
            created_by: userId,
            updated_by: userId,
            workflow_status: "Draft",
            total_weight: data.total_weight
          }
        ).catch(err => console.log(err))

        if (!additiveReplacementGroup) return callback(true, "PRODUCT0064", null);
        await this.productformulationWorkflowLogs.create({
          user_product_formulation_id: additiveReplacementGroup.formulation_id,
          comment: "",
          workflow_status: "Draft",
          created_by: userId,
          created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          updated_by: userId,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        })
        const kpisSelected = data.formulationKPIData.map(val => {
          return {
            user_product_kpi_lookup_id: val.value, user_product_formulation_id: additiveReplacementGroup.formulation_id, user_product_variant_id: val.user_product_variant_id, created_by: userId,
            updated_by: userId,user_product_kpi_id:val.user_product_kpi_id
          }
        })
        productFormulationKPI = await this.productformulationkpi.bulkCreate(kpisSelected).catch(err => console.log(err))
        const sampleIds = [];
        const formulationData = data.formulationData;

        Object.keys(formulationData).forEach((key) => {
          const data = (formulationData as any)[key]; // Cast to 'any' to bypass type checks
          if (typeof data === "object" && data !== null) {
            Object.values(data).forEach((item: any) => {
              if (item.sample_id !== undefined) {
                sampleIds.push(item.sample_id);
              }
            });
          }
        });
        let labSamplePriceObj = await this.labSamples.findAll({
          attributes: [ "id","avg_price"],
          where: { id:{ [Op.in]: sampleIds}}
        })
        labSamplePriceObj = JSON.parse(JSON.stringify(labSamplePriceObj));
        Object.entries(data.formulationData).forEach(([key, value]: any) => {

          Object.entries(value).length > 0 && Object.entries(value).forEach(([objKey, objValue]: any) => {
            let obj: { [k: string]: any } = {};
            const labSampleId = objValue.sample_id ? objValue.sample_id : 0;
            const weight = objValue.weight ? objValue.weight : null;
            let samplePrice = null;
            labSamplePriceObj.forEach((entry) => { if(entry.id === labSampleId) { samplePrice =entry.avg_price } });
            let labSamplePrice = samplePrice? parseFloat(samplePrice)*parseFloat(weight):null;
            if (key == "groupIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: objKey ? parseInt(objKey) : 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "additivePlantReplacementIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: objKey ? parseInt(objKey) : 0,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "userProductadditiveIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "additiveProductIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                additive_id: objValue.additiveId,
                weight: weight,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "baseProductFormulationIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: 0,
                additive_id: 0,
                base_formulation_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            productFormulationArray.push(obj);
          })
        });

        if (productFormulationArray.length == 0) return callback(true, 'PRODUCT0077', null)
        formulationDetailsData = await this.productFormulationDetails.bulkCreate(productFormulationArray).catch(err => console.log(err));

      } else {
        return callback(true, "PRODUCT0077", null);
      }

      const [results] = await db.query(
        `SELECT up.id, up.user_product_id, up.team_member_role_id, up.user_id, up.created_at, up.updated_at, up.updated_by, up.created_by, u.first_name, u.last_name, u.email FROM user_product_team_members up JOIN users u ON up.user_id = u.id ${productId ? `where up.user_product_id = ${productId}` : ''}`
      );
      let productTeamMembersData = JSON.parse(JSON.stringify(results));
      let productTeamLeadRoleId = await this.teamMemberRoles.findOne({
        where: {
          name: 'Team Lead'
        }
      });
      let userProfile = await this.users.findOne({
        where: {
          id: userId
        }
      })
      if (!userProfile) {
        return callback(true, null, "GEN0005");
      }
      let teamLeadProfile = productTeamMembersData.find(productTeamMember => productTeamMember.team_member_role_id === productTeamLeadRoleId.id);
      let teamLeadName = (teamLeadProfile.first_name || '') + ' ' + (teamLeadProfile.last_name || '');
      let userName = (userProfile.first_name || '') + ' ' + (userProfile.last_name || '');
      
      let productName = product.product_name;
      let formulationId = formulationDetailsData[0].formulation_id
      let formulationDetails = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationId,
          product_id: productId,
        },
      }).catch(err => console.log(err));

      if (!formulationDetails) {
        return callback(true, null, "PRODUCT0081");
      }

      let formulationName = formulationDetails.formulation_name;
      let subjectKeys: { [key: string]: any } = {};
      let templateKeys: { [key: string]: any } = {
        PRODUCTFORMULATIONLINK: `${process.env.FE_APP_NAME +
          'productFormulationLog/' +
          productId + '/' +
          formulationId
          }`,
        USERNAME: userName,
        PRODUCTNAME: productName,
        FORMULATIONNAME: formulationName,
      };
      emailTemplate.sendEmailTemplate(
        process.env.FORMULATION_CREATE_TEMPLATE_ID,
        teamLeadProfile.email,
        subjectKeys,
        {
          ...templateKeys,
          TEAMLEADNAME: teamLeadName,
        },
        () => { }
      );



      if (formulationDetailsData.length > 0) {

        return callback(false, "PRODUCT0066", { formulationDetailsData, formulationName, productName, formulationId });
      }
      return callback(error, "GEN0004", null);

    } catch (error) {
      console.log(error)
      createLog(error, 'createFormulation', { "productId": productId, "data": data }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }
  public async getFormulationForProduct(productId: number, queryParams: any, callback: Function): Promise<any> {
    try {
      const { formulationResult, tags, formulationName, workflowStatus, startDate, endDate, kpiNames, kpiResults, sortKey, sortOrder } = queryParams;
      const whereClause = {};

      let sortingSet = [Sequelize.literal("productFormulation.created_at"), "DESC"];

      if (sortKey == "created_at" && sortOrder) {
        sortingSet = [Sequelize.literal("productFormulation.created_at"), sortOrder];
      }


      if (tags && tags.length > 0) {
        const tagsArray = tags.split(',').map((tag) => tag.trim());
        whereClause['$productFormulation.productFormulationLog.productFormulationLogsTags.tag$'] = {
          [Op.in]: tagsArray
        };
      }

      if (kpiNames && kpiNames.length > 0) {
        const kpiNamesArray = kpiNames.split(',').map((kpiName: string) => kpiName.trim());
        whereClause['$productFormulation.productformulationkpi.productKpiLookup.name$'] = {
          [Op.in]: kpiNamesArray
        };
      }

      if (kpiResults && kpiResults.length > 0) {
        const kpiResultsArray = kpiResults.split(',').map((kpiResult: string) => kpiResult.trim());
        whereClause['$productFormulation.productformulationkpi.user_product_kpi_lookup_result$'] = {
          [Op.in]: kpiResultsArray
        };
      }

      if (startDate && endDate) {
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        whereClause['$productFormulation.created_at$'] = {
          [Op.gte]: startDate,
          [Op.lte]: endOfDay,
        };
      }

      if (workflowStatus) {
        whereClause['$productFormulation.workflow_status$'] = {
          [Op.like]: `%${workflowStatus}%`,
        };
      }

      if (formulationName) {
        whereClause['$productFormulation.formulation_name$'] = {
          [Op.like]: `%${formulationName}%`,
        };
      }

      if (formulationResult != null) {
        whereClause['$productFormulation.formulation_result$'] = formulationResult;
      }

      let productFormulationList = await this.productFormulationDetails.findAll({
        attributes: [
          ["formulation_id", "formulationId"],
          [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
          [Sequelize.col("productFormulation.prepared_by_user_id"), "preparedByUserId"],
          [Sequelize.col("productFormulation.servingSize"), "servingSize"],
          [Sequelize.col("productFormulation.created_at"), "createAt"],
          [Sequelize.col("productFormulation.created_by"), "createdBy"],
          [Sequelize.col("productFormulation.form_id"), "formId"],
          [Sequelize.col("productFormulation.servingSize"), "servingSize"],
          [Sequelize.col("productFormulation.conducted_by_user_id"), "conductedByUserId"],
          [Sequelize.col("productFormulation.prepration_steps"), "preparationSteps"],
          [Sequelize.col("productFormulation.objective"), "objective"],
          [Sequelize.col("productFormulation.inference"), "inference"],
          [Sequelize.col("productFormulation.total_weight"), "total_weight"],
          [Sequelize.col("productFormulation.workflow_status"), "workflowStatus"],
          [Sequelize.col("productFormulation.is_base_formulation"), "is_base_formulation"],
          [Sequelize.col("productFormulation.is_control_formulation"), "is_control_formulation"],
          [Sequelize.col("productFormulation.approved_by_user_id"), "approvedByUserId"],
          [Sequelize.col("productFormulation.formulation_result"), "formulationResult"],
          [Sequelize.col("productFormulationLogs.productFormulationLogsTags.tag"), "tags"],
          [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_result"), "kpi_results"],
          [Sequelize.col("productFormulation.productformulationkpi.productKpiLookup.name"), "kpi_names"],
          ["additive_id", "additiveId"],
          [Sequelize.col("productFormulationLogs.comment"),
            "comment"],
          [Sequelize.col("productFormulationLogs.id"),
            "log_id"],
          [Sequelize.col("productAdditives.additive_name"), "additiveName"],
          [Sequelize.col("productAdditives.plant_extraction_id"), "extractionId"],
          [Sequelize.col("additivesPlantReplacements1.id"), "additivePlantReplacementId"],
          [Sequelize.col("additivesPlantReplacements1.plantExtractions.plant.name"), "plantReplacementName"],
          ["lab_sample_id", "labSampleId"],
          [Sequelize.col("baseFormulation.formulation_name"), "baseFormulationName"],
          [Sequelize.col("additiveReplacementGroup.group_id"), "groupId"],
          [Sequelize.col("additiveReplacementGroup.group_name"), "replacementGroupName"],
          "percentage",
          "weight",
          "lab_sample_price",
          "measurement_type",
          "user_product_additives_id",
          ["base_formulation_id", "baseProductFormulationId"],
          [Sequelize.col("productAdditives.additive.food_category.name"), "additiveFoodCategoryName"],
          [Sequelize.col("productAdditives.additive.functionalities1.name"), "additiveFunctionalityName"]
        ],

        include: [
          {
            model: this.productFormulation,
            attributes: [],
            as: "productFormulation",
            required: false,
            include: [
              {
                model: this.productformulationLogs,
                attributes: [],
                as: "productFormulationLog",
                required: false,
                include: [
                  {
                    model: this.productFormulationLogsTags,
                    attributes: [],
                    as: "productFormulationLogsTags",
                    required: false,
                  }
                ]
              },
              {
                model: this.productformulationkpi,
                attributes: [],
                as: "productformulationkpi",
                required: false,
                include: [
                  {
                    model: this.productKpiLookup,
                    attributes: [],
                    as: "productKpiLookup",
                    required: false,
                  }
                ]
              }
            ]
          },
          {
            model: this.productFormulation,
            attributes: [],
            as: "baseFormulation",
            required: false,
          },
          {
            model: this.productformulationLogs,
            attributes: [],
            as: "productFormulationLogs",
            required: false,
            include: [
              {
                model: this.productFormulationLogsTags,
                attributes: [],
                as: "productFormulationLogsTags",
                required: false,
              }
            ]
          },
          {
            model: this.labSamples,
            as: "labSamples",
            attributes: ["sample_name", "sample_no"],
            required: false,
            include:[
              {
                model: this.forms,
                as: "forms",
                attributes: ["name"],
                required: false,
              },
              {
                model: this.suppliers,
                as: "labSamplesSuppliers",
                attributes: ["supplier_name"],
                required: false,
              }

            ],
            /*where: {
              status: 1,
            },*/
            
          },
          {
            model: this.productAdditives,
            attributes: ["id", "additive_name", "plant_extraction_id"],
            as: "productAdditives",
            required: false,
            include: [
              {
                model: this.additives,
                as: "additive",
                attributes: ['enumber'],
                required: false,
                include: [
                  {
                    model: this.foodCategory,
                    as: "food_category",
                    attributes: ["name"],
                    required: false,
                  },
                  {
                    model: this.functionalities,
                    as: "functionalities1",
                    attributes: ["name"],
                    required: false,
                  },
                ]
              },
            ]

          },
          {
            model: this.additivesPlantReplacements,
            as: "additivesPlantReplacements1",
            attributes: [],
            required: false,
            include: [
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [],
                required: false,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [],
                    required: false,
                  },
                ]
              },
            ]
          },
          {
            model: this.additiveReplacementGroup,
            as: "additiveReplacementGroup",
            attributes: [],
            required: false,
          },
        ],
        where: {
          "$productFormulation.product_id$": productId,
          "$productFormulation.status$": 1,
          ...whereClause,
        },

        order: [sortingSet],

      }).catch(err => console.log(err))
      productFormulationList = JSON.parse(JSON.stringify(productFormulationList));

      // console.log(productFormulationList)
      // const kpis = await this.productformulationkpi.findAll({
      //   where: {
      //     'user_product_formulation_id': {
      //       [Op.in]: productFormulationList.map(val => val.formulationId)
      //     }
      //   }
      // })
      const productFormulationWithLogs = productFormulationList.filter((productFormulation) => productFormulation.log_id);
      let formulationTagDict: any = {};
      if (productFormulationWithLogs.length) {
        let [formulationTags]: any = await db.query(
          `SELECT user_product_formulation_log_id, tag from user_product_formulation_log_tags 
            WHERE user_product_formulation_log_id IN (${productFormulationWithLogs.map((productFormulation) => productFormulation.log_id)})
          `
        ).catch(err => console.log(err));
        formulationTags.forEach((formulationTag: any) => {
          if (!formulationTagDict[formulationTag.user_product_formulation_log_id]) {
            formulationTagDict[formulationTag.user_product_formulation_log_id + ""] = [formulationTag.tag];
          } else {
            formulationTagDict[formulationTag.user_product_formulation_log_id + ""].push(formulationTag.tag);
          }
        });
      }

      let [kpis]: any = await db.query(
        `SELECT up.id, up.user_product_formulation_id,up.user_product_kpi_id, up.user_product_variant_id, up.user_product_kpi_lookup_id, up.user_product_kpi_lookup_value, up.observation_log, up.is_tested_in_external_lab, up.created_at, up.user_product_kpi_lookup_result, up.updated_at, up.updated_by, up.created_by, u.name, u.is_quantify, pv.variant_name FROM user_product_formulation_kpi up JOIN user_product_kpi_lookup u ON up.user_product_kpi_lookup_id = u.id LEFT JOIN user_product_variant pv ON up.user_product_variant_id = pv.id  ${productFormulationList.length ? `where up.user_product_formulation_id IN (${productFormulationList.map(val => val.formulationId)})` : ''} `
      ).catch(err => console.log(err))

      let kpiResultDict: any = {};
      let kpiNameDict: any = {};
      kpis.forEach((kpiData: any) => {
        if (!kpiResultDict[kpiData.user_product_formulation_id]) {
          kpiResultDict[kpiData.user_product_formulation_id + ""] = [kpiData.user_product_kpi_lookup_result];
        } else {
          kpiResultDict[kpiData.user_product_formulation_id + ""].push(kpiData.user_product_kpi_lookup_result);
        }
        if (!kpiNameDict[kpiData.user_product_formulation_id]) {
          kpiNameDict[kpiData.user_product_formulation_id + ""] = [kpiData.name];
        } else {
          kpiNameDict[kpiData.user_product_formulation_id + ""].push(kpiData.name);
        }
      });
      productFormulationList = productFormulationList.map((productFormulation) => {
        productFormulation["tags"] = [];
        productFormulation["kpi_names"] = [];
        productFormulation["kpi_results"] = [];
        if (productFormulation.log_id) {
          productFormulation["tags"] = formulationTagDict[productFormulation.log_id + ""];
        }
        if (productFormulation.formulationId) {
          productFormulation["kpi_names"] = kpiNameDict[productFormulation.formulationId + ""];
          productFormulation["kpi_results"] = kpiResultDict[productFormulation.formulationId + ""]?.length > 0 ? kpiResultDict[productFormulation.formulationId + ""]?.filter(obj => obj !== null) : []
        }
        return productFormulation;
      })
      let nutrionalResultDict: any = {};
      if(productFormulationList.length){
        let [nutrionalDataRows]: any = await db.query(
          `select user_product_formulation_details.formulation_id, user_product_formulation_details.lab_sample_id, user_product_formulation_details.weight,lab_samples_validations.observation_inputs
          from user_product_formulation_details 
          left join lab_samples_validations on lab_samples_validations.lab_sample_id = user_product_formulation_details.lab_sample_id
          where user_product_formulation_details.lab_sample_id is not null and user_product_formulation_details.lab_sample_id!=0 and ${`formulation_id IN (${productFormulationList.map(val => val.formulationId)})` } `
        ).catch(err => console.log(err))

        
        let nutrionalDbRow: any = {};
        let nutrionalRow=[] ;
        let servingSize = 100;
        //console.log(nutrionalDataRows);
        nutrionalDataRows.forEach((nutrionalData: any) => {
          if(nutrionalData.observation_inputs){
            nutrionalDbRow = nutrionalData.observation_inputs.nutritional;  
            // initialize arr
            let localMap = _.cloneDeep(this.nutrionalMapTable);
            if(nutrionalResultDict[nutrionalData.formulation_id]) {
              nutrionalRow =  nutrionalResultDict[nutrionalData.formulation_id];
            }

            // calulate for each row
            let allNutrionData=[];
            localMap.forEach((nutrionData:any)=>{
              let prevVal = 0;
              if(nutrionalRow.length){
                let nt = nutrionalRow.filter(nt => { return nt["column"] === nutrionData["column"] });
                //console.log(nt);  
                if(nt && nt.length){ prevVal = nt[0]["value"];}
              }
             
              if(nutrionalDbRow && nutrionalDbRow[nutrionData["column"]] && nutrionalDbRow[nutrionData["column"]]>0 
                && nutrionalData.weight && nutrionalData.weight>0){               
                 nutrionData["value"] = (parseFloat(nutrionalData.weight)*parseFloat(nutrionalDbRow[nutrionData["column"]])) + prevVal;
              }
                // assign previous stored values nt
                allNutrionData.push(nutrionData);
              
            })
            nutrionalResultDict[nutrionalData.formulation_id] =  allNutrionData;
          }
          

        })
      }
      //console.log(nutrionalResultDict);

      productFormulationList = productFormulationList.map((productFormulation) => {

        if (productFormulation.formulationId && nutrionalResultDict[productFormulation.formulationId]) {
          productFormulation["nutrional_data"] = nutrionalResultDict[productFormulation.formulationId];
        }
        return productFormulation;
      })  

      let productFormulationOutput = []
      if (productFormulationList.length > 0) {
        productFormulationList.forEach((data: any) => {

          let index = productFormulationOutput.length > 0 && productFormulationOutput.findIndex(object => {
            return object.formulationId == data.formulationId;
          })
          let name = ''
          if (data.plantReplacementName) {
            name = data.plantReplacementName;
          } else {
            if (data.additiveName) {
              name = data.additiveName;

              if (data.additiveFoodCategoryName != null) {
                name += '[' + data.additiveFoodCategoryName + ']';
              }
              if (data.additiveFunctionalityName != null) {
                name += '[' + data.additiveFunctionalityName + ']';
              }
            } else {
              name = data.replacementGroupName;
            }
          }
          if (Number.isInteger(index) && index > -1) {
            if (data.plantReplacementName || data.additiveName || data.replacementGroupName) {

              if (data.weight !== null) {
                let numericValue = parseFloat(data.weight);

                let result = numericValue.toFixed(2);
                productFormulationOutput[index].replacement += ", " + `${name}` + ` ${result}`
              } else {
                productFormulationOutput[index].replacement += ", " + `${name}` + ` ${data.percentage}` + "%"
              }
            }
            productFormulationOutput[index].isReplacementGroupExist = data.replacementGroupName ? true : productFormulationOutput[index].isReplacementGroupExist;
            productFormulationOutput[index].isReplacementExist = data.plantReplacementName ? true : productFormulationOutput[index].isReplacementExist;
            productFormulationOutput[index].isNonReplacedAdditiveExist = data.additiveName ? true : productFormulationOutput[index].isNonReplacedAdditiveExist;
            productFormulationOutput[index].isBaseFormulationExist = data.baseFormulationName ? true : productFormulationOutput[index].isBaseFormulationExist;
            productFormulationOutput[index].formulationData.push(data);
          }
          else {
            let obj: { [k: string]: any } = {};
            let groupData = [data];
            //let name = data.plantReplacementName ? data.plantReplacementName : data.additiveName ? data.additiveName + ' [' + data.additiveFoodCategoryName+ ']' + ' [' + data.additiveFunctionalityName+ ']': data.replacementGroupName;

            if (data.weight !== null) {
              let numericValue = parseFloat(data.weight);

              let result = numericValue.toFixed(2);
              obj = {
                formulationName: data.formulationName,
                formulationId: data.formulationId,
                isReplacementGroupExist: !!data.replacementGroupName,
                isReplacementExist: !!data.plantReplacementName,
                isNonReplacedAdditiveExist: !!data.additiveName,
                createAt: data.createAt,
                worksFlowStatus: data.workflowStatus,
                objective: data.objective,
                servingSize: data.servingSize,
                formulationResult: data.formulationResult,
                tags: data.tags,
                kpi_names: data.kpi_names,
                kpi_results: data.kpi_results,
                replacement: name + " " + result,
                comment: data.comment ? data.comment : null,
                kpiData: kpis.filter(kp => {
                  return kp.user_product_formulation_id === data.formulationId
                }),
                formulationData: groupData,
                toggle: true,
                isBaseformulation: data.is_base_formulation,
                is_control_formulation: data.is_control_formulation,
                isBaseFormulationExist: !!data.baseFormulationName,
                createdBy: data.createdBy,
                total_weight: data.total_weight,
                approvedByUserId: data.approvedByUserId,
                preparedByUserId: data.preparedByUserId,
                conductedByUserId: data.conductedByUserId,
                preparationSteps: data.preparationSteps,
                inference: data.inference
              }
            } else {
              obj = {
                formulationName: data.formulationName,
                formulationId: data.formulationId,
                isReplacementGroupExist: !!data.replacementGroupName,
                isReplacementExist: !!data.plantReplacementName,
                isNonReplacedAdditiveExist: !!data.additiveName,
                createAt: data.createAt,
                worksFlowStatus: data.workflowStatus,
                objective: data.objective,
                servingSize: data.servingSize,
                formulationResult: data.formulationResult,
                tags: data.tags,
                kpi_names: data.kpi_names,
                kpi_results: data.kpi_results,
                replacement: name + " " + data.percentage + "%",
                comment: data.comment ? data.comment : null,
                kpiData: kpis.filter(kp => {
                  return kp.user_product_formulation_id === data.formulationId
                }),
                formulationData: groupData,
                toggle: false,
                isBaseformulation: data.is_base_formulation,
                is_control_formulation: data.is_control_formulation,
                isBaseFormulationExist: !!data.baseFormulationName,
                createdBy: data.createdBy,
                total_weight: data.total_weight,
                approvedByUserId: data.approvedByUserId,
                preparedByUserId: data.preparedByUserId,
                conductedByUserId: data.conductedByUserId,
                preparationSteps: data.preparationSteps,
                inference: data.inference
              }
            }
            productFormulationOutput.push(obj);
          }
        });

        productFormulationOutput.forEach((productFormulationOutputEl) => {
          productFormulationOutputEl.formulationData.sort((a, b) => {
            // Determine the key to sort by based on measurement_type
            const key = a.measurement_type === 'weight' ? 'weight' : 'percentage';

            // Convert weight/percentage to number for comparison
            const aValue = parseFloat(a[key]) || 0;
            const bValue = parseFloat(b[key]) || 0;
            // Sort in descending order
            return bValue - aValue;
          });
        });
      }

      function naturalSort(a, b, sortOrder = 'ASC') {
        const result = a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
        return sortOrder === 'DESC' ? -result : result;
      }

      if (sortKey == "formulation_name" && sortOrder) {
        productFormulationOutput.sort((a, b) => naturalSort(a.formulationName, b.formulationName, sortOrder));
      }

      return callback(false, 'PRODUCT0071', productFormulationOutput);

    } catch (error) {
      console.log(error)
      createLog(error, 'getFormulationForProduct', { "productId": productId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  public async updateProductFormulation(formulationId, userId: number, productId, data, callback: Function): Promise<any> {
    try {
      let error = false;

      console.log(formulationId, productId);
      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!formulationId) return callback(true, 'PRODUCT0069', null);

      let productFormulation = await this.productFormulation.findAll({
        where: {
          product_id: productId,
          formulation_id: formulationId
        }
      }).catch(err => console.log(err))

      productFormulation = JSON.parse(JSON.stringify(productFormulation));

      if (!productFormulation.length) return callback(true, 'PRODUCT0005', null);

      let checkIfFormuationNameExists = await this.productFormulation.findAll({
        where: {
          formulation_name: data.formulationName,
          product_id: productId,
          formulation_id: { [Op.ne]: formulationId }
        },
      }).catch(err => console.log(err))

      if (!checkIfFormuationNameExists) return callback(true, "PRODUCT0063", null);


      if (!updateFormulationName) return callback(true, 'PRODUCT0067', null);

      let updateProductFormulationLogObj: any = {}, productFormulationKPI;

     let previousFormulationIds =  await this.productformulationkpi.findAll({where:{ user_product_formulation_id: formulationId}});
     previousFormulationIds = JSON.parse(JSON.stringify(previousFormulationIds));
     let isAllKPiPass =  true;

      for (const val of data.formulationKPIData) {
        if(!val.user_product_kpi_lookup_result){
          isAllKPiPass =  false;
        }

        const kpisUpdate = await this.productformulationkpi.create({
          user_product_formulation_id: formulationId,
          user_product_kpi_id: val.user_product_kpi_id,
          user_product_variant_id: val.user_product_variant_id || "",
          user_product_kpi_lookup_id: val.user_product_kpi_lookup_id,
          user_product_kpi_lookup_value: val.user_product_kpi_lookup_value || '',
          user_product_kpi_lookup_result: val.user_product_kpi_lookup_result,
          observation_log: val.observation_log || '',
          is_tested_in_external_lab: val.is_tested_in_external_lab || 'n',
          created_by: userId,
          updated_by: userId
        })
      }

      let inference = data.inference.replace("The inference conforms with objective.", "");
      inference = inference.replace.replace("The inference  contradict the objective.", "");
      if(isAllKPiPass){
        inference = "The inference conforms with objective." + inference;
      }else{
        inference = "The inference  contradict the objective." + inference;
      }
      let updateFormulationName = await this.productFormulation.update({
        formulation_name: data.formulationName,
        prepared_by_user_id: data.preparedByUserId,
        conducted_by_user_id: data.conductedByUserId,
        prepration_steps: data.preparationSteps,
        objective: data.objective,
        inference: inference,
        approved_by_user_id: data.approvedByUserId,
        formulation_result: data.formulationResult,
        is_control_formulation: data.isControlFormulation,
        total_weight: data.total_weight,
        servingSize: data.servingSize,
        updated_by: userId,
        form_id: data.formId,
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      },
        {
          where: {
            product_id: productId,
            formulation_id: formulationId,
          }
        }).catch(err => console.log(err))

      
      if(previousFormulationIds.length>0)
      {
          for (const val of previousFormulationIds) {
            await this.productformulationkpi.destroy({ where: { id: val.id} }).catch(err => console.log(err));
          }
      }
     
      // const kpisUpdate = data.formulationKPIData.map(val => {
      //   return db.query(

      //     `
      //     UPDATE user_product_formulation_kpi SET user_product_variant_id=${val.user_product_variant_id || ""}, user_product_kpi_lookup_id=${val.user_product_kpi_lookup_id},user_product_kpi_lookup_value='${val.user_product_kpi_lookup_value || ''}',user_product_kpi_lookup_result=${val.user_product_kpi_lookup_result},observation_log='${val.observation_log || ''}',is_tested_in_external_lab='${val.is_tested_in_external_lab || 'n'}',updated_by=${userId},updated_at='${new Date().toISOString().replace('T', ' ').substring(0, 19)}' WHERE (id = ${val.id})
      //     `)


      // {user_product_kpi_lookup_id: val.user_product_kpi_lookup_id, user_product_kpi_lookup_value: val.user_product_kpi_lookup_value, user_product_kpi_lookup_result: val.user_product_kpi_lookup_result, updated_by: userId,
      // updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)},
      // {
      //   where: {
      //     [Op.and]: [
      //       {
      //         id: val.id
      //       },
      //     ],
      //   }
      // })
      //})
      //productFormulationKPI = await Promise.all(kpisUpdate).catch(err => console.log(err))

      let productFormulationLogDataObj: { [k: string]: any } = {};

      if (data.comment) {
        productFormulationLogDataObj.comment = data.comment;
      }

      const findProductFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_formulation_id: formulationId,
                status: 1,
              },
            ],
          },
        });

      if (findProductFormulationLog) {
        updateProductFormulationLogObj =
          await this.productformulationLogs.update({
            comment: data.comment ? data.comment : null,
            created_by: userId,
            updated_by: userId,
          },
            {
              where: {
                [Op.and]: [
                  {
                    user_product_id: productId,
                    user_product_formulation_id: formulationId,
                    status: 1,
                  },
                ],
              },
            },
          );
      }
      else {
        updateProductFormulationLogObj =
          await this.productformulationLogs.create({
            user_product_id: productId,
            user_product_formulation_id: formulationId,
            comment: data.comment ? data.comment : null,
            status: 1,
            created_by: userId,
            updated_by: userId,
          }).catch(err => console.log(err))
      }



    if(data.version && data.version.name){
            // Find the entry based on food_category_id
            const version = await this.lookupProductVersion.findOne({
              where: {
                food_category_id: data.foodCategoryId
              }
            });
            // Check if an entry exists
            if (version) {
              // Update the existing entry
              await this.lookupProductVersion.update(
                {
                  lookup_product_version_name: data.version.name,
                  lookup_product_version_code: data.version.code
                },
                {
                  where: {
                    food_category_id: data.foodCategoryId
                  }
                }
              );
            } else {
              // Create a new entry
              await this.lookupProductVersion.create({
                lookup_product_version_name: data.version.name,
                lookup_product_version_code: data.version.code,
                food_category_id: data.foodCategoryId,
                created_at: new Date(),
              });
            }
    }



      if (data.update) {
        await this.productFormulationDetails.destroy({
          where: {
            formulation_id: formulationId
          }
        }).catch(err => console.log(err))
      }

      const sampleIds = [];
      const formulationData = data.formulationData;

      Object.keys(formulationData).forEach((key) => {
        const data = (formulationData as any)[key]; // Cast to 'any' to bypass type checks
        if (typeof data === "object" && data !== null) {
          Object.values(data).forEach((item: any) => {
            if (item.sample_id !== undefined) {
              sampleIds.push(item.sample_id);
            }
          });
        }
      });
      let labSamplePriceObj = await this.labSamples.findAll({
        attributes: [ "id","avg_price"],
        where: { id:{ [Op.in]: sampleIds}}
      })
      labSamplePriceObj = JSON.parse(JSON.stringify(labSamplePriceObj));

      let productFormuationArray = [];
      if (data.formulationData && typeof data.formulationData === "object") {
        Object.entries(data.formulationData).forEach(([key, value]: any) => {

          Object.entries(value).length > 0 && Object.entries(value).forEach(([objKey, objValue]: any) => {
            let obj: { [k: string]: any } = {};
            const labSampleId = objValue.sample_id ? objValue.sample_id : 0;
            const weight = objValue.weight ? objValue.weight : null;
            let samplePrice = null;
            labSamplePriceObj.forEach((entry) => { if(entry.id === labSampleId) { samplePrice =entry.avg_price } });
            let labSamplePrice = samplePrice? parseFloat(samplePrice)*parseFloat(weight):null;
            if (key == "groupIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: formulationId,
                replacement_group_id: objKey ? parseInt(objKey) : 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };

            }
            if (key == "additivePlantReplacementIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: formulationId,
                replacement_group_id: 0,
                additives_plant_replacement_id: objKey ? parseInt(objKey) : 0,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };

            }
            if (key == "userProductadditiveIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: formulationId,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "additiveProductIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: formulationId,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                additive_id: objValue.additiveId,
                weight: weight,
                lab_sample_id: labSampleId,
                lab_sample_price: labSamplePrice? labSamplePrice: null,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "baseProductFormulationIds" && objKey != null) {
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: formulationId,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: 0,
                base_formulation_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            productFormuationArray.push(obj);
          })
        });

        let updatingFormulationDetails = await this.productFormulationDetails.bulkCreate(productFormuationArray);

        if (!updatingFormulationDetails) return callback(true, 'PRODUCT0052', null);
        return callback(false, 'PRODUCT0068', { updatingFormulationDetails, comment: updateProductFormulationLogObj.comment });

      } else {
        return callback(true, "PRODUCT0077", null);
      }

    } catch (error) {
      createLog(error, 'updateProductFormulation', { "productId": productId, "data": data, "groupId": formulationId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  // updateFormulationStatus
  public async updateProductFormulationStatus(formulationId, userId: number, productId, data, callback: Function): Promise<any> {

    try {

      let updateFormulation = await this.productFormulation.update(data,
        {
          where: {
            product_id: productId,
            formulation_id: formulationId,
          }
        }).catch(err => console.log(err))

      if (!updateFormulation) return callback(true, 'PRODUCT0067', null);


      return callback(false,'PRODUCT0068', { "productId": productId, "data": data, "groupId": formulationId });
    } catch (error) {
      createLog(error, "updateFormulation",{ "productId": productId, "data": data, "groupId": formulationId }, "productsModel");

      return callback(true, error);
    }
  }

  public async updateBulkProductFormulation(userId: number, formulationId, productId, data, callback: Function): Promise<any> {
    try {
      let updateFormulation = await this.productFormulation.update(data,
        {
          where: {
            product_id: productId,
            formulation_id:formulationId,
          }
        }).catch(err => console.log(err))

      if (!updateFormulation) return callback(true, 'PRODUCT0067', null);

      return callback(false,'PRODUCT0068', { "formulation": formulationId, "data": data });
    } catch (error) {
      createLog(error, "updateFormulation",{ "formulation": formulationId, "data": data}, "productsModel");

      return callback(true, error);
    }
  }

  // productFormulationService.ts
  public async updateBulkFormulationDetails(userId: number, formulationId: number, productId: number, details: any[], callback: Function): Promise<any> {
    try {
        for (const detail of details) {
            const updateObject: any = {
                updated_by: userId,
                updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
            };

            if (detail.weight) {
                updateObject.weight = detail.weight;
            }

            if (detail.percentage) {
                updateObject.percentage = detail.percentage;
            }

            await this.productFormulationDetails.update(updateObject, {
              where: {
                  formulation_id: formulationId,
                  [Op.or]: [
                      { user_product_additives_id: detail.ingredient_id },
                      { additives_plant_replacement_id: detail.ingredient_id }
                  ]
              }
          }).catch(err => console.log(err));
        }
        return callback(false, 'PRODUCT0068', null);
    } catch (error) {
        createLog(error, "updateBulkFormulationDetails", { formulationId, details }, "productFormulationService");
        return callback(true, 'ERROR', error);
    }
}
  public async updateBulkFormulationKpi(userId:number, formulationId, productId, data, callback:Function): Promise<any> {
    try {
      let previousFormulationIds =  await this.productformulationkpi.findAll({where:{ user_product_formulation_id: formulationId}});
     previousFormulationIds = JSON.parse(JSON.stringify(previousFormulationIds));

      for (const val of data) {
        const kpisUpdate = await this.productformulationkpi.create(val).catch(err => console.log(err));
      }

      
      if(previousFormulationIds.length>0)
      {
          for (const val of previousFormulationIds) {
            await this.productformulationkpi.destroy({ where: { id: val.id} }).catch(err => console.log(err));
          }
      }

      return callback(false,'PRODUCT0068', { "formulation": formulationId, "data": data });
    } catch (error) {
      createLog(error, "updateFormulation",{ "formulation": formulationId, "data": data}, "productsModel");

      return callback(true, error);
    }
  }

  public async deleteProductFormulations(formulationId, productId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!formulationId) return callback(true, 'PRODUCT0069', null);

      let formulationeGroup = await this.productFormulation.findAll({
        where: {
          [Op.and]: {
            formulation_id: formulationId,
            product_id: productId
          }
        }
      });

      if (!formulationeGroup) return callback(true, 'PRODUCT0069', null);

      let formulationGroupDetails = await this.productFormulationDetails.findAll({
        where: {
          formulation_id: formulationId
        }
      })

      if (!formulationGroupDetails) return callback(true, 'PRODUCT0069', null);

      // await this.productFormulationDetails.destroy({
      //   where: {
      //     formulation_id: formulationId
      //   }
      // }).catch(err => console.log(err));

      // console.log(formulationId, productId);
      // await this.productformulationLogs.destroy({
      //   where: {
      //     user_product_formulation_id: formulationId,
      //     user_product_id: productId
      //   }
      // }).catch(err => console.log(err));

      // this.productFormulationLogsFiles.destroy({
      //   where: {
      //     user_product_formulation_log_id: formulationId
      //   }
      // }).catch(err => console.log(err))

      // this.productFormulationLogsTags.destroy({
      //   where: {
      //     user_product_formulation_log_id: formulationId
      //   }
      // }).catch(err => console.log(err))

      await this.productFormulation.update({
        status: 0
      }, {
        where: {
          [Op.and]: {
            formulation_id: formulationId,
            product_id: productId
          }
        }
      }).catch(err => console.log(err))

      return callback(false, 'PRODUCT0085', 'Successfull');

    } catch (error) {
      createLog(error, 'deleteProductFormulation', { "productId": productId, "formulationId": formulationId }, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }

  public async createDuplicateFormulation(productId, formulationIds: number[], userId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      const productFormulations = await this.productFormulation.findAll({
        where: {
          [Op.and]: [
            {
              formulation_id: { [Op.in]: formulationIds },
              product_id: productId,
            },
          ],
        },
        include: [
          {
            model: this.productFormulationDetails,
            as: "productFormulationDetails",
            required: false,
          },
          {
            model: this.productformulationkpi,
            as: "productformulationkpi",
            required: false,
          },
        ],
      });
      const duplicateFormulationArray = [];
      for (let i = 0; i < productFormulations.length; i++) {
        const productFormulation = JSON.parse(JSON.stringify(productFormulations[i]));
        delete productFormulation.formulation_id;
        productFormulation.created_by = userId;
        productFormulation.updated_by = userId;
        productFormulation.created_at = moment(new Date()).format("YYYY-MM-DD HH:mm:ss");
        productFormulation.updated_at = moment(new Date()).format("YYYY-MM-DD HH:mm:ss");
        productFormulation.workflow_status = "Draft";
        productFormulation.formulation_name = `duplicateOf${productFormulation.formulation_name}`;

        productFormulation.formulation_result = null;
        productFormulation.objective = null;
        productFormulation.inference = "";
        productFormulation.prepared_by_user_id = null;
        productFormulation.conducted_by_user_id = null;
        productFormulation.approved_by_user_id = null;

        let newProductFormulation = await this.productFormulation.create(productFormulation);
        const productFormulationDetails = productFormulation.productFormulationDetails.map((productFormulationDetail) => {
          delete productFormulationDetail.id;
          productFormulationDetail.formulation_id = newProductFormulation.formulation_id;
          return productFormulationDetail;
        });
        const newProductFormulationDetails = await this.productFormulationDetails.bulkCreate(productFormulationDetails);
        duplicateFormulationArray.push({
          ...JSON.parse(JSON.stringify(newProductFormulation)),
          productFormulationDetails: newProductFormulationDetails
        })



        const productformulationkpi = productFormulation.productformulationkpi.map((productformulationkpi) => {
          delete productformulationkpi.id;
          //delete productformulationkpi.user_product_kpi_lookup_value;
          //delete productformulationkpi.user_product_kpi_lookup_result;
          delete productformulationkpi.observation_log;
          productformulationkpi.user_product_formulation_id = newProductFormulation.formulation_id;
          return productformulationkpi;
        });
        const newProductformulationkpi = await this.productformulationkpi.bulkCreate(productformulationkpi);
        duplicateFormulationArray.push({
          ...JSON.parse(JSON.stringify(newProductformulationkpi)),
          productformulationkpi: newProductformulationkpi
        })
      }
      if (!duplicateFormulationArray.length) return callback(true, 'PRODUCT0092', null);
      if (duplicateFormulationArray.length > 0) {
        return callback(false, "PRODUCT0090", {
          formulationData: duplicateFormulationArray,
        });
      }
    } catch (error) {
      return callback(true, "GEN0004", "null");
    }
  }

  public async AddProductFormulationLog(formulationData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let productFormulationLogObj: any = {};

      const productFormulation = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationData.formulationId,
          product_id: formulationData.productId,
        },
      }).catch(err => console.log(err));

      const productFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: formulationData.productId,
                user_product_formulation_id: formulationData.formulationId,
                status: formulationData.status,
              },
            ],
          },
        }).catch(err => console.log(err))

      if (!productFormulation) {
        error = !productFormulation;
      } else if (productFormulationLog) {
        error = true;
      } else {

        productFormulationLogObj = await this.productformulationLogs.create({
          user_product_id: formulationData.productId,
          user_product_formulation_id: formulationData.formulationId,
          comment: formulationData.comment ? formulationData.comment : null,
          status: formulationData.status,
          created_by: userId,
          updated_by: userId,
        }).catch(err => console.log(err))
      }

      return callback(
        error,
        productFormulationLogObj,
        !productFormulation
          ? "PRODUCT0062"
          : productFormulationLog
            ? "PRODUCT0006"
            : "PRODUCT0061"
      );
    } catch (error) {
      console.log(error);
      createLog(error, 'AddProductFormulationLog', { "formulationData": formulationData }, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }
  public async saveDataForFormulationFilesAndTags(formulationLogId: number, files: Array<any>, tags: string[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductFormulation(files);
        await this.saveTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
          if (error) {
            return callback(true, null, "GEN0004");
          } else {
            return callback(false, data, code);
          }
        }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductFormulation(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (formulationLogId && tags.length > 0) {
          await this.saveTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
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
      createLog(error, 'saveDataForFormulationFilesAndTags', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async saveTagsForProductFormulation(formulationLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      const findLogTag = await this.productFormulationLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_formulation_log_id: formulationLogId,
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
        user_product_formulation_log_id: formulationLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productFormulationLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0080");
    } catch (error) {
      createLog(error, 'saveTagsForProductFormulation', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async saveFilesDataForProductFormulation(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0080");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductFormulation', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateProductFormulationLogs(formulationLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let updateProductFormulationLogObj: any = {};

      const findProductFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: formulationLogData.id,
                user_product_id: formulationLogData.productId,
                user_product_formulation_id:
                  formulationLogData.formulationId,
                status: 1,
              },
            ],
          },
        });

      const findProductFormulation =
        await this.productFormulation.findOne({
          where: {
            [Op.and]: [
              {
                formulation_id: formulationLogData.formulationId,
                product_id: formulationLogData.productId,
              },
            ],
          },
        }).catch(err => console.log(err))
      if (!findProductFormulationLog) {
        error = !findProductFormulationLog;
      } else if (!findProductFormulation) {
        error = !findProductFormulation;
      } else {
        let productFormulationLogDataObj: { [k: string]: any } = {};

        productFormulationLogDataObj.comment = formulationLogData.comment ? formulationLogData.comment : null;
        updateProductFormulationLogObj =
          await this.productformulationLogs.update(
            productFormulationLogDataObj,
            {
              where: {
                [Op.and]: [
                  {
                    id: formulationLogData.id,
                    user_product_id: formulationLogData.productId,
                    user_product_formulation_id:
                      formulationLogData.formulationId,
                    status: 1,
                    updated_by: userId
                    // updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
                  },
                ],
              },
            }
          );

      }
      return callback(
        error,
        updateProductFormulationLogObj,
        !findProductFormulationLog
          ? "PRODUCT0081"
          : !findProductFormulation
            ? "PRODUCT0069"
            : "PRODUCT0082"
      );
    } catch (error) {
      createLog(error, 'updateProductFormulationLogs', {
        "formulationLogData": formulationLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async updateDataForFormulationFilesAndTags(formulationLogId: number, files: Array<any>, tags: string[], fileIds: number[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductFormulation(files);
        await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
        await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
          if (error) {
            return callback(true, null, "GEN0004");
          } else {
            return callback(false, data, code);
          }
        }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
          await this.updateFilesDataForProductFormulation(files, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (formulationLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductFormulation(files, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (formulationLogId && tags.length > 0) {
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (fileIds.length > 0 && formulationLogId && tags.length === 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else if (formulationLogId && tags.length === 0) {
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
          );
        } else {
          return callback(false, null, "PRODUCT0082");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForFormulationFilesAndTags', {
        "formulationGroupLogId": formulationLogId,
        "fileIds": fileIds,
        "tags": tags,
        "files": files
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForProductFormulation(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductFormulation', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async deleteProductFormulationFilesOnUpdate(formulationLogId: number, fileIds: number[], callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_formulation_log_id: formulationLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'deleteProductFormulationFilesOnUpdate', {
        "formulationLogId": formulationLogId,
        "fileIds": fileIds
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateTagsForProductFormulation(formulationLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      await this.productFormulationLogsTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_formulation_log_id: formulationLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productFormulationLogsTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_formulation_log_id: formulationLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productFormulationLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_formulation_log_id: formulationLogId,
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
        user_product_formulation_log_id: formulationLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productFormulationLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'updateTagsForProductFormulation', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async getProductFormulationDetailById(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      const productKPIData = await this.productFormulation.findOne({
        where: { formulation_id: id },
      });

      let [kpis]: any = await db.query(
        `SELECT up.id, up.user_product_formulation_id, up.user_product_kpi_id, up.user_product_variant_id, up.user_product_kpi_lookup_id,  ukp.kpi_value as user_product_kpi_lookup_value, up.observation_log, up.is_tested_in_external_lab, up.created_at, up.user_product_kpi_lookup_result, up.updated_at, up.updated_by, up.created_by, u.name, u.is_quantify FROM user_product_formulation_kpi up JOIN user_product_kpi_lookup u ON up.user_product_kpi_lookup_id = u.id left join user_product_kpi ukp on ukp.id  = up.user_product_kpi_id where up.user_product_formulation_id = ${id} `
      ).catch(err => console.log(err))
      //   let productKPIData = JSON.parse(JSON.stringify(results));
      if (productKPIData === null) {
        check = true;
      }
      return callback(check, { formulationDataForProduct: productKPIData, kpis }, "PRODUCT0071")

    } catch (error) {
      return callback(true, error, "GEN0004")
    }
  }

  public async getProductFormulationLogDetails(productId: number, formulationId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let getProductFormulationData: any;

      const productFormulation =
        await this.productFormulation.findOne({
          where: {
            [Op.and]: [
              {
                formulation_id: formulationId,
                product_id: productId,
              },
            ],
          },
        }).catch(err => console.log(err))

      if (!productFormulation) {
        error = !productFormulation;
      } else {
        getProductFormulationData = await this.productformulationLogs.findOne({
          attributes: [
            "id",
            ["user_product_id", "userProductId"],
            ["user_product_formulation_id", "userProductFormulationId"],
            "comment",
            "status",
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
          ],
          where: {
            user_product_id: productId,
            user_product_formulation_id: formulationId,
            status: 1,
          },
          include: [
            {
              model: this.productFormulationLogsFiles,
              as: "productFormulationLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productFormulationLogsTags,
              as: "productFormulationLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        }).catch(err => console.log(err))
        console.log(getProductFormulationData);
      }

      return callback(
        error,
        getProductFormulationData,
        !productFormulation
          ? "PRODUCT0078"
          : "PRODUCT0079"
      );
    } catch (error) {
      createLog(error, 'getProductFormulationLogDetails', {
        "productId": productId,
        "formulationId": formulationId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async getUniqueFormulationLogTags(callback: Function): Promise<any> {
    try {
      const uniqueTags = await this.productFormulationLogsTags.findAll({
        where: { status: 1 },
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],
      });
      const tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
            return data.tag;
          })
          : [];
      return callback(false, tags, "PRODUCT0084");
    } catch (error) {
      createLog(error, 'getUniqueReplacementLogTags', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async getProductFormulationDailyReport(userCondition, callback: Function): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};
      //let userWhereCondition: { [k: string]: any } = {};

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const startOfYesterday = moment().subtract(1, 'days').startOf('day').format('YYYY:MM:DD 00:00:00');
      const endOfYesterday = moment().subtract(1, 'days').endOf('day').format('YYYY:MM:DD 23:59:59');


      let dateRange;

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        dateRange = Sequelize.literal(`(productFormulation.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND productFormulation.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
      }
      else {
        dateRange = Sequelize.literal(`(productFormulation.created_at >= '${startOfYesterday}' AND productFormulation.created_at <= '${endOfYesterday}')`)
      };

      condition.attributes = [
        ["percentage", "percentage"],
        ["replacement_group_id", "replacementGroupId"],
        ["additives_plant_replacement_id", "additivePlantReplacementId"],
        ["user_product_additives_id", "userProductAdditiveId"],
        [Sequelize.literal('DATE_FORMAT(`productFormulation`.`created_at`, "%Y-%m-%d")'), 'createdAt'],
        [Sequelize.col("productFormulation.product_id"), "productId"],
        [Sequelize.col("productFormulation.formulation_id"), "formulationId"],
        [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
        [Sequelize.col("productFormulation->formulationProductName.product_name"), "productName"],
        [Sequelize.literal("CONCAT(`productFormulation->formulationCreatedBy`.`first_name`, ' ', `productFormulation->formulationCreatedBy`.`last_name`)"), 'userName'],
        [Sequelize.col("productFormulation->formulationCreatedBy.email"), "userEmail"],
        [Sequelize.col("productFormulation->formulationUserProfile.phone"), "phones"],
        [Sequelize.col("additiveReplacementGroup.group_name"), "replacementGroupName"],
        [Sequelize.col("productAdditives.additive_name"), "additiveName"],
        [Sequelize.col("additivesPlantReplacements1->plantExtractions->plant.name"), "additivePlantName"],

      ];

      condition.where = {
        [Op.and]: [
          {
            "$productFormulation.status$": 1,
          },
          dateRange
        ]
      };
      // if (Object.keys(userWhereCondition)) {
      //   condition.where = {
      //     ...condition.where,
      //     ...userWhereCondition
      //   };
      // };


      condition.include = [
        {
          model: this.productFormulation,
          as: "productFormulation",
          attributes: [],
          required: false,
          include: [
            {
              model: this.product,
              as: "formulationProductName",
              attributes: [],
              required: false
            },
            {
              model: this.users,
              as: "formulationCreatedBy",
              attributes: [],
              required: false
            },
            {
              model: this.usersProfiles,
              as: "formulationUserProfile",
              attributes: [],
              required: false
            },
          ]
        },
        {
          model: this.additivesPlantReplacements,
          as: "additivesPlantReplacements1",
          attributes: [],
          required: false,
          include: [
            {
              model: this.plantsExtraction,
              as: "plantExtractions",
              attributes: [],
              required: false,
              include: [
                {
                  model: this.plants,
                  as: "plant",
                  attributes: [],
                  required: false
                },
              ]
            },
          ]
        },
        {
          model: this.additiveReplacementGroup,
          as: "additiveReplacementGroup",
          attributes: [],
          required: false
        },
        {
          model: this.productAdditives,
          as: "productAdditives",
          attributes: [],
          required: false
        },
      ];


      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      }

      let formulationData = await this.productFormulationDetails.findAll(condition).catch(err => console.log(err));

      formulationData = JSON.parse(JSON.stringify(formulationData));

      let totalResultCount;

      if (userCondition) {
        if (condition.offset) delete condition.offset;
        if (condition.limit) delete condition.limit;
        dateRange = Sequelize.literal(`(created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)

        totalResultCount = await this.productFormulation.count({ where: { [Op.and]: [{ status: IS_ACTIVE }, dateRange] } }).catch(err => console.log(err))
      };

      let formatedData: { [k: string]: any } = {};

      formulationData && formulationData.length && formulationData.forEach((formulation: any) => {
        let replacement = '';
        if (!formatedData[parseInt(formulation.formulationId)]) {
          if (formulation.replacementGroupName) {
            replacement += formulation.replacementGroupName + " " + formulation.percentage + " " + "%";
          };

          if (formulation.additiveName) {
            replacement += formulation.additiveName + " " + formulation.percentage + " " + "%";
          };

          if (formulation.additivePlantName) {
            replacement += formulation.additivePlantName + " " + formulation.percentage + " " + "%";
          };

          formatedData[formulation.formulationId] = {
            formulationId: formulation.formulationId,
            productId: formulation.productId,
            replacementGroupId: formulation.replacementGroupId,
            additivePlantReplacementId: formulation.additivePlantReplacementId,
            userProductAdditiveId: formulation.userProductAdditiveId,
            formulationName: formulation.formulationName,
            productName: formulation.productName,
            userName: formulation.userName,
            userEmail: formulation.userEmail,
            phones: formulation.phones,
            replacement: replacement,
            createdAt: formulation.createdAt
          };
        } else {

          if (formulation.replacementGroupName) {
            replacement += formulation.replacementGroupName + " " + formulation.percentage + " " + "%";
          };

          if (formulation.additiveName) {
            replacement += formulation.additiveName + " " + formulation.percentage + " " + "%";
          };

          if (formulation.additivePlantName) {
            replacement += formulation.additivePlantName + " " + formulation.percentage + " " + "%";
          };

          if (formatedData[parseInt(formulation.formulationId)].replacement !== null) {
            formatedData[parseInt(formulation.formulationId)].replacement += " " + replacement;
          }
        }
      });


      let responseSet = {
        totalResultCount: totalResultCount ? totalResultCount : 0,
        formulationData: Object.values(formatedData)
      };

      return callback(false, responseSet);

    } catch (error) {
      createLog(error, 'getProductFormulationDailyReport', null, "productsModel");
      return null;
    }
  }

  public async addWorkflowStatusForProductFormulation(productId: number, formulationId: number, userId: number, data, callback: Function): Promise<any> {
    try {
      let productFormulationWorkflowLogObj: any = {};
      let previousWorkflowStatus = "Draft";
      const productFormulation = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationId,
          product_id: productId,
          status: 1
        },
        include: [
          {
            model: this.productformulationkpi,
            attributes: ["user_product_kpi_lookup_id", "user_product_kpi_lookup_value", "user_product_kpi_lookup_result", "observation_log"],
            as: "productformulationkpi",
            required: false,
            include: [
              {
                model: this.productKpiLookup,
                attributes: ["id", "is_quantify"],
                as: "productKpiLookup",
                required: false,
              }]
          }
        ]
      })
      if (!productFormulation) {
        return callback(true, null, 'PRODUCT0062');
      }

      let previousStatusData = await this.productformulationWorkflowLogs.findAll({
        attributes: [
          ["workflow_status", "last_Status"],
        ],
        where: {
          user_product_formulation_id: formulationId
        },
        order: [['created_at', 'DESC']]
      })
      previousStatusData = JSON.parse(JSON.stringify(previousStatusData));

      if (previousStatusData.length > 0) {
        previousWorkflowStatus = previousStatusData[0]['last_Status']
      }
      const { prepration_steps, inference } = productFormulation;

      if ((previousWorkflowStatus == "Approved") && data.workflowStatus == "documentation_complete") {

        if (!prepration_steps) {
          return callback(true, null, 'PRODUCT00136')
        } else if (!inference) {
          return callback(true, null, 'PRODUCT00137')
        }

        for (let i = 0; i < (productFormulation.productformulationkpi).length; i++) {
          const { observation_log } = productFormulation.productformulationkpi[i];
          const { is_quantify } = productFormulation.productformulationkpi[i].productKpiLookup;
          if (is_quantify && !(observation_log)) {
            return callback(true, null, 'PRODUCT00138')
          }
        }

      }
      productFormulationWorkflowLogObj = await this.productformulationWorkflowLogs.create({
        user_product_formulation_id: formulationId,
        comment: data.comment,
        workflow_status: data.workflowStatus,
        previous_workflow_status: previousWorkflowStatus ? previousWorkflowStatus : null,
        created_by: userId,
        created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        updated_by: userId,
        updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
      })
      let updateFormulation = await this.productFormulation.update({
        workflow_status: productFormulationWorkflowLogObj.workflow_status,
        updated_by: userId,
        updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
      },
        {
          where: {
            product_id: productId,
            formulation_id: formulationId,
          }
        })

      if (!updateFormulation) return callback(true, null, 'PRODUCT0067');

      const [results] = await db.query(
        `SELECT up.id, up.user_product_id, up.team_member_role_id, up.user_id, up.created_at, up.updated_at, up.updated_by, up.created_by, u.first_name, u.last_name, u.email FROM user_product_team_members up JOIN users u ON up.user_id = u.id ${productId ? `where up.user_product_id = ${productId}` : ''}`
      );
      let productTeamMembersData = JSON.parse(JSON.stringify(results));
      let teamLeadProfile = productTeamMembersData.find(productTeamMember => productTeamMember.user_id === userId);
      let teamLeadName = (teamLeadProfile.first_name || '') + ' ' + (teamLeadProfile.last_name || '');
      let formulationName = productFormulation.formulation_name;
      const product = await this.product.findOne({
        where: {
          id: productId,
          status: 1
        },
      }).catch(err => console.log(err));
      let productName = product.product_name;

      // productTeamMembersData
      let subjectKeys: { [key: string]: any } = {};
      let templateKeys: { [key: string]: any } = {
        PRODUCTFORMULATIONLINK: `${process.env.FE_APP_NAME +
          'productFormulationLog/' +
          productId + '/' +
          formulationId
          }`,
        TEAMLEADNAME: teamLeadName,
        PRODUCTNAME: productName,
        FORMULATIONNAME: formulationName,
        NEWSTATUS: data.workflowStatus,
        COMMENT:  data.comment
      };
      
     if(data.comment || data.workflowStatus=='documentation_resolved'){
        productTeamMembersData.forEach((productTeamMember: any) => {
          emailTemplate.sendEmailTemplate(
            process.env.FORMULATION_WORKFLOW_STATUS_UPDATE_TEMPLATE_ID,
            productTeamMember.email,
            subjectKeys,
            {
              ...templateKeys,
              NAME: (productTeamMember.first_name || '') + ' ' + (productTeamMember.last_name || ''),
            },
            () => { }
          );
        });
      }
      

      const newData = JSON.parse(JSON.stringify(productFormulationWorkflowLogObj));
      const formulationWorkflowDetail = { ...newData, formulationName, productName }
      return callback(
        false,
        formulationWorkflowDetail,
        "PRODUCT00115"
      );
    } catch (error) {
      createLog(error, 'AddProductFormulationWorkflowLog', { "data": data }, "productsModel");
      return callback(true, null, 'GEN0004');
    }
  }

  public async fetchWorkflowStatusLogForProductFormulation(formulationId: number, workflowLogId: number, callback: Function): Promise<any> {
    try {
      const productFormulation = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationId,
        },
      }).catch(err => console.log(err));

      const workflowLogData = await this.productformulationWorkflowLogs.findOne({
        where: {
          user_product_formulation_id: formulationId,
        },
      }).catch(err => console.log(err))

      if (!productFormulation) {
        return callback(true, null, "PRODUCT0081");
      }

      if (workflowLogData) {
        return callback(false, workflowLogData, "PRODUCT00116");
      } else {
        return callback(true, null, "PRODUCT00117");
      }

    } catch (error) {
      createLog(error, 'getworkflowLog', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getCharakaProductFormulationDailyReport(userCondition, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let countCondition: { [k: string]: any } = {};
      let mvpCondition: { [k: string]: any } = {};
      //let userWhereCondition: { [k: string]: any } = {};

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 0, 0, 0);
      const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59);
      let dateRange;

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        dateRange = {
          [Op.gte]:
            moment(new Date(+userCondition.startDate)).format(
              "YYYY-MM-DD"
            ) + " 00:00:00",
          [Op.lte]:
            moment(new Date(+userCondition.endDate)).format(
              "YYYY-MM-DD"
            ) + " 23:59:59",
        }
      }
      else {
        dateRange = {
          [Op.gte]: yesterdayStart,
          [Op.lte]: yesterdayEnd
        }
      };

      condition.attributes = [
        [Sequelize.col("formulationProductName.id"), "productId"],
        [Sequelize.col("user_product_formulations.formulation_id"), "formulationId"],
        [Sequelize.col("user_product_formulations.formulation_name"), "formulationName"],
        [Sequelize.col("user_product_formulations.created_by"), "formulationCreatedById"],
        [Sequelize.fn('MAX', Sequelize.col("user_product_formulations.updated_at")), "formulationUpdatedAt"],
        [Sequelize.col("formulationProductName.product_name"), "productName"],
        [Sequelize.col("formulationProductName.created_at"), "productCreatedOn"],
        [Sequelize.literal("CONCAT(`formulationProductName->product_users`.`first_name`, ' ', `formulationProductName->product_users`.`last_name`)"), 'productCreatedBy'],
        [Sequelize.fn('COUNT', Sequelize.col("user_product_formulations.formulation_id")), "numberOfFormulation"],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN workflow_status = "Draft" THEN 1 END')), 'DraftCount'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN workflow_status = "Approved" THEN 1 END')), 'ApprovedCount'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN workflow_status = "Rejected" THEN 1 END')), 'RejectedCount'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN workflow_status = "documentation_complete" THEN 1 END')), 'documentation_completeCount'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN workflow_status = "trial_complete" THEN 1 END')), 'trial_completeCount'],],    

        countCondition.attributes = [
          [Sequelize.col("formulationProductName.id"), "productId"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("priKpi.id"))), "totalPrimaryKpi"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("secKpi.id"))), "totalSecondaryKpi"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("tertKpi.id"))), "totalTertiaryKpi"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("priKpi->primaryKpi.user_product_kpi_lookup_id"))), "passPrimaryKpi"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("secKpi->secondaryKpi.user_product_kpi_lookup_id"))), "passSecondaryKpi"],
          [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("tertKpi->tertiaryKpi.user_product_kpi_lookup_id"))), "passTertiaryKpi"]],  
         
        mvpCondition.attributes = [
            [Sequelize.col("formulationProductName.id"), "productId"],
            [Sequelize.col("user_product_formulations.formulation_id"), "formulationId"],
            [Sequelize.col("user_product_formulations.formulation_name"), "formulationName"],
            [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("productSensorykpi.id"))), "totalProductKpi"],
            [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("priKpi.user_product_id"))), "totalProductSensoryKpi"],
            [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT',Sequelize.col("productformulationkpi.id"))), 'totalPassKpi']],   

        condition.where = {
          [Op.and]: [
            {
              "$user_product_formulations.status$": 1,
              "$user_product_formulations.created_at$": dateRange,
              "$user_product_formulations.is_base_formulation$": 0,
            },
            {
              [Op.or]: [
                {
                  "$formulationProductName.is_test$": 0
                },
                {
                  "$formulationProductName.is_test$": null
                }
              ]
            }
          ]
        };
      
      if (userCondition.productName) {
        condition.where['$formulationProductName.product_name$'] = {
          [Op.like]: `%${userCondition.productName}%`,
        };
      }

      countCondition.where = condition.where ;
      mvpCondition.where = condition.where ;
      condition.include = [
        {
          model: this.product,
          as: "formulationProductName",
          attributes: [],
          required: false,
          include: [
            {
              model: this.users,
              as: "product_users",
              attributes: [],
              required: false
            },
          ]
        },               
      ];

      countCondition.include = [
        {
          model: this.product,
          as: "formulationProductName",
          attributes: [],
          required: false,
          include: [
            {
              model: this.users,
              as: "product_users",
              attributes: [],
              required: false
            },
          ]
        },
        {
          model: this.userProductKpi,
          as: "priKpi",
          attributes: [],
          on: {
            [Op.and]: [
             Sequelize.where(Sequelize.col("priKpi.user_product_id"), "=", Sequelize.col("user_product_formulations.product_id")),
             Sequelize.where(Sequelize.col("priKpi.kpi_level"), "=", Sequelize.literal("0"))
            ]
          },
          include: [
            {
              model: this.productformulationkpi,
              as: "primaryKpi",
              attributes: [],
              on: {
                [Op.and]: [
                 Sequelize.where(Sequelize.col("priKpi->primaryKpi.user_product_kpi_id"), "=", Sequelize.col("priKpi.id")),
                 Sequelize.where(Sequelize.col("priKpi->primaryKpi.user_product_kpi_lookup_result"), "=", Sequelize.literal("1"))
                ]
              },
            }
          ]
          
        },
        {
          model: this.userProductKpi,
          as: "secKpi",
          attributes: [],
          on: {
            [Op.and]: [
             Sequelize.where(Sequelize.col("secKpi.user_product_id"), "=", Sequelize.col("user_product_formulations.product_id")),
             Sequelize.where(Sequelize.col("secKpi.kpi_level"), "=", Sequelize.literal("1"))
            ]
          },
          include: [
            {
              model: this.productformulationkpi,
              as: "secondaryKpi",
              attributes: [],
              on: {
                [Op.and]: [
                 Sequelize.where(Sequelize.col("secKpi->secondaryKpi.user_product_kpi_id"), "=", Sequelize.col("secKpi.id")),
                 Sequelize.where(Sequelize.col("secKpi->secondaryKpi.user_product_kpi_lookup_result"), "=", Sequelize.literal("1"))
                ]
              },
            }
          ]          
          
        },
        {
          model: this.userProductKpi,
          as: "tertKpi",
          attributes: [],
          on: {
            [Op.and]: [
             Sequelize.where(Sequelize.col("tertKpi.user_product_id"), "=", Sequelize.col("user_product_formulations.product_id")),
             Sequelize.where(Sequelize.col("tertKpi.kpi_level"), "=", Sequelize.literal("2"))
            ]
          },
          include: [
            {
              model: this.productformulationkpi,
              as: "tertiaryKpi",
              attributes: [],
              on: {
                [Op.and]: [
                 Sequelize.where(Sequelize.col("tertKpi->tertiaryKpi.user_product_kpi_id"), "=", Sequelize.col("tertKpi.id")),
                 Sequelize.where(Sequelize.col("tertKpi->tertiaryKpi.user_product_kpi_lookup_result"), "=", Sequelize.literal("1"))
                ]
              },
            }
          ]  
          
        },                
      ];

      mvpCondition.include = [
        {
          model: this.product,
          as: "formulationProductName",
          attributes: [],
          required: false,
        }, 
        {
          model: this.userProductKpi,
          as: "priKpi",
          attributes: [],
          required: false,
          on: {
            [Op.and]: [
             Sequelize.where(Sequelize.col("user_product_formulations.product_id"), "=", Sequelize.col("priKpi.user_product_id")),
             Sequelize.where(Sequelize.col("priKpi.user_product_variant_id"), "=", Sequelize.literal("NULL"))
            ]
          }          
        },    
        {
          model: this.productformulationkpi,
          as: "productformulationkpi",
          attributes: [],
          required: false,
          on: {
            [Op.and]: [
             Sequelize.where(Sequelize.col("productformulationkpi.user_product_formulation_id"), "=", Sequelize.col("user_product_formulations.formulation_id")),
             Sequelize.where(Sequelize.col("productformulationkpi.user_product_kpi_lookup_result"), "=", Sequelize.literal("1"))
            ]
          }
        },    
        {
          model: this.productEvalutionary,
          as: "productSensorykpi",
          attributes: [],
          required: false
        },                   
      ];
      condition.group = ['productId']
      condition.order = ['productId']

      countCondition.group = condition.group
      countCondition.order = condition.order

      mvpCondition.group = ['productId','productformulationkpi.user_product_formulation_id']
      mvpCondition.order = condition.order

      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
        countCondition.limit = userCondition.limit;
        mvpCondition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
        countCondition.offset = userCondition.offset;
        mvpCondition.offset = userCondition.offset;
      }

      let formulationData = await this.productFormulation.findAll(condition).catch(err => console.log(err));
      let countFormulationData = await this.productFormulation.findAll(countCondition).catch(err => console.log(err));
      let mvpData = await this.productFormulation.findAll(mvpCondition).catch(err => console.log(err));
      let [varientCountData]: any = await db.query(`SELECT user_product_variant_id,user_product_formulation_id,count(id) as varientCount FROM user_product_formulation_kpi where user_product_variant_id is not null and user_product_variant_id!="0" group by user_product_variant_id,user_product_formulation_id `).catch(err => console.log(err))

      formulationData = JSON.parse(JSON.stringify(formulationData));
      countFormulationData = JSON.parse(JSON.stringify(countFormulationData));
      mvpData = JSON.parse(JSON.stringify(mvpData));
      varientCountData = JSON.parse(JSON.stringify(varientCountData));
      //console.log(varientCountData);
      var mvpProductData = [];
      
      if (mvpData && mvpData.length) {
          var holder = []; 
          var varientKpiCount = 0;
          mvpData.forEach(function(d) {    
            // get varient kpi total

          const varientCountObj = varientCountData.filter(obj=> {return obj.user_product_formulation_id==d.formulationId}); 
          if(varientCountObj && typeof varientCountObj!==undefined && varientCountObj[0]){
            varientKpiCount = varientCountObj[0]["varientCount"];
          }
          //console.log((d.formulationId)); totalProductSensoryKpi
          if(d.totalProductKpi && d.totalPassKpi && (d.totalProductKpi+varientKpiCount)==d.totalPassKpi && (d.totalProductSensoryKpi && d.totalProductSensoryKpi>0)){
              if (holder.hasOwnProperty(d.productId)) {
                holder[d.productId].count = holder[d.productId].count + 1;
                holder[d.productId].formulationNames.push(d.formulationName);
                } else {
                  holder[d.productId] = {
                    count: 1,
                    formulationNames: [d.formulationName]
                  };
                }
              }          
            });
          console.log(holder);  
          for (var prop in holder) {
              mvpProductData.push({ productId: parseInt(prop), totalCount: holder[prop].count, formulationNames: holder[prop].formulationNames});
          }        
      }

      //console.log(mvpProductData);

      let formatedData: { [k: string]: any } = {};
      let i = 0;

      if (formulationData && formulationData.length) {
        formulationData.forEach((formulation: any) => {
          i++;
          let passPrimaryKpiPercetage = 0;
          let passSecondaryKpiPercetage = 0;
          let passTertiaryKpiPercetage = 0;
          let oneMvpCount = 0;
          let mvpFormualtionName = [];
          let countFormulation = countFormulationData.filter(fp => {
            return fp.productId === formulation.productId
          });
          let mvpCount = mvpProductData.filter(mvp =>{
            return mvp.productId=== formulation.productId
          });
          if(mvpCount.length){
            mvpCount = mvpCount[0];
            oneMvpCount = mvpCount["totalCount"];
            mvpFormualtionName = mvpCount["formulationNames"]

          }
          
          if(countFormulation.length){
            countFormulation = countFormulation[0];
            if(countFormulation.totalPrimaryKpi && countFormulation.passPrimaryKpi ){
              passPrimaryKpiPercetage = (countFormulation.passPrimaryKpi/countFormulation.totalPrimaryKpi)*100;
            }
  
            if(countFormulation.totalSecondaryKpi && countFormulation.passSecondaryKpi ){
              passSecondaryKpiPercetage = (countFormulation.passSecondaryKpi/countFormulation.totalSecondaryKpi)*100;
            }
  
            if(countFormulation.passTertiaryKpi && countFormulation.passTertiaryKpi ){
              passTertiaryKpiPercetage = (countFormulation.passTertiaryKpi/countFormulation.passTertiaryKpi)*100;
            }
          }
          

          formatedData[i] = {
            formulationId: formulation.formulationId,
            productId: formulation.productId,
            productName: formulation.productName,
            productCreatedBy: formulation.productCreatedBy,
            productCreatedOn: formulation.productCreatedOn,
            lastUpdatedOn: formulation.formulationUpdatedAt,
            numberOfFormulation: formulation.numberOfFormulation,
            DraftCount: formulation.DraftCount,
            ApprovedCount: formulation.ApprovedCount,
            RejectedCount: formulation.RejectedCount,
            documentation_completeCount: formulation.documentation_completeCount,
            trial_completeCount: formulation.trial_completeCount,
            totalPrimaryKpi: countFormulation.totalPrimaryKpi,
            totalSecondaryKpi: countFormulation.totalSecondaryKpi,
            totalTertiaryKpi: countFormulation.totalTertiaryKpi,
            passPrimaryKpi: countFormulation.passPrimaryKpi,
            passSecondaryKpi: countFormulation.passSecondaryKpi,
            passTertiaryKpi: countFormulation.passTertiaryKpi,
            passPrimaryKpiPercetage: passPrimaryKpiPercetage,
            passSecondaryKpiPercetage: passSecondaryKpiPercetage,
            passTertiaryKpiPercetage: passTertiaryKpiPercetage,
            mvpCount: oneMvpCount,
            mvpFormulationsName: mvpFormualtionName,
          };
        });

      }

      if (userCondition) {
        if (condition.offset) delete condition.offset;
        if (condition.limit) delete condition.limit;
      };
      let responseSet = {
        totalResultCount: formulationData.length ? formulationData.length : 0,
        formulationData: Object.values(formatedData)
      };

      return callback(false, responseSet);

    } catch (error) {
      createLog(error, 'getProductFormulationDailyReport', null, "productsModel");
      return null;
    }
  }

  public async getProductFormulationResultReport(userCondition, callback: Function): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 0, 0, 0);
      const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59);
      let dateRange;

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        dateRange = {
          [Op.gte]:
            moment(new Date(+userCondition.startDate)).format(
              "YYYY-MM-DD"
            ) + " 00:00:00",
          [Op.lte]:
            moment(new Date(+userCondition.endDate)).format(
              "YYYY-MM-DD"
            ) + " 23:59:59",
        }
      }
      else {
        dateRange = {
          [Op.gte]: yesterdayStart,
          [Op.lte]: yesterdayEnd
        }
      };

      condition.attributes = [
        [Sequelize.col("formulationProductName.id"), "productId"],
        [Sequelize.col("formulationProductName.product_name"), "productName"],
        [Sequelize.literal("CONCAT(`formulationProductName->product_users`.`first_name`, ' ', `formulationProductName->product_users`.`last_name`)"), 'productCreatedBy'],
        [Sequelize.col("formulationProductName.created_at"), "productCreatedOn"],
        [Sequelize.col("formulationProductName->product_category.name"), "productCategory"],
        [Sequelize.literal("CONCAT(`formulationCreatedBy`.`first_name`, ' ', `formulationCreatedBy`.`last_name`)"), 'formulationCreatedByName'],
        [Sequelize.col("user_product_formulations.formulation_id"), "formulationId"],
        [Sequelize.col("user_product_formulations.formulation_name"), "formulationName"],
        [Sequelize.col("user_product_formulations.objective"), "objective"],
        [Sequelize.col("user_product_formulations.inference"), "inference"],
        [Sequelize.col("user_product_formulations.workflow_status"), "workflowStatus"],
        [Sequelize.col("user_product_formulations.created_at"), "formulationCreatedAt"],
        [Sequelize.col("user_product_formulations.formulation_result"), "formulationResult"],
        [Sequelize.col("user_product_formulations.updated_at"), "lastUpdatedOn"],
        [Sequelize.col("user_product_formulations.created_at"), "createdOn"],
      ];
      condition.where = {
        [Op.and]: [
          {
            "$user_product_formulations.status$": 1,
            "$user_product_formulations.created_at$": dateRange,
          },
          {
            [Op.or]: [
              {
                "$formulationProductName.is_test$": 0
              },
              {
                "$formulationProductName.is_test$": null
              }
            ]
          }
        ]
      };
      if (userCondition.productName) {
        condition.where['$formulationProductName.product_name$'] = {
          [Op.like]: `%${userCondition.productName}%`,
        };
      }
      if (userCondition.productCategoryId) {
        condition.where['$formulationProductName.product_category.id$'] = userCondition.productCategoryId
      };

      // condition.order = [["productName", "ASC"]];
      condition.group = ['formulationId']
      condition.order = ['productId']
      condition.include = [
        {
          model: this.product,
          as: "formulationProductName",
          attributes: [],
          required: false,
          include: [
            {
              model: this.users,
              as: "product_users",
              attributes: [],
              required: false
            },
            {
              model: this.productCategory,
              as: "product_category",
              attributes: [],
              required: false
            },
          ]
        },
        {
          model: this.users,
          as: "formulationCreatedBy",
          attributes: [],
          required: false
        },
      ];


      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      }

      let formulationData = await this.productFormulation.findAll(condition).catch(err => console.log(err));
      formulationData = JSON.parse(JSON.stringify(formulationData));

      let [kpis]: any = await db.query(
        `SELECT up.id, up.user_product_formulation_id, up.user_product_kpi_lookup_id, up.user_product_kpi_lookup_value, up.observation_log, up.is_tested_in_external_lab, up.created_at, up.user_product_kpi_lookup_result, up.updated_at, up.updated_by, up.created_by, u.name, u.is_quantify
         FROM user_product_formulation_kpi up 
         JOIN user_product_kpi_lookup u ON up.user_product_kpi_lookup_id = u.id ${formulationData.length ? `where up.user_product_formulation_id IN (${formulationData.map(val => val.formulationId)})` : ''} `
      ).catch(err => console.log(err))
      let totalResultCount;

      let formatedData: { [k: string]: any } = {};
      let i = 0;
      formulationData && formulationData.length && formulationData.forEach((formulation: any) => {
        i++;
        formatedData[i] = {
          formulationId: formulation.formulationId,
          productId: formulation.productId,
          formulationName: formulation.formulationName,
          productName: formulation.productName,
          productCreatedBy: formulation.productCreatedBy,
          formulationCreatedBy: formulation.formulationCreatedByName,
          productCreatedOn: formulation.productCreatedOn,
          productCategory: formulation.productCategory,
          lastUpdatedOn: formulation.lastUpdatedOn,
          createdOn: formulation.createdOn,
          objective: formulation.objective,
          inference: formulation.inference,
          workflowStatus: formulation.workflowStatus,
          formulationResult: formulation.formulationResult ? formulation.formulationResult : 0,
          kpiData: kpis.filter(kp => {
            return kp.user_product_formulation_id === formulation.formulationId
          }),
        };
      });
      if (userCondition) {
        if (condition.offset) delete condition.offset;
        if (condition.limit) delete condition.limit;

      };
      const sortedFormulations = Object.values(formatedData).sort((a, b) => {
        const productNameA = a.productName.toLowerCase();
        const productNameB = b.productName.toLowerCase();
        return productNameA.localeCompare(productNameB);
      });
      let responseSet = {
        totalResultCount: formulationData.length ? formulationData.length : 0,
        formulationData: Object.values(sortedFormulations)
      };


      return callback(false, responseSet);

    } catch (error) {
      createLog(error, 'getProductFormulationResultReport', null, "productsModel");
      return null;
    }
  }

  public async deleteProductFormulationKpiById(formulationKpiId: number, formulationId: number, productId: number, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);
      if (!formulationId) return callback(true, 'PRODUCT0069', null);
      if (!formulationKpiId) return callback(true, 'PRODUCT00118', null);

      let formulationeGroup = await this.productFormulation.findAll({
        where: {
          [Op.and]: {
            formulation_id: formulationId,
            product_id: productId
          }
        }
      });

      if (!formulationeGroup) return callback(true, 'PRODUCT0069', null);

      let formulationGroupDetails = await this.productFormulationDetails.findAll({
        where: {
          formulation_id: formulationId
        }
      })

      if (!formulationGroupDetails) return callback(true, 'PRODUCT0069', null);

      let formulationGroupKpiDetails = await this.productformulationkpi.findOne({
        where: {
          [Op.and]: {
            id: formulationKpiId,
            user_product_formulation_id: formulationId
          }
        }
      })
      if (!formulationGroupKpiDetails) return callback(true, 'PRODUCT00118', null);

      await this.productformulationkpi.destroy({
        where: {
          [Op.and]: {
            id: formulationKpiId,
            user_product_formulation_id: formulationId
          }
        }
      }).catch(err => console.log(err))

      return callback(false, 'PRODUCT00119', 'Successfull');

    } catch (error) {
      createLog(error, 'deleteProductFormulationKpi', { "productId": productId, "formulationId": formulationId, "formulationKpiId": formulationKpiId }, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }


  public async createBaseProductFormulation(productId: number, userId: number, data: any, callback: Function): Promise<any> {
    try {

      let error = true;
      if (!data.formulationName) return callback(true, "PRODUCT0072", null);

      if (!productId) return callback(true, 'PRODUCT0005', null);

      let formulationNameValidate = await this.productFormulation.findAll({
        where: {
          formulation_name: data.formulationName,
          product_id: productId
        },
      }).catch(err => console.log(err))

      if (formulationNameValidate.length > 0) return callback(true, "PRODUCT00120", null);

      let productFormulationArray = [];
      let formulationDetailsData;

      if (data.formulationData && typeof data.formulationData === "object") {

        let additiveReplacementGroup = await this.productFormulation.create(
          {
            product_id: productId,
            formulation_name: data.formulationName,
            is_base_formulation: 1,
            created_by: userId,
            updated_by: userId
          }
        ).catch(err => console.log(err))

        if (!additiveReplacementGroup) return callback(true, "PRODUCT00121", null);

        Object.entries(data.formulationData).forEach(([key, value]: any) => {

          Object.entries(value).length > 0 && Object.entries(value).forEach(([objKey, objValue]: any) => {
            let obj: { [k: string]: any } = {};

            if (key == "groupIds" && objKey != null) {
              const weight = objValue.weight ? objValue.weight : null;
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: objKey ? parseInt(objKey) : 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "additivePlantReplacementIds" && objKey != null) {
              const weight = objValue.weight ? objValue.weight : null;
              const percent = objValue.percent ? objValue.percent : 0;
              const labSampleId = objValue.sample_id ? objValue.sample_id : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: objKey ? parseInt(objKey) : 0,
                lab_sample_id: labSampleId,
                user_product_additives_id: 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "userProductadditiveIds" && objKey != null) {
              const weight = objValue.weight ? objValue.weight : null;
              const percent = objValue.percent ? objValue.percent : 0;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                measurement_type: objValue.measurement_type
              };
            }
            if (key == "additiveIds" && objKey != null) {
              const weight = objValue.weight ? objValue.weight : null;
              const percent = objValue.percent ? objValue.percent : 0;
              const additive_id = objValue.additiveId ? objValue.additiveId : null;
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                weight: weight,
                percentage: percent,
                additive_id,
                measurement_type: objValue.measurement_type
              };
            }
            productFormulationArray.push(obj);
          })
        });

        if (productFormulationArray.length == 0) return callback(true, 'PRODUCT0077', null)
        formulationDetailsData = await this.productFormulationDetails.bulkCreate(productFormulationArray).catch(err => console.log(err))

      } else {
        return callback(true, "PRODUCT0077", null);
      }
      if (formulationDetailsData.length > 0) {
        return callback(false, "PRODUCT00122", formulationDetailsData);
      }
      return callback(error, "GEN0004", null);
    } catch (error) {
      createLog(error, 'createFormulation', { "productId": productId, "data": data }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }

  public async singleProductFormulations(productId: number, formulationIds: number[], parameters: string[], callback: Function): Promise<any> {
    try {
      if ((formulationIds && formulationIds.length > 0) && (parameters && parameters.length > 0)) {
        const productFormulationDetailsData = await this.productFormulationDetails.findAll({
          where: {
            formulation_id: { [Op.in]: formulationIds }
          },
          attributes: [
            ["formulation_id", "formulationId"],
            [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
            [Sequelize.col("productFormulation.objective"), "objective"],
            [Sequelize.col("productFormulation.inference"), "inference"],
            [Sequelize.col("productFormulation.created_at"), "createdAt"],
            [Sequelize.col("productFormulation.total_weight"), "total_weight"],
            // [Sequelize.col("productFormulation.productformulationkpi.id"), "kpi_id"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_id"), "kpi_lookup_id"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_result"), "kpi_result"],
            // [Sequelize.col("productFormulation.productformulationkpi.productKpiLookup.name"), "kpi_name"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_value"), "kpi_value"],
            // [Sequelize.col("productFormulation.productformulationkpi.observation_log"), "observation_log"],
            ["additive_id", "additiveId"],
            [Sequelize.col("productFormulationLogs.id"),
              "log_id"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.id"), "file_id"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.file"), "file"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.user_product_formulation_log_id"), "userProductFormulationLogId"],
            [Sequelize.col("productAdditives.additive_name"), "additiveName"],
            [Sequelize.col("productAdditives.plant_extraction_id"), "extractionId"],
            [Sequelize.col("additivesPlantReplacements1.id"), "additivePlantReplacementId"],
            [Sequelize.col("additivesPlantReplacements1.plantExtractions.plant.name"), "plantReplacementName"],
            ["lab_sample_id", "labSampleId"],
            [Sequelize.col("baseFormulation.formulation_name"), "baseFormulationName"],
            [Sequelize.col("additiveReplacementGroup.group_id"), "groupId"],
            [Sequelize.col("additiveReplacementGroup.group_name"), "replacementGroupName"],
            [Sequelize.col("labSamples.sample_name"), "labSampleName"],
            "percentage",
            "weight",
            "user_product_additives_id",
            ["base_formulation_id", "baseProductFormulationId"],
          ],
          include: [
            {
              model: this.productFormulation,
              attributes: ["formulation_id"],
              as: "productFormulation",
              required: false,
              include: [
                {
                  model: this.productformulationLogs,
                  attributes: [],
                  as: "productFormulationLog",
                  required: false,
                  include: [
                    {
                      model: this.productFormulationLogsTags,
                      attributes: [],
                      as: "productFormulationLogsTags",
                      required: false,
                    }
                  ]
                },
                {
                  model: this.productformulationkpi,
                  attributes: ["id", "user_product_kpi_lookup_id","user_product_kpi_id","user_product_variant_id", "user_product_kpi_lookup_result", "user_product_kpi_lookup_value", "observation_log", "created_at"],
                  as: "productformulationkpi",
                  required: false,
                  include: [
                    {
                      model: this.productKpiLookup,
                      attributes: ["id", "name"],
                      as: "productKpiLookup",
                      required: false,
                    },
                    {
                      model: this.userProductKpi,
                      attributes: ["kpi_value"],
                      as: "productKpi",
                      required: false,
                    }
                  ]
                }
              ]
            },
            {
              model: this.productFormulation,
              attributes: ["formulation_id"],
              as: "baseFormulation",
              required: false,
            },
            {
              model: this.productformulationLogs,
              attributes: ["id", "user_product_formulation_id"],
              as: "productFormulationLogs",
              required: false,
              include: [
                {
                  model: this.productFormulationLogsFiles,
                  attributes: ["id", "user_product_formulation_log_id", "file"],
                  as: "productFormulationLogsFiles",
                  required: false,
                }
              ]
            },
            {
              model: this.labSamples,
              as: "labSamples",
              attributes: [],
              required: false,
            },
            {
              model: this.productAdditives,
              attributes: ["id", "additive_name", "plant_extraction_id"],
              as: "productAdditives",
              required: false,
              include: [
                {
                  model: this.additives,
                  as: "additive",
                  attributes: [],
                  required: false,
                  include: [
                    {
                      model: this.foodCategory,
                      as: "food_category",
                      attributes: ["name"],
                      required: false,
                    },
                    {
                      model: this.functionalities,
                      as: "functionalities1",
                      attributes: ["name"],
                      required: false,
                    },
                  ]
                },
              ]

            },
            {
              model: this.additivesPlantReplacements,
              as: "additivesPlantReplacements1",
              attributes: [],
              required: false,
              include: [
                {
                  model: this.plantsExtraction,
                  as: "plantExtractions",
                  attributes: [],
                  required: false,
                  include: [
                    {
                      model: this.plants,
                      as: "plant",
                      attributes: [],
                      required: false,
                    },
                  ]
                },
              ]
            },
            {
              model: this.additiveReplacementGroup,
              as: "additiveReplacementGroup",
              attributes: [],
              required: false,
            },
          ],
        });
        function extractDataAndCompare(data: any, reqParams: any): any {
          const { formulationIds, parameters } = reqParams;
          // Create an object to store data for each unique ingredient name
          let result: any = [];
          for (const formulationId of formulationIds) {
            // Filter data for the specific formulationId
            const formulationData = data.filter(
              (item: any) => item.dataValues.formulationId === formulationId
            );

            if (formulationData.length === 0) {
              // No data found for this formulationId, continue to the next one
              continue;
            }

            const formulationResult: any = {}; // Create an object to store parameter data
            const formulationName = formulationData[0].dataValues.formulationName; // Extract formulationName once
            let formulationData1;
            for (const parameter of parameters) {
              if (parameter === "weight") {                
                formulationResult[parameter] = formulationData.map((item: any) => ({                  
                  total_weight: item.dataValues.total_weight,        
                  weight: item.dataValues.weight,
                  ingredient_id:
                    item.dataValues.user_product_additives_id ||
                    item.dataValues.additivePlantReplacementId ||
                    item.dataValues.baseProductFormulationId ||
                    item.dataValues.labSampleId ||
                    item.dataValues.groupId,
                  ingredient_name:
                    item.dataValues.additiveName ||
                    item.dataValues.plantReplacementName ||
                    item.dataValues.baseFormulationName ||
                    item.dataValues.replacementGroupName ||
                    item.dataValues.labSampleName,
                  created_at: item.dataValues.createdAt
                }));
              } else if (parameter === "percentage") {
                formulationResult[parameter] = formulationData.map((item: any) => ({
                  [parameter]: item.dataValues.percentage,
                  ingredient_id:
                    item.dataValues.user_product_additives_id ||
                    item.dataValues.additivePlantReplacementId ||
                    item.dataValues.baseProductFormulationId ||
                    item.dataValues.labSampleId ||
                    item.dataValues.groupId,
                  ingredient_name:
                    item.dataValues.additiveName ||
                    item.dataValues.plantReplacementName ||
                    item.dataValues.baseFormulationName ||
                    item.dataValues.replacementGroupName ||
                    item.dataValues.labSampleName,
                  created_at: item.dataValues.createdAt
                }));
              } else if (parameter === "kpi") {
                formulationResult[parameter] = {};
                formulationResult[parameter]["objective"] = formulationData[0].dataValues.objective;
                formulationResult[parameter]["inference"] = formulationData[0].dataValues.inference;
                formulationData1 = JSON.parse(JSON.stringify(formulationData[0]["productFormulation"]["productformulationkpi"]))
                console.log(formulationData1);
                formulationResult[parameter]["kpis"] =
                  formulationData1.map((item: any) => ({
                    kpi_id: item.id,
                    kpi_lookup_id: item.user_product_kpi_lookup_id,
                    user_product_kpi_id: item.user_product_kpi_id,
                    user_product_variant_id: item.user_product_variant_id,
                    kpi_name: item.productKpiLookup[0]["name"],
                    kpi_result: item.user_product_kpi_lookup_result,
                    kpi_value: item.productKpi?item.productKpi.kpi_value:"" ,
                    observation_log: item.observation_log,
                    created_at: item.created_at
                  })).filter((value: any, index: number, self: any[]) => value.kpi_id !== null && self.findIndex((obj) => obj.kpi_id === value.kpi_id) === index);
              } else if (["image", "video"].includes(parameter)) {
                const validImageExtensions = ['png', 'jpg', 'jpeg', 'webp', 'jfif'];
                const validVideoExtensions = ['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'];
                const fileExtensions = parameter === "video" ? validVideoExtensions : parameter === "image" ? validImageExtensions : [];
                formulationData1 = JSON.parse(JSON.stringify(formulationData[0]["productFormulationLogs"] ? formulationData[0]["productFormulationLogs"]["productFormulationLogsFiles"] : []))
                const files = formulationData1.map((obj: any) => ({
                  file_id: obj.id,
                  file: obj.file,
                  user_product_formulation_log_id: obj.user_product_formulation_log_id
                })).filter((value: any, index: number, self: any[]) => {
                  if (value.file_id !== null) {
                    const isUnique = self.findIndex((obj) => obj.file_id === value.file_id) === index;
                    const extension = value.file.split('.').pop();
                    const isValidExtension = fileExtensions.includes(extension);
                    return isUnique && isValidExtension;
                  }
                });
                formulationResult[parameter] = files;
              }
            }
            result.push({ formulationId, formulationName, formulationResult });
          }
          return result;
        }
        const comparisonResult = extractDataAndCompare(productFormulationDetailsData, { formulationIds, parameters });
        return callback(false, 'PRODUCT00124', comparisonResult);
      } else {
        return callback(true, 'PRODUCT00129', null);
      }
    } catch (error) {
      createLog(error, 'compareProductFormulations', { "productId": productId, "formulationIds": formulationIds, "parameters": parameters }, "productsModel");
      return callback(true, 'GEN0004', "null");
    }
  }

  public async compareProductFormulations(productId: number, formulationIds: number[], parameters: string[], callback: Function): Promise<any> {
    try {
      if ((formulationIds && formulationIds.length > 1) && (parameters && parameters.length > 0)) {
        const productFormulationDetailsData = await this.productFormulationDetails.findAll({
          where: {
            formulation_id: { [Op.in]: formulationIds }
          },
          attributes: [
            ["formulation_id", "formulationId"],
            [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
            [Sequelize.col("productFormulation.objective"), "objective"],
            [Sequelize.col("productFormulation.inference"), "inference"],
            [Sequelize.col("productFormulation.created_at"), "createdAt"],
            [Sequelize.col("productFormulation.total_weight"), "total_weight"],
            // [Sequelize.col("productFormulation.productformulationkpi.id"), "kpi_id"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_id"), "kpi_lookup_id"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_result"), "kpi_result"],
            // [Sequelize.col("productFormulation.productformulationkpi.productKpiLookup.name"), "kpi_name"],
            // [Sequelize.col("productFormulation.productformulationkpi.user_product_kpi_lookup_value"), "kpi_value"],
            // [Sequelize.col("productFormulation.productformulationkpi.observation_log"), "observation_log"],
            ["additive_id", "additiveId"],
            [Sequelize.col("productFormulationLogs.id"),
              "log_id"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.id"), "file_id"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.file"), "file"],
            // [Sequelize.col("productFormulationLogs.productFormulationLogsFiles.user_product_formulation_log_id"), "userProductFormulationLogId"],
            [Sequelize.col("productAdditives.additive_name"), "additiveName"],
            [Sequelize.col("productAdditives.plant_extraction_id"), "extractionId"],
            [Sequelize.col("additivesPlantReplacements1.id"), "additivePlantReplacementId"],
            [Sequelize.col("additivesPlantReplacements1.plantExtractions.plant.name"), "plantReplacementName"],
            ["lab_sample_id", "labSampleId"],
            [Sequelize.col("baseFormulation.formulation_name"), "baseFormulationName"],
            [Sequelize.col("additiveReplacementGroup.group_id"), "groupId"],
            [Sequelize.col("additiveReplacementGroup.group_name"), "replacementGroupName"],
            [Sequelize.col("labSamples.sample_name"), "labSampleName"],
            "percentage",
            "weight",
            "user_product_additives_id",
            ["base_formulation_id", "baseProductFormulationId"],
          ],
          include: [
            {
              model: this.productFormulation,
              attributes: ["formulation_id"],
              as: "productFormulation",
              required: false,
              include: [
                {
                  model: this.productformulationLogs,
                  attributes: [],
                  as: "productFormulationLog",
                  required: false,
                  include: [
                    {
                      model: this.productFormulationLogsTags,
                      attributes: [],
                      as: "productFormulationLogsTags",
                      required: false,
                    }
                  ]
                },
                {
                  model: this.productformulationkpi,
                  attributes: ["id", "user_product_kpi_lookup_id","user_product_kpi_id","user_product_variant_id", "user_product_kpi_lookup_result", "user_product_kpi_lookup_value", "observation_log", "created_at"],
                  as: "productformulationkpi",
                  required: false,
                  include: [
                    {
                      model: this.productKpiLookup,
                      attributes: ["id", "name"],
                      as: "productKpiLookup",
                      required: false,
                    },
                    {
                      model: this.userProductKpi,
                      attributes: ["kpi_value"],
                      as: "productKpi",
                      required: false,
                    }
                  ]
                }
              ]
            },
            {
              model: this.productFormulation,
              attributes: ["formulation_id"],
              as: "baseFormulation",
              required: false,
            },
            {
              model: this.productformulationLogs,
              attributes: ["id", "user_product_formulation_id"],
              as: "productFormulationLogs",
              required: false,
              include: [
                {
                  model: this.productFormulationLogsFiles,
                  attributes: ["id", "user_product_formulation_log_id", "file"],
                  as: "productFormulationLogsFiles",
                  required: false,
                }
              ]
            },
            {
              model: this.labSamples,
              as: "labSamples",
              attributes: [],
              required: false,
            },
            {
              model: this.productAdditives,
              attributes: ["id", "additive_name", "plant_extraction_id"],
              as: "productAdditives",
              required: false,
              include: [
                {
                  model: this.additives,
                  as: "additive",
                  attributes: [],
                  required: false,
                  include: [
                    {
                      model: this.foodCategory,
                      as: "food_category",
                      attributes: ["name"],
                      required: false,
                    },
                    {
                      model: this.functionalities,
                      as: "functionalities1",
                      attributes: ["name"],
                      required: false,
                    },
                  ]
                },
              ]

            },
            {
              model: this.additivesPlantReplacements,
              as: "additivesPlantReplacements1",
              attributes: [],
              required: false,
              include: [
                {
                  model: this.plantsExtraction,
                  as: "plantExtractions",
                  attributes: [],
                  required: false,
                  include: [
                    {
                      model: this.plants,
                      as: "plant",
                      attributes: [],
                      required: false,
                    },
                  ]
                },
              ]
            },
            {
              model: this.additiveReplacementGroup,
              as: "additiveReplacementGroup",
              attributes: [],
              required: false,
            },
          ],
        });
        function extractDataAndCompare(data: any, reqParams: any): any {
          const { formulationIds, parameters } = reqParams;
          // Create an object to store data for each unique ingredient name
          let result: any = [];
          for (const formulationId of formulationIds) {
            // Filter data for the specific formulationId
            const formulationData = data.filter(
              (item: any) => item.dataValues.formulationId === formulationId
            );

            if (formulationData.length === 0) {
              // No data found for this formulationId, continue to the next one
              continue;
            }

            const formulationResult: any = {}; // Create an object to store parameter data
            const formulationName = formulationData[0].dataValues.formulationName; // Extract formulationName once
            let formulationData1;
            for (const parameter of parameters) {
              if (parameter === "weight") {                
                formulationResult[parameter] = formulationData.map((item: any) => ({                  
                  // total_weight: item.dataValues.total_weight,        
                  weight: item.dataValues.weight,
                  ingredient_id:
                    item.dataValues.user_product_additives_id ||
                    item.dataValues.additivePlantReplacementId ||
                    item.dataValues.baseProductFormulationId ||
                    item.dataValues.labSampleId ||
                    item.dataValues.groupId,
                  ingredient_name:
                    item.dataValues.additiveName ||
                    item.dataValues.plantReplacementName ||
                    item.dataValues.baseFormulationName ||
                    item.dataValues.replacementGroupName ||
                    item.dataValues.labSampleName,
                  created_at: item.dataValues.createdAt
                }));
              } else if (parameter === "percentage") {
                formulationResult[parameter] = formulationData.map((item: any) => ({
                  [parameter]: item.dataValues.percentage,
                  ingredient_id:
                    item.dataValues.user_product_additives_id ||
                    item.dataValues.additivePlantReplacementId ||
                    item.dataValues.baseProductFormulationId ||
                    item.dataValues.labSampleId ||
                    item.dataValues.groupId,
                  ingredient_name:
                    item.dataValues.additiveName ||
                    item.dataValues.plantReplacementName ||
                    item.dataValues.baseFormulationName ||
                    item.dataValues.replacementGroupName ||
                    item.dataValues.labSampleName,
                  created_at: item.dataValues.createdAt
                }));
              } else if (parameter === "kpi") {
                formulationResult[parameter] = {};
                formulationResult[parameter]["objective"] = formulationData[0].dataValues.objective;
                formulationResult[parameter]["inference"] = formulationData[0].dataValues.inference;
                formulationData1 = JSON.parse(JSON.stringify(formulationData[0]["productFormulation"]["productformulationkpi"]))
                console.log(formulationData1);
                formulationResult[parameter]["kpis"] =
                  formulationData1.map((item: any) => ({
                    kpi_id: item.id,
                    kpi_lookup_id: item.user_product_kpi_lookup_id,
                    user_product_kpi_id: item.user_product_kpi_id,
                    user_product_variant_id: item.user_product_variant_id,
                    kpi_name: item.productKpiLookup[0]["name"],
                    kpi_result: item.user_product_kpi_lookup_result,
                    kpi_value: item.productKpi?item.productKpi.kpi_value:"" ,
                    observation_log: item.observation_log,
                    created_at: item.created_at
                  })).filter((value: any, index: number, self: any[]) => value.kpi_id !== null && self.findIndex((obj) => obj.kpi_id === value.kpi_id) === index);
              } else if (["image", "video"].includes(parameter)) {
                const validImageExtensions = ['png', 'jpg', 'jpeg', 'webp', 'jfif'];
                const validVideoExtensions = ['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'];
                const fileExtensions = parameter === "video" ? validVideoExtensions : parameter === "image" ? validImageExtensions : [];
                formulationData1 = JSON.parse(JSON.stringify(formulationData[0]["productFormulationLogs"] ? formulationData[0]["productFormulationLogs"]["productFormulationLogsFiles"] : []))
                const files = formulationData1.map((obj: any) => ({
                  file_id: obj.id,
                  file: obj.file,
                  user_product_formulation_log_id: obj.user_product_formulation_log_id
                })).filter((value: any, index: number, self: any[]) => {
                  if (value.file_id !== null) {
                    const isUnique = self.findIndex((obj) => obj.file_id === value.file_id) === index;
                    const extension = value.file.split('.').pop();
                    const isValidExtension = fileExtensions.includes(extension);
                    return isUnique && isValidExtension;
                  }
                });
                formulationResult[parameter] = files;
              }
            }
            result.push({ formulationId, formulationName, formulationResult });
          }
          return result;
        }
        const comparisonResult = extractDataAndCompare(productFormulationDetailsData, { formulationIds, parameters });
        return callback(false, 'PRODUCT00124', comparisonResult);
      } else {
        return callback(true, 'PRODUCT00129', null);
      }
    } catch (error) {
      createLog(error, 'compareProductFormulations', { "productId": productId, "formulationIds": formulationIds, "parameters": parameters }, "productsModel");
      return callback(true, 'GEN0004', "null");
    }
  }

  public async saveComparedFormulation(productId: number, userId: number, comparisonName: string, formulationIds: number[], comparedFormulations: string[], callback: Function): Promise<any> {
    try {

      let error = false;

      if (!productId) return callback(true, 'PRODUCT0005', null);

      const productFormulationDetailsData = await this.productFormulationDetails.findAll({
        where: {
          formulation_id: { [Op.in]: formulationIds }
        }
      });
      if (productFormulationDetailsData.length == 0) {
        error = true
      }
      const extractIds = formulationIds.join(',');
      const extractComparedIds = comparedFormulations.join(',')

      let data = await this.compareFormulation.create(
        {
          comparison_name: comparisonName,
          formulation_ids: extractIds,
          user_product_id: productId,
          comparison_factors: extractComparedIds,
          created_by: userId,
          updated_by: userId
        }
      ).catch(err => console.log(err))
      if (data) {
        return callback(false, 'PRODUCT00128', data);
      }
    } catch (error) {
      createLog(error, 'createComparedFormulation', { "productId": productId, "userId": userId, "comparisonName": comparisonName, "formulationIds": formulationIds, "comparedFormulations": comparedFormulations }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }
  public async fetchActivityLogForProductFormulation(formulationId: number, productId: number, callback: Function): Promise<any> {
    try {
      const product = await this.product.findOne({
        where: {
          id: productId,
        },
      }).catch(err => console.log(err));
      const productFormulation = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationId,
        },
      }).catch(err => console.log(err));

      const activityLogData = await this.productformulationWorkflowLogs.findAll({
        attributes: [
          ["id", "id"],
          ["user_product_formulation_id", "formulationId"],
          ["workflow_status", "newStatus"],
          ["previous_workflow_status", "oldStatus"],
          [Sequelize.literal("CONCAT(`updatedByUser`.`first_name`, ' ', `updatedByUser`.`last_name`)"), 'statusUpdatedBy'],
        ],
        include: [
          {
            model: this.users,
            as: "updatedByUser",
            attributes: [],
            required: true,
          },
        ],
        where: {
          user_product_formulation_id: formulationId,
        },
      }).catch(err => console.log(err))

      if (!productFormulation) {
        return callback(true, null, "PRODUCT0081");
      }
      const updatedData = activityLogData.map(item => {
        if (item.dataValues.oldStatus == null) {
          item.dataValues.oldStatus = "Draft";
        }
        return item;
      });

      if (updatedData) {
        return callback(false, updatedData, "PRODUCT00126");
      } else {
        return callback(true, null, "GEN0012");
      }

    } catch (error) {
      createLog(error, 'getActivityLog', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getComparedFormulationsList(productId: number, callback: Function): Promise<any> {
    try {
      if (productId) {
        const comparedFormulationList = await this.compareFormulation.findAll({
          where: {
            user_product_id: productId
          },
        });
        const promises = comparedFormulationList.map(async (el) => {
          const formulationIds = el.formulation_ids.split(',');
          let formulationData = await this.productFormulation.findAll({
            where: {
              formulation_id: { [Op.in]: formulationIds },
            },
            attributes: ['formulation_name'],
          });
          el.dataValues.formulation_names = formulationData.map(item => item.formulation_name).join(',');
          return el;

        });
        const updatedComparedFormulationList = await Promise.all(promises);
        return callback(false, updatedComparedFormulationList, "PRODUCT00130");
      }
      return callback(true, null, "GEN0004");
    } catch (error) {
      createLog(error, 'getComparedFormulationsList', { "productId": productId }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteComparedFormulation(
    productId: number,
    ids: number[],
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let checkData = await this.compareFormulation.destroy({
        where: {
          [Op.and]: {
            id: {
              [Op.in]: ids
            },
            user_product_id: productId,
          },
        },
      });
      if (!checkData) {
        check = !checkData;
        return callback(check, null, "PRODUCT0131");
      }
      return callback(check, null, "PRODUCT00132");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFormulationTest(formulationId: number, userId: number, name: string, type: string, formulationIds: number[], callback: Function): Promise<any> {
    try {
      // Convert all_formulation_ids array to comma-separated string
      const allFormulationIdsString = formulationIds.join(',');

      // Create URL from name and formulation_id
      const urlName = name.replace(/\s+/g, '-');
      const url = `test/${formulationId}/${urlName}`;

      // Create a new record
      const newProductFormulationTest = await this.productFormulationTest.create({
        name,
        type,
        primary_formulation_id: formulationId,
        all_formulation_ids: allFormulationIdsString,
        url,
        created_by: userId,
        updated_by: userId
      }).catch(err => console.log(err));
      if (!newProductFormulationTest) {
        return callback(true, null, "PRODUCT00143");
      }
      return callback(false, newProductFormulationTest, "PRODUCT00140");
    } catch (error) {
      console.error(error)
      return callback(true, null, "GEN0004");
    }

  }

  public async getFormulationTestByTestId(formulationId: number, testId: number, callback: Function): Promise<any> {
    try {

      let productFormulationTest = await this.productFormulationTest.findOne({
        where: {
          primary_formulation_id: formulationId,
          id: testId,
        },
        include: [{
          model: this.productFormulation,
          attributes: ['formulation_id', 'formulation_name', 'product_id'],
          as: "primaryProductFormulation",
          required: false,
        },
        ]
      });

      if (!productFormulationTest) {
        return callback(true, null, 'PRODUCT00144');
      }

      const allFormulationIds = productFormulationTest.all_formulation_ids.split(',');
      const allFormulations = await this.productFormulation.findAll({
        where: {
          formulation_id: {
            [Op.in]: allFormulationIds
          },
        },
        attributes: ['formulation_id', 'formulation_name'],
      });
      let allSensoryEvaluations;
      if (productFormulationTest?.primaryProductFormulation?.product_id) {
        allSensoryEvaluations = await this.productSensoryEvaluations.findAll({
          where: {
            user_product_id: productFormulationTest?.primaryProductFormulation?.product_id
          },
          attributes: ['id', 'user_product_id',
            [Sequelize.col("sensory_evaluation_kpi.id"), "sensory_evaluation_kpi_id"],
            [Sequelize.col("sensory_evaluation_kpi.sensory_evaluation_kpi"), "sensory_evaluation_kpi_name"]
          ],
          include: [{ model: this.sensoryEvaluationKpi, attributes: [] }]
        })
      }
      if (allSensoryEvaluations.length === 0) {
        allSensoryEvaluations = [];
      }
      productFormulationTest = JSON.parse(JSON.stringify(productFormulationTest))

      productFormulationTest["allFormulations"] = allFormulations;
      productFormulationTest["allSensoryEvaluations"] = allSensoryEvaluations;

      return callback(false, productFormulationTest, "PRODUCT00141");
    } catch (error) {
      console.error(error);
      return callback(true, null, "GEN0004");
    }
  }

  public async getFormulationTestResult(testId: number, callback: Function): Promise<void> {
    try {
      const testResults = await this.productFormulationTestResult.findOne({
        where: { user_product_formulation_test_id: testId }
      });

      if (!testResults || testResults.length === 0) {
        return callback(false, null, 'PRODUCT00145');
      }

      return callback(false, testResults, 'PRODUCT00141');
    } catch (error) {
      console.error(error);
      return callback(true, null, "GEN0004");
    }
  }

  public async getFormulationTestList(formulationId: number, callback: Function): Promise<any> {
    try {
      const productFormulationTestList = await this.productFormulationTest.findAll({
        where: {
          primary_formulation_id: formulationId,
        }
      });

      if (!productFormulationTestList) {
        return callback(true, null, 'PRODUCT00146');
      }

      return callback(false, productFormulationTestList, "PRODUCT00147");
    } catch (error) {
      console.error(error);
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFormulationTestResult(formulationId: number, testId: number, userId: number, data: any, callback: Function): Promise<any> {
    try {
      // Deconstruct Data to get individual fields
      const { user_name, user_email, observation, comment, selectedSample, sensoryKpiValue, feedback_type } = data;
      if (user_email) {
        const fetchUser = await this.users.findOne({
          where: {
            email: user_email
          }
        })
        const isResultAlreadySaved = await this.productFormulationTestResult.findOne({
          where: {
            user_email,
            user_product_formulation_test_id: testId
          }
        });
        if (isResultAlreadySaved) {
          return callback(true, null, 'PRODUCT00153');
        } else {
          // Create the test result
          const newTestResult = await this.productFormulationTestResult.create({
            user_product_formulation_test_id: testId,
            selected_formulation_id: selectedSample,
            user_name,
            user_email,
            user_id: fetchUser && fetchUser.id,
            observation,
            comment,
            feedback_type:feedback_type || null,
            created_by: fetchUser && fetchUser.id,
            updated_by: fetchUser && fetchUser.id,
          });
          if (sensoryKpiValue && sensoryKpiValue.length > 0) {
            const sensoryArray = sensoryKpiValue.map((obj: any) => {
              return {
                ...obj,
                sensory_evaluation_kpi_user_id: fetchUser && fetchUser.id,
                created_by: fetchUser && fetchUser.id,
                updated_by: fetchUser && fetchUser.id,
                user_product_formulation_test_result_id: newTestResult.id
              }
            })
            await this.sensoryTrials.bulkCreate(sensoryArray)
          }
          if (!newTestResult) {
            return callback(true, null, 'PRODUCT00148');
          }
          // If creation is successful, call the callback with success
          return callback(false, newTestResult, "PRODUCT00142");
        }
      } else {
        return callback(true, null, "GEN0004");
      }

    } catch (error) {
      // If there's an error, call the callback with the error
      return callback(true, null, "GEN0004");
    }
  }

  public getNextLabel(counter) {
    // Implement logic to get the next label based on your requirements
    // For example, you can use a counter or any other method to generate unique labels
    // In this example, I'm just using a placeholder 'Q' for demonstration purposes.
    return String.fromCharCode('Q'.charCodeAt(0) + counter++);
  }

  public async getFormulationDuoTrioTestReportByTestId(formulationId: number, testId: number, callback: Function): Promise<any> {
    try {
      let allPanelists;
      let getProductFormulationTest = await this.productFormulationTest.findOne({
        where: {
          primary_formulation_id: formulationId,
          id: testId,
        },
        include: [{
          model: this.productFormulation,
          attributes: ['formulation_id', 'formulation_name', 'product_id'],
          as: "primaryProductFormulation",
          required: false,
        },
        ]
      });

      if (!getProductFormulationTest) {
        return callback(true, null, 'PRODUCT00154');
      }
      // Split the all_formulation_ids string into an array
      const allFormulationIdsArray = getProductFormulationTest.all_formulation_ids.split(',');

      // Combine primary_formulation_id with allFormulationIdsArray and remove duplicates
      const uniqueFormulationIds = [...new Set([...allFormulationIdsArray, `${getProductFormulationTest.primary_formulation_id}`])];

      let fetchFormulationDetails = await this.productFormulation.findAll({
        where: {
          formulation_id: {
            [Op.in]: uniqueFormulationIds
          },
          status: 1
        },
        attributes: ['formulation_id', 'formulation_name', 'product_id', [Sequelize.col("formulationProductName.product_name"), "product_name"]],
        include: [{
          model: this.product,
          as: 'formulationProductName',
          attributes: [],
          required: true,
        }]
      })

      allPanelists = await this.productFormulationTestResult.findAll({
        where: {
          user_product_formulation_test_id: getProductFormulationTest.id,
        },
        attributes: ["id", "selected_formulation_id", "user_product_formulation_test_id", "feedback_type", "comment", "user_name"],
        includes: [{
          model: this.productFormulationTest,
          as: "productTest",
          required: true
        }]
      })

      const results = uniqueFormulationIds.reduce(
        (acc: Record<string, number>, formulationId) => {
          const count = allPanelists.filter(item => item.selected_formulation_id === +formulationId).length;
          acc[formulationId] = count;
          return acc;
        },
        {}
      );
      const keys = Object.keys(results);
      const [formulationA, formulationB] = keys;
      const countA = results[formulationA];
      const countB = results[formulationB];
      let observation = '';
      let counter = 0;
      if (countA > countB) {
        observation = `${countA} out of the ${allPanelists.length} panelists found the Sample ${formulationA == getProductFormulationTest?.primary_formulation_id ? "P" : this.getNextLabel(counter)} closest to the Control.`;
      } else if (countB > countA) {
        observation = `${countB} out of the ${allPanelists.length} panelists found the Sample ${formulationB == getProductFormulationTest?.primary_formulation_id ? "P" : this.getNextLabel(counter)} closest to the Control.`;
      } else {
        observation = `Both formulations have the same number of panelists finding them closest to the Control.`;
      }

      getProductFormulationTest = JSON.parse(JSON.stringify(getProductFormulationTest))
      getProductFormulationTest["testResults"] = allPanelists || [];
      getProductFormulationTest["allPanelists"] = allPanelists.length || 0;
      getProductFormulationTest["formulations"] = fetchFormulationDetails || [];
      getProductFormulationTest["results"] = results || null;
      getProductFormulationTest["observation"] = observation || '';

      return callback(false, getProductFormulationTest, "PRODUCT00155");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }

  public async getFormulationTriangleTestReportByTestId(formulationId: number, testId: number, callback: Function): Promise<any> {
    try {
      let allPanelists;
      let getProductFormulationTest = await this.productFormulationTest.findOne({
        where: {
          primary_formulation_id: formulationId,
          id: testId,
        },
        include: [{
          model: this.productFormulation,
          attributes: ['formulation_id', 'formulation_name', 'product_id'],
          as: "primaryProductFormulation",
          required: false,
        },
        ]
      });

      if (!getProductFormulationTest) {
        return callback(true, null, 'PRODUCT00156');
      }
      // Split the all_formulation_ids string into an array
      const allFormulationIdsArray = getProductFormulationTest.all_formulation_ids.split(',');

      // Combine primary_formulation_id with allFormulationIdsArray and remove duplicates
      const uniqueFormulationIds = [...new Set([...allFormulationIdsArray, `${getProductFormulationTest.primary_formulation_id}`])];

      let fetchFormulationDetails = await this.productFormulation.findAll({
        where: {
          formulation_id: {
            [Op.in]: uniqueFormulationIds
          },
          status: 1
        },
        attributes: ['formulation_id', 'formulation_name', 'product_id', [Sequelize.col("formulationProductName.product_name"), "product_name"]],
        include: [{
          model: this.product,
          as: 'formulationProductName',
          attributes: [],
          required: true,
        }]
      })

      allPanelists = await this.productFormulationTestResult.findAll({
        where: {
          user_product_formulation_test_id: getProductFormulationTest.id,
        },
        attributes: ["id", "selected_formulation_id", "user_product_formulation_test_id", "feedback_type", "comment", "user_name"],
        includes: [{
          model: this.productFormulationTest,
          as: "productTest",
          required: true
        }]
      })

      const results: Record<string | number, FormulationResult> = uniqueFormulationIds.reduce(
        (acc, formulationId) => {
          const filteredPanelists = allPanelists.filter((item) => item.selected_formulation_id === +formulationId);
          const count = filteredPanelists.length;
      
          const feedbackCounts: FeedbackCounts = filteredPanelists.reduce(
            (counts, feedback) => {
              counts[feedback.feedback_type] = (counts[feedback.feedback_type] || 0) + 1;
              return counts;
            },
            { good: 0, bad: 0 }
          );
      
          if (!acc['formulations']) {
            acc['formulations'] = [];
          }
      
          acc['formulations'].push({ formulationId, count })
      
          if (count !== undefined && feedbackCounts.good !== undefined && feedbackCounts.bad !== undefined) {
            acc.totalCount += feedbackCounts.good + feedbackCounts.bad;
          }
      
          if (feedbackCounts.good !== undefined) {
            acc.totalGood += feedbackCounts.good;
          }
      
          if (feedbackCounts.bad !== undefined) {
            acc.totalBad += feedbackCounts.bad;
          }
      
          return acc;
        },
        { totalCount: 0, totalGood: 0, totalBad: 0 }
      );

      getProductFormulationTest = JSON.parse(JSON.stringify(getProductFormulationTest))
      getProductFormulationTest["testResults"] = allPanelists || [];
      getProductFormulationTest["allPanelists"] = allPanelists.length || 0;
      getProductFormulationTest["formulations"] = fetchFormulationDetails || [];
      getProductFormulationTest["results"] = results || null;

      return callback(false, getProductFormulationTest, "PRODUCT00157");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }


  public async getFormulationHedonicTestReportByTestId(formulationId: number, testId: number, callback: Function): Promise<any> {
    try {
      let allPanelists;
      let averageKpiValueDetails;
      let averageKpiValueArray = [];
      let getProductFormulationTest = await this.productFormulationTest.findOne({
        where: {
          primary_formulation_id: formulationId,
          id: testId,
        },
        include: [{
          model: this.productFormulation,
          attributes: ['formulation_id', 'formulation_name', 'product_id'],
          as: "primaryProductFormulation",
          required: false,
        },
        ]
      });

      if (!getProductFormulationTest) {
        return callback(true, null, 'PRODUCT00158');
      }
      // Split the all_formulation_ids string into an array
      const allFormulationIdsArray = getProductFormulationTest.all_formulation_ids.split(',');

      // Combine primary_formulation_id with allFormulationIdsArray and remove duplicates
      const uniqueFormulationIds = [...new Set([...allFormulationIdsArray, `${getProductFormulationTest.primary_formulation_id}`])];

      // Ensure the primary formulation ID is a string if allFormulationIdsArray contains string IDs
      const primaryFormulationIdStr = `${getProductFormulationTest.primary_formulation_id}`;

      const sortedUniqueFormulationIds = [primaryFormulationIdStr].concat(uniqueFormulationIds.filter(id => id !== primaryFormulationIdStr));

      // Generate formulation codes
      const formulationCodes = {};
      sortedUniqueFormulationIds.forEach((id, index) => {
        // Generate a code from 'A' onwards based on index
        formulationCodes[id] = String.fromCharCode(65 + index); // 97 is the char code for 'a'
      });

      let fetchFormulationDetails = await this.productFormulation.findAll({
        where: {
          formulation_id: {
            [Op.in]: uniqueFormulationIds
          },
          status: 1
        },
        attributes: ['formulation_id', 'formulation_name', 'product_id', 
        [Sequelize.col("formulationProductName.product_name"), "product_name"],
      ],
        include: [{
          model: this.product,
          as: 'formulationProductName',
          attributes: [],
          required: true,
        },
      ]
      })

      // Map over fetchFormulationDetails to include the code
      let fetchFormulationDetailsWithCodes = fetchFormulationDetails.map(formulation => ({
        ...formulation.toJSON(), // Assuming Sequelize v5 or above; adjust as needed
        code: formulationCodes[formulation.formulation_id]
      }));

      for (const id of uniqueFormulationIds){
        averageKpiValueDetails = await this.sensoryTrials.findAll({
          where: {
            user_product_formulation_id: id
          },
          attributes: ['user_product_sensory_evaluation_kpi_id', 'sensory_evaluation_kpi_value', 'user_product_formulation_id', 
          [Sequelize.col("sensoryTrialFormulation.formulation_name"), "formulation_name"], 
          [Sequelize.col("kpiName.sensory_evaluation_kpi"), "kpi_name"],
          [Sequelize.col("sensoryTrialFormulation->formulationProductName.product_name"), "product_name"],
          [Sequelize.fn('AVG', Sequelize.cast(Sequelize.col('sensory_evaluation_kpi_value'), 'FLOAT')), 'averageKpiValue']],
          include: [{
            model: this.productFormulation,
            as: 'sensoryTrialFormulation',
            attributes: [],
            required: true,
            include:[          
              {
              model: this.product,
              as: 'formulationProductName',
              attributes: ['product_name'],
              required: true,
            },    ]
          },
          {
            model: this.sensoryEvaluationKpi,
            as: 'kpiName',
            attributes: [],
            required: true,
          },      
        ],
        group: [
          'user_product_sensory_evaluation_kpi_id', 
          'user_product_formulation_id',
          Sequelize.col("sensoryTrialFormulation.formulation_name"), 
          Sequelize.col("kpiName.sensory_evaluation_kpi")
        ],
        raw: true
        })
        console.log(averageKpiValueDetails);
        averageKpiValueDetails = averageKpiValueDetails.map(detail => ({
          ...detail,
          code: formulationCodes[detail.user_product_formulation_id] // Attach the code
        }));
        averageKpiValueArray.push(...averageKpiValueDetails);
      }

      allPanelists = await this.productFormulationTestResult.findAll({
        where: {
          user_product_formulation_test_id: getProductFormulationTest.id,
        },
        attributes: ["id", "selected_formulation_id", "user_product_formulation_test_id", "feedback_type", "comment", "user_name"],
        includes: [{
          model: this.productFormulationTest,
          as: "productTest",
          required: true
        }]
      })

      getProductFormulationTest = JSON.parse(JSON.stringify(getProductFormulationTest))
      getProductFormulationTest["testResults"] = allPanelists || [];
      getProductFormulationTest["allPanelists"] = allPanelists.length || 0;
      getProductFormulationTest["formulations"] = fetchFormulationDetailsWithCodes || [];
      getProductFormulationTest["averageKpiDetails"] = averageKpiValueArray || [];

      return callback(false, getProductFormulationTest, "PRODUCT00159");
    } catch (error) {
      console.error(error)
      return callback(true, null, "GEN0004");
    }
  }
}

export default new productFormulation()