import * as moment from "moment";
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import {
  STATUS_OPTION, PLANT_ACTIVITY_LOG_REPORT, ENERGY_DRINK_REPORT, FORMULATION_REPORT, IS_ACTIVE, PRIMARY_REPLACEMENT_TYPE, PRIMARY_REPLACEMENT_TYPE_LABEL, SECONDARY_REPLACEMENT_TYPE_LABEL
  , ADDITIVE_ASSIGNMENT_STATUS_CHANGES, ADDITIVE_STATUS_CHANGES, FORMULATION_RESULT_REPORT, RESEARCH_PENDING_TO_QUALITY_REVIEW_PENDING_REPORT,ADMIN_REPORT,
  QUALITY_REVIEW_COMPLETE, REWORK_PENDING_STATUS, QUALITY_REVIEW_PENDING, RESEARCH_PENDING
} from "../helpers/constant";
import CronController from "../controllers/cronController";
let cronController = new CronController();
import productFormulationService from "../services/formulationsServices";
import productModel from "../models/productModel";
import adminReport from "../models/adminReportModel";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";

class ReportModel {
  private reports;

  constructor() {
    this.reports = db.define(
      "reports_lookup",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        report_slug: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        report_title: {
          type: DataTypes.STRING,
        },
        report_for: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );

  }

  public async getReportist(callback: Function): Promise<any> {
    try {

      let reportsData = await this.reports.findAll({
        attributes: [
          ["report_slug", "value"],
          ["report_title", "label"],
        ],
        where: {
          status: IS_ACTIVE,
          report_for: "FA"
        }
      });

      reportsData = JSON.parse(JSON.stringify(reportsData));

      return callback(false, "REPORT0001", reportsData);
    } catch (error) {
      console.log(error);
      createLog(error, "getReportist", {}, "reportModel");

      return callback(true, error);
    }
  };


  public async getReportData(reportData, request, callback: Function): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};

      request.body.limit ? condition.limit = request.body.limit : '';
      condition.page = request.body.page || 1;
      condition.offset = 0 + (condition.page - 1) * condition.limit;
      condition.startDate = reportData.startDate ? reportData.startDate : null;
      condition.endDate = reportData.endDate ? reportData.endDate : null;
      condition.fromResearchStage = reportData.fromResearchStage ? reportData.fromResearchStage : null;
      condition.toResearchStage = reportData.toResearchStage ? reportData.toResearchStage : [];

      switch (reportData.reportSlug) {
        case PLANT_ACTIVITY_LOG_REPORT:

          await this.getDailyPlantReportFromActivityLog(condition, function (error: boolean, plantData: any) {
            if (!error) {
              return callback(false, "REPORT0002", plantData);
            }
          })

          break;
        case ENERGY_DRINK_REPORT:

          await this.getEmailReportEnergyDrinks(condition, function (error: boolean, eneryDrinkData: any) {
            if (!error) {
              return callback(false, "REPORT0002", eneryDrinkData);
            }
          });

          break;
        case FORMULATION_REPORT:
          await this.getEmailReportCronProductFormulation(condition, function (error: boolean, productFormulationData) {
            if (!error) {
              return callback(false, "REPORT0002", productFormulationData);
            }
          });
          break;
        
        case ADDITIVE_ASSIGNMENT_STATUS_CHANGES:

          await this.additiveAssignmentStatusChanges(condition, function (error: boolean, code: string, reportData: any) {
            if (!error) {
              return callback(false, 'REPORT0002', reportData);
            } else {
              return callback(true, "REPORT0007", null);
            }
          });
          break;

          case ADDITIVE_STATUS_CHANGES:

            await this.additiveStatusChanges(condition, function (error: boolean, code: string, reportData: any) {
              if (!error) {
                return callback(false, 'REPORT0002', reportData);
              } else {
                return callback(true, "REPORT0007", null);
              }
            });
            break;          

        case RESEARCH_PENDING_TO_QUALITY_REVIEW_PENDING_REPORT:

          await this.getResearchPendingToQualityReviewStatus(condition, function (error: boolean, code: string, reportData: any) {
            if (!error) {
              return callback(false, 'REPORT0002', reportData);
            }
          });
          break;
          case ADMIN_REPORT:

            await this.getAdminReport(condition, function (error: boolean, reportData: any) {
              if (!error) {
                console.log(reportData);
                return callback(false, 'REPORT0002', reportData);
              }
            });
            break;  
        default:
          return callback(true, "REPORT0003" , null);
      }


    } catch (error) {
      console.log(error);
      createLog(error, "getReportData", reportData, "reportModel");

      return callback(true, error);
    }
  };
  public async getAdminReport(condition, callback: Function): Promise<any> {
    try {

      //adminReportData = JSON.parse(JSON.stringify(adminReportData));
     // adminReport.findAllData(condition, function (error: boolean, weeklyEnergyDrinkData: any) {
      await adminReport.findLastData(condition, function (error: boolean, adminReportData: any) {
        
        if (!error) {
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.totalResultCount = adminReportData.length;
          tempData.reportSlug = ADMIN_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.dataSet = adminReportData;
          console.log(adminReportData);

          console.log(tempData);
          return callback(false, tempData);

        };
      })
      
    } catch (error) {
      console.log(error);
      createLog(error, "getAdminReport", { condition: condition }, "adminReportModel");

      return callback(true, error);
    }
  };
  public async getEmailReportEnergyDrinks(condition, callback: Function): Promise<any> {
    try {

      await productModel.getEnergyDrinkWeeklyReport(condition, function (error: boolean, weeklyEnergyDrinkData: any) {
        if (!error) {

          let energyDrinkData =  weeklyEnergyDrinkData.additiveTagsData;
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.totalResultCount = weeklyEnergyDrinkData.totalResultCount;
          tempData.reportSlug = ENERGY_DRINK_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.rowList = [];

          energyDrinkData && energyDrinkData.length && energyDrinkData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.reportingDate = {
              label: dataSet.createdAt ? dataSet.createdAt.toString() : ''
            };

            data.additiveName = {
              value: dataSet.additiveId ? dataSet.additiveId : '',
              label: dataSet.additiveName ? dataSet.additiveName : ''
            };

            data.additiveId = {
              value: dataSet.additiveId ? dataSet.additiveId : '',
              label: dataSet.additiveId ? dataSet.additiveId.toString() : ''
            };

            data.replacementId = {
              value: dataSet.additivesPlantReplacementId ? dataSet.additivesPlantReplacementId : '',
              label: dataSet.additivesPlantReplacementId ? dataSet.additivesPlantReplacementId.toString() : ''
            };

            data.replacementType = {
              label: dataSet.replacementType ? dataSet.replacementType : ''
            };

            data.plantName = {
              value: dataSet.plantId ? dataSet.plantId : '',
              label: dataSet.plantName ? dataSet.plantName.toString() : ''
            };

            data.functionality = {
              value: dataSet.functionalityId ? dataSet.functionalityId : '',
              label: dataSet.functionalityName ? dataSet.functionalityName.toString() : ''
            };

            data.plantPart = {
              value: dataSet.plantPartId ? dataSet.plantPartId : '',
              label: dataSet.plantPartName ? dataSet.plantPartName.toString() : ''
            };

            data.plantForm = {
              value: dataSet.plantFormId ? dataSet.plantFormId : '',
              label: dataSet.plantFormName ? dataSet.plantFormName.toString() : ''
            };

            data.preparation = {
              label: dataSet.preparation ? dataSet.preparation : ''
            };

            tempData.rowList.push({
              id: dataSet.additiveId,
              data: data,
            });
          });
          console.log(tempData);
          return callback(false, tempData);

        };
      })
    } catch (error) {
      console.log(error);
      createLog(error, "getEmailReportEnergyDrinks", { condition: condition }, "reportModel");

      return callback(true, error);
    }
  };



  public async getEmailReportCronProductFormulation(condition, callback: Function): Promise<any> {
    try {

      await productFormulationService.getProductFormulationDailyReport(condition, function (error: boolean, productFormulationData: any) {
        if (!error) {

          let formulationData = productFormulationData.formulationData;

          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = FORMULATION_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = productFormulationData.totalResultCount ? productFormulationData.totalResultCount : 0;
          tempData.rowList = [];

          formulationData && formulationData.length && formulationData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.reportingDate = {
              label: dataSet.createdAt ? dataSet.createdAt.toString() : ''
            };

            data.formulationName = {
              value: dataSet.formulationId ? dataSet.formulationId : '',
              label: dataSet.formulationName ? dataSet.formulationName.toString() : ''
            };

            data.productName = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productName ? dataSet.productName.toString() : ''
            };

            data.replacementGroup = {
              label: dataSet.replacement ? dataSet.replacement : ''
            };

            data.userName = {
              label: dataSet.userName ? dataSet.userName : ''
            };

            data.email = {
              label: dataSet.userEmail ? dataSet.userEmail : ''
            };

            data.phone = {
              label: dataSet.phones ? dataSet.phones : '-'
            };

            tempData.rowList.push({
              id: dataSet.formulationId,
              data: data,
            });
          });

          return callback(false, tempData);

        };
      })
    } catch (error) {
      console.log(error);
      createLog(error, "getEmailReportCronProductFormulation", { condition: condition }, "reportModel");

      return callback(true, error);
    }
  };

  public async getDailyPlantReportFromActivityLog(condition, callback: Function): Promise<any> {
    try {
      let objData: { [key: string]: any } = {};

      await plantsModel.getPlantReportDailyDataFromLog(objData, async function (error: boolean, dailyPlantReport: any) {
        if (!error) {
          await additivesModel.getAdditivesReportDailyDataFromLog(dailyPlantReport, condition, function (error: boolean, plantData: any) {
            if (!error) {

              let responseData = plantData.objData;
              let tempData: { [k: string]: any } = {};
              tempData.page = condition.page;
              tempData.reportSlug = PLANT_ACTIVITY_LOG_REPORT;
              tempData.startDate = condition.startDate;
              tempData.endDate = condition.endDate;
              tempData.rowList = [];
              const transformedData = [];

              if (responseData && Object.keys(responseData).length) {
                for (const date in responseData) {
                  for (const userId in responseData[date]) {
                    const userData = responseData[date][userId];
                    // Validate plants data
                    if (
                      userData.plants &&
                      userData.plants.userName &&
                      userData.plants.reviewed !== undefined &&
                      userData.plants.reviewApproved !== undefined
                    ) {
                      const plantData = {
                        ReportingDate: date,
                        UserId: parseInt(userId),
                        UserName: userData.plants.userName,
                        Category: "plants",
                        Reviewed: userData.plants.reviewed,
                        ReviewApproved: userData.plants.reviewApproved
                      };
                      transformedData.push(plantData);
                    }

                    // Validate additives data
                    if (
                      userData.additives &&
                      userData.additives.userName &&
                      userData.additives.reviewed !== undefined &&
                      userData.additives.reviewApproved !== undefined
                    ) {
                      const additivesData = {
                        ReportingDate: date,
                        UserId: parseInt(userId),
                        UserName: userData.additives.userName,
                        Category: "additives",
                        Reviewed: userData.additives.reviewed,
                        ReviewApproved: userData.additives.reviewApproved
                      };
                      transformedData.push(additivesData);
                    }
                  }
                };

                transformedData.length && transformedData.forEach((dataSet: any) => {
                  tempData.totalResultCount = transformedData.length;
                  let data: { [k: string]: any } = {};

                  data.reportingDate = {
                    label: dataSet.ReportingDate ? dataSet.ReportingDate.toString() :'',
                  };

                  data.userName = {
                    value: dataSet.UserId,
                    label: dataSet.UserName ? dataSet.UserName.toString() : '',
                  };

                  data.category = {
                    label: dataSet.Category ? dataSet.Category.toString() : '',
                  };

                  data.reviewed = {
                    label: dataSet.Reviewed ? dataSet.Reviewed.toString() : '',
                  };

                  data.reviewApproved = {
                    label: dataSet.ReviewApproved.toString(),
                  };

                  tempData.rowList.push({
                    id: dataSet.UserId,
                    data: data,
                  });
                });
              };

              return callback(false, tempData);
            }
          })
        }
      })

    } catch (error) {
      console.log(error);
      createLog(error, "getDailyPlantReportFromActivityLog", { condition: condition }, "reportModel");

      return callback(true, error);
    }
  };

  
 
  public async getCharakaReportist(callback: Function): Promise<any> {
    try {

      let reportsData = await this.reports.findAll({
        attributes: [
          ["report_slug", "value"],
          ["report_title", "label"],
        ],
        where: {
          status: IS_ACTIVE,
          report_for : 'APP'
        }
      });

      reportsData = JSON.parse(JSON.stringify(reportsData));

      return callback(false, "REPORT0001", reportsData);
    } catch (error) {
      console.log(error);
      createLog(error, "getReportist", {}, "reportModel");

      return callback(true, error);
    }
  };

  public async getCharakaReportData(reportData, request, callback: Function): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};

      condition.limit = request.body.limit ? request.body.limit : 0;
      condition.page = request.body.page || 1;
      condition.offset = 0 + (condition.page - 1) * condition.limit;
      condition.startDate = reportData.startDate ? reportData.startDate : null;
      condition.endDate = reportData.endDate ? reportData.endDate : null;
      condition.productName = reportData.productName ? reportData.productName : null;
      condition.productCategoryId = reportData.productCategoryId ? reportData.productCategoryId : null;
      switch (reportData.reportSlug) {
        case FORMULATION_REPORT:
          await this.getCharakaEmailReportCronProductFormulation(condition, function (error: boolean, productFormulationData) {
            if (!error) {
              return callback(false, "REPORT0002", productFormulationData);
            }
          });
          break;
          case FORMULATION_RESULT_REPORT:
            await this.getFormulationResultReport(condition, function (error: boolean, productFormulationData) {
              if (!error) {
                return callback(false, "REPORT0004", productFormulationData);
              }
            });
            break;
        default:
          return callback(true, "REPORT0003" , null);
      }


    } catch (error) {
      console.log(error);
      createLog(error, "getReportData", reportData, "reportModel");

      return callback(true, error);
    }
  };

  public async getCharakaEmailReportCronProductFormulation(condition, callback: Function): Promise<any> {
    try {

      await productFormulationService.getCharakaProductFormulationDailyReport(condition, function (error: boolean, productFormulationData: any) {
        if (!error) {

          let formulationData = productFormulationData.formulationData;
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = FORMULATION_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = productFormulationData.totalResultCount ? productFormulationData.totalResultCount : 0;
          tempData.rowList = [];

          formulationData && formulationData.length && formulationData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.productId = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productId ? dataSet.productId : '',
            };

            data.productName = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productName ? dataSet.productName.toString() : ''
            };

            data.productCreatedBy = {
              label: dataSet.productCreatedBy ? dataSet.productCreatedBy : ''
            };

            data.productCreatedOn = {
              label: dataSet.productCreatedOn ? dataSet.productCreatedOn : ''
            };

            data.formulationCreatedBy = {
              label: dataSet.formulationCreatedBy ? dataSet.formulationCreatedBy : ''
            };

            data.numberOfFormulation = {
              label: dataSet.numberOfFormulation ? dataSet.numberOfFormulation : ''
            };

            data.Draft = {
              label: dataSet.DraftCount ? dataSet.DraftCount : '0'
            };

            data.Approved = {
              label: dataSet.ApprovedCount ? dataSet.ApprovedCount : '0'
            };

            data.Rejected = {
              label: dataSet.RejectedCount ? dataSet.RejectedCount : '0'
            };

            data.Documentation_Complete = {
              label: dataSet.documentation_completeCount ? dataSet.documentation_completeCount : '0'
            };

            data.Trial_Complete = {
              label: dataSet.trial_completeCount ? dataSet.trial_completeCount : '0'
            };

            data.lastUpdatedOn = {
              label: dataSet.lastUpdatedOn ? dataSet.lastUpdatedOn : ''
            };

            data.TotalPrimaryKpi = {
              label: dataSet.totalPrimaryKpi ? dataSet.totalPrimaryKpi : '0'
            };
 
            data.TotalSecondaryKpi = {
              label: dataSet.totalSecondaryKpi ? dataSet.totalSecondaryKpi : '0'
            };

            data.TotalTertiaryKpi = {
              label: dataSet.totalTertiaryKpi ? dataSet.totalTertiaryKpi : '0'
            };

            data.TotalPassPrimaryKpi = {
              label: dataSet.passPrimaryKpi ? dataSet.passPrimaryKpi : '0'
            };

            data.TotalPassSecondaryKpi = {
              label: dataSet.passSecondaryKpi ? dataSet.passSecondaryKpi : '0'
            };
            
            data.TotalPassTertiaryKpi = {
              label: dataSet.passTertiaryKpi ? dataSet.passTertiaryKpi : '0'
            };            
            

            data.PrimaryKpiAcheived = { label: dataSet.passPrimaryKpiPercetage.toFixed(2)+"%" };  
            data.SecondaryKpiAcheived = { label: dataSet.passSecondaryKpiPercetage.toFixed(2)+"%" };  
            data.TertiaryKpiAcheived = { label: dataSet.passTertiaryKpiPercetage.toFixed(2)+"%" };   
            data.mvpCount = { label: dataSet.mvpCount };  

            tempData.rowList.push({
              id: dataSet.formulationId,
              data: data,
            });
          });

          return callback(false, tempData);

        };
      })
    } catch (error) {
      console.log(error);
      createLog(error, "getCharakaEmailReportCronProductFormulation", { condition: condition }, "reportModel");

      return callback(true, error);
    }
  };

  public async getFormulationResultReport(condition, callback: Function): Promise<any> {
    try {

      await productFormulationService.getProductFormulationResultReport(condition, function (error: boolean, productFormulationData: any) {
        if (!error) {
          let formulationData = productFormulationData.formulationData;
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = FORMULATION_RESULT_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = productFormulationData.totalResultCount ? productFormulationData.totalResultCount : 0;
          tempData.rowList = [];
          
          formulationData && formulationData.length && formulationData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};
            data.productId = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productId ? dataSet.productId : '',
            };

            data.productName = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productName ? dataSet.productName.toString() : ''
            };

            
            data.productCategory = {
              label: dataSet.productCategory ? dataSet.productCategory : ''
            };

            data.productCreatedBy = {
              label: dataSet.productCreatedBy ? dataSet.productCreatedBy : ''
            };

            data.productCreatedOn = {
              label: dataSet.productCreatedOn ? dataSet.productCreatedOn : ''
            };

            data.formulationName = {
              value: dataSet.formulationId ? dataSet.formulationId : '',
              label: dataSet.formulationName ? dataSet.formulationName.toString() : ''
            };

            data.formulationCreatedBy = {
              label: dataSet.formulationCreatedBy ? dataSet.formulationCreatedBy : ''
            };
            data.objective ={
              label: dataSet.objective ? dataSet.objective : 'N/A'
            }
            data.inference = {
              label: dataSet.inference ? dataSet.inference : 'N/A'
            }
            data.workflowStatus = {
              label: dataSet.workflowStatus ? dataSet.workflowStatus : 'N/A'
            }
            data.formulationCreatedOn = {
              lable:dataSet.createdOn ? dataSet.createdOn :''
            }
            data.kpiData ={
              label : dataSet.kpiData.length ? dataSet.kpiData.map((kpi:any ) => kpi.name).join(', ') :'-'
            }
            data.formulationResult ={
              label : dataSet.formulationResult === 1 ? 'PASS' : dataSet.formulationResult === 0 ? 'FAIL' : '-'
            }
            data.workflowStatus ={
              label : dataSet.workflowStatus == 'documentation_complete' ? 
               'Documentation Complete' : dataSet.workflowStatus =='trial_complete' ? 'Trial Complete' : dataSet.workflowStatus
            }
            tempData.rowList.push({
              id: dataSet.formulationId,
              data: data,
            });
          });
          return callback(false, tempData);
        };
      })
    } catch (error) {
      console.log(error);
      createLog(error, "getFormulationResultReport", { condition: condition }, "reportModel");

      return callback(true, error);
    }
  };

  public async additiveAssignmentStatusChanges(condition, callback: Function): Promise<any> {
    try {

      if (!condition.fromResearchStage || condition.toResearchStage.length == 0) {
        return callback(true);
      };

      condition.fromResearchStage = condition.fromResearchStage;
      condition.toResearchStage = condition.toResearchStage;

      await additivesModel.additiveAssignmentStatusChanges(condition, function (error: boolean, researchReportData) {
        if (!error) {

          let reworkReportData = researchReportData.researchData;
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = ADDITIVE_ASSIGNMENT_STATUS_CHANGES;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = researchReportData.totalResultCount ? researchReportData.totalResultCount : 0;
          tempData.rowList = [];

          reworkReportData && reworkReportData.length && reworkReportData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.reportingDate = {
              label: dataSet.ReportingDate ? dataSet.ReportingDate.toString() : '',
            };

            data.assignedTo = {
              value: dataSet.reviewerId ? dataSet.reviewerId : '', // It is user whom task is assigned to; 
              label: dataSet.name ? dataSet.name : '',
            };

            data.additive = {
              value: dataSet.additiveId ? dataSet.additiveId : '',
              label: dataSet.additiveName ? dataSet.additiveName.toString() : ''
            };

            data.foodCategory = {
              value: dataSet.foodCategoryId ? dataSet.foodCategoryId : '',
              label: dataSet.foodCategoryName ? dataSet.foodCategoryName : ''
            };

            data.functionality = {
              value: dataSet.functionalityId ? dataSet.functionalityId : '',
              label: dataSet.functionalityName ? dataSet.functionalityName.toString() : ''
            };

            data.toStatus = {
              value: dataSet.workStatus ? dataSet.workStatus : '',
              label: dataSet.workStatusName ? dataSet.workStatusName.toString() : ''
            };

            data.fromStatus = {
              value: dataSet.previousWorkStatus ? dataSet.previousWorkStatus : '',
              label: dataSet.previousWorkStatusName ? dataSet.previousWorkStatusName : '-'
            };

            data.assignedBy = {
              value: dataSet.assignedBy ? dataSet.assignedBy : 0,
              label: dataSet.assignedByName ? dataSet.assignedByName : ''
            };

            tempData.rowList.push({
              id: dataSet.id,
              data: data,
            });
          });

          return callback(false, 'REPORT0005', tempData);
        }
      });

    } catch (error) {
      console.log(error);
      createLog(error, "additiveAssignmentStatusChanges", condition, "reportModel");

      return callback(true, error);
    }
  };

  public async additiveStatusChanges(condition, callback: Function): Promise<any> {
    try {

      if (!condition.fromResearchStage || condition.toResearchStage.length == 0) {
        return callback(true);
      };

      condition.fromResearchStage = condition.fromResearchStage;
      condition.toResearchStage = condition.toResearchStage;

      await additivesModel.additiveStatusChanges(condition, function (error: boolean, researchReportData) {
        if (!error) {

          let reworkReportData = researchReportData.researchData;
          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = ADDITIVE_STATUS_CHANGES;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = researchReportData.totalResultCount ? researchReportData.totalResultCount : 0;
          tempData.rowList = [];

          reworkReportData && reworkReportData.length && reworkReportData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.reportingDate = {
              label: dataSet.ReportingDate ? dataSet.ReportingDate.toString() : '',
            };

            data.assignedTo = {
              value: dataSet.reviewerId ? dataSet.reviewerId : '', // It is user whom task is assigned to; 
              label: dataSet.name ? dataSet.name : '',
            };

            data.additive = {
              value: dataSet.additiveId ? dataSet.additiveId : '',
              label: dataSet.additiveName ? dataSet.additiveName.toString() : ''
            };

            data.foodCategory = {
              value: dataSet.foodCategoryId ? dataSet.foodCategoryId : '',
              label: dataSet.foodCategoryName ? dataSet.foodCategoryName : ''
            };

            data.functionality = {
              value: dataSet.functionalityId ? dataSet.functionalityId : '',
              label: dataSet.functionalityName ? dataSet.functionalityName.toString() : ''
            };

            data.toStatus = {
              value: dataSet.workStatus ? dataSet.workStatus : '',
              label: dataSet.workStatusName ? dataSet.workStatusName.toString() : ''
            };

            data.fromStatus = {
              value: dataSet.previousWorkStatus ? dataSet.previousWorkStatus : '',
              label: dataSet.previousWorkStatusName ? dataSet.previousWorkStatusName : '-'
            };

            data.assignedBy = {
              value: dataSet.assignedBy ? dataSet.assignedBy : 0,
              label: dataSet.assignedByName ? dataSet.assignedByName : ''
            };

            tempData.rowList.push({
              id: dataSet.id,
              data: data,
            });
          });

          return callback(false, 'REPORT0005', tempData);
        }
      });

    } catch (error) {
      console.log(error);
      createLog(error, "additiveAssignmentStatusChanges", condition, "reportModel");

      return callback(true, error);
    }
  };
  public async getResearchPendingToQualityReviewStatus(condition, callback: Function): Promise<any> {
    try {

      condition.fromResearchStage = RESEARCH_PENDING;
      condition.toResearchStage = QUALITY_REVIEW_PENDING;

      await additivesModel.getResearchPendingToQualityReviewData(condition, function (error: boolean, qualityReviewData: any) {
        if (!error) {

          let reworkData = qualityReviewData.additiveData;

          let tempData: { [k: string]: any } = {};
          tempData.page = condition.page;
          tempData.reportSlug = RESEARCH_PENDING_TO_QUALITY_REVIEW_PENDING_REPORT;
          tempData.startDate = condition.startDate;
          tempData.endDate = condition.endDate;
          tempData.totalResultCount = qualityReviewData.totalResultCount ? qualityReviewData.totalResultCount : 0;
          tempData.rowList = [];


          reworkData && reworkData.length && reworkData.forEach((dataSet: any) => {
            let data: { [k: string]: any } = {};

            data.reportingDate = {
              label: dataSet.reportingDate ? dataSet.reportingDate.toString() : '',
            };

            data.user = {
              value: dataSet.userId ? dataSet.userId : '',
              label: dataSet.name ? dataSet.name : '',
            };

            data.additive = {
              value: dataSet.additiveId ? dataSet.additiveId : '',
              label: dataSet.additiveName ? dataSet.additiveName.toString() : ''
            };

            data.foodCategory = {
              value: dataSet.foodCategoryId ? dataSet.foodCategoryId : '',
              label: dataSet.foodCategoryName ? dataSet.foodCategoryName : ''
            };

            data.functionality = {
              value: dataSet.functionalityId ? dataSet.functionalityId : '',
              label: dataSet.functionalityName ? dataSet.functionalityName.toString() : ''
            };

            data.primaryReplacementCount = {
              value: dataSet.primaryCount ? dataSet.primaryCount : 0,
              label: dataSet.primaryCount ? dataSet.primaryCount.toString() : '-'
            };

            data.secondaryReplacementCount = {
              value: dataSet.secondaryCount ? dataSet.secondaryCount : 0,
              label: dataSet.secondaryCount ? dataSet.secondaryCount.toString() : '-'
            };

            data.assignedBy = {
              value: dataSet.createdById ? dataSet.createdById : 0,
              label: dataSet.createdByName ? dataSet.createdByName : ''
            };

            tempData.rowList.push({
              id: dataSet.id,
              data: data,
            });
          });

          return callback(false, 'REPORT0006',tempData);
        }
      });

    } catch (error) {
      console.log(error);
      createLog(error, "getReworkReportData", condition, "reportModel");

      return callback(true, error);
    }
  };


}

export default new ReportModel();
