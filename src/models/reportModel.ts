import * as moment from "moment";
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import { STATUS_OPTION, PLANT_ACTIVITY_LOG_REPORT, ENERGY_DRINK_REPORT, FORMULATION_REPORT } from "../helpers/constant";
import CronController from "../controllers/cronController";
let cronController = new CronController();

class ReportModel {
  private reports;

  constructor() {
    this.reports = db.define(
      "reports-lookup",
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

  public async getReportist(requestData, callback: Function): Promise<any> {
    try {
      let limit = requestData.limit ? requestData.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = requestData.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};

      let sortingSet = [["id", "DESC"]];
      condition.order = sortingSet;
      condition.limit = limit;


      let reportWhereCondition: { [k: string]: any } = {};

      if (requestData.reportFor !== undefined && requestData.reportFor !== null) {
        reportWhereCondition.report_for = requestData.reportFor;
      };

      if (Object.keys(reportWhereCondition).length) {
        condition.where = reportWhereCondition;
      };

      condition.attributes = [
        ["id", "reportId"],
        ["report_title", "reportTitle"],
        ["status", "status"],
      ];

      let reportsData = await this.reports.findAll(condition);

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;

      let reportCount = await this.reports.count(condition);

      reportsData = JSON.parse(JSON.stringify(reportsData));

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = reportCount;
      tempData.rowList = [];

      reportsData.forEach(async (dataSet) => {
        let statusData = STATUS_OPTION.map((status) => {
          if (status.value == dataSet.status) {
            return status;
          }
        });

        let data: { [k: string]: any } = {};

        data.reportTitle = {
          label: dataSet.reportTitle,
        };

        data.currentStatus = {
          label: statusData[0].label,
        };

        tempData.rowList.push({
          id: dataSet.reportId,
          data: data,
        });
      });

      return callback(false, "REPORT0001", tempData);
    } catch (error) {
      console.log(error);
      createLog(error, "getReportist", requestData, "reportModel");

      return callback(true, error);
    }
  };


  public async getReportData(reportData, request, callback: Function): Promise<any> {
    try {
      let responseData;
      let condition: { [k: string]: any } = {};

      condition.limit = request.body && request.body.limit ? request.body.limit : process.env.DEFAULT_RECORDS_LIMIT;
      condition.page = request.body.page || 1;
      condition.offset = condition.page >= 1 ? 0 + (condition.page - 1) * condition.limit : 0;
      condition.dateRange = reportData.dateRange ? reportData.dateRange : null;

      switch (reportData.reportSlug) {
        case PLANT_ACTIVITY_LOG_REPORT:
          responseData = await new Promise((resolve) => {
            cronController.emailReportCron(true, condition, function (error: boolean, data: any) {
              if (!error) {
                resolve(data);
              }
            });
          });
          break;
        case ENERGY_DRINK_REPORT:
          responseData = await new Promise((resolve) => {
            cronController.emailReportCronEnergyDrinks(true, condition, function (error: boolean, data: any) {
              if (!error) {
                resolve(data);
              }
            });
          });
          break;
        case FORMULATION_REPORT:
          responseData = await new Promise((resolve) => {
            cronController.emailReportCronProductFormulation(true, condition, function (error: boolean, data: any) {
              if (!error) {
                resolve(data);
              }
            });
          });
          break;
        default:
          break;
      }

      let response;

      let tempData: { [k: string]: any } = {};
      tempData.page = condition.page;
      tempData.totalResultCount = 0;
      tempData.rowList = [];
      const transformedData = [];
      let id = 1;

      if (responseData && !Array.isArray(responseData)) {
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
                Id: id,
                ReportingDate: date,
                UserId: parseInt(userId),
                UserName: userData.plants.userName,
                Category: "plants",
                Reviewed: userData.plants.reviewed,
                ReviewApproved: userData.plants.reviewApproved
              };
              transformedData.push(plantData);
              id++;
            }
        
            // Validate additives data
            if (
              userData.additives &&
              userData.additives.userName &&
              userData.additives.reviewed !== undefined &&
              userData.additives.reviewApproved !== undefined
            ) {
              const additivesData = {
                Id: id,
                ReportingDate: date,
                UserId: parseInt(userId),
                UserName: userData.additives.userName,
                Category: "additives",
                Reviewed: userData.additives.reviewed,
                ReviewApproved: userData.additives.reviewApproved
              };
              transformedData.push(additivesData);
              id++;
            }
          }          
        };

        tempData.totalResultCount = transformedData.length;
      
        transformedData.length && transformedData.forEach((dataSet: any) => {
          let data: { [k: string]: any } = {};

          data.reportingDate = {
            label: dataSet.ReportingDate,
          };

          data.userName = {
            value: dataSet.UserId,
            label: dataSet.UserName,
          };

          data.category = {
            label: dataSet.Category,
          };

          data.reviewed = {
            label: dataSet.Reviewed,
          };

          data.reviewApproved = {
            label: dataSet.ReviewApproved,
          };

          tempData.rowList.push({
            id: dataSet.Id,
            data: data,
          });
        });

        let slicedData = tempData.rowList.slice(condition.offset);
        let limitedData = slicedData.slice(0, condition.limit);
        tempData.rowList = limitedData;

        return callback(false, "REPORT0002", tempData)
      };

      if (responseData && Array.isArray(responseData) && responseData.length) {

        if (reportData.reportSlug == ENERGY_DRINK_REPORT) {
          tempData.totalResultCount = responseData.length;
          responseData.length && responseData.forEach((dataSet:any) => {
            console.log(dataSet,'dataSet-->>')
            dataSet.data.additiveName = {
              value: dataSet.data.additiveId,
              label: dataSet.data.additiveName,
            };

            delete dataSet.data.additiveId;

            tempData.rowList.push({
              id: dataSet.id,
              data: dataSet.data,
            });
  
          });
        };
        
        if (reportData.reportSlug == FORMULATION_REPORT) {
          responseData.length && responseData.forEach((dataSet: any) => {
            tempData.totalResultCount = responseData.length
            let data: { [k: string]: any } = {};
            console.log(dataSet,'dataSet')
            data.productName = {
              value: dataSet.productId ? dataSet.productId : '',
              label: dataSet.productName ? dataSet.productName : '',
            };

            data.formulationName = {
              value: dataSet.formulationId ? dataSet.formulationId : '',
              label: dataSet.formulationName ? dataSet.formulationName : '',
            };

            data.userName = {
              label: dataSet.userName ? dataSet.userName : '',
            };

            data.userEmail = {
              label: dataSet.userEmail ? dataSet.userEmail : '',
            };

            data.phone = {
              label: dataSet.phones ? dataSet.phones : '',
            };

            data.replacementGroup = {
              label: dataSet.replacement ? dataSet.replacement.replace(/\\("|')/g, '') : ''
            };

            tempData.rowList.push({
              id: dataSet.productId,
              data: data,
            });
          })
        }

        let slicedData = tempData.rowList.slice(condition.offset);
        let limitedData = slicedData.slice(0, condition.limit);

        tempData.rowList = limitedData;

        return callback(false, "REPORT0002", tempData);
      }

      return callback(true, "GEN0009", null);

    } catch (error) {
      console.log(error);
      createLog(error, "getReportData", reportData, "reportModel");

      return callback(true, error);
    }
  }


}

export default new ReportModel();
