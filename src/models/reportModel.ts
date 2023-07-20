import * as moment from "moment";
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import { STATUS_OPTION, PLANT_ACTIVITY_LOG_REPORT, ENERGY_DRINK_REPORT, FORMULATION_REPORT, IS_ACTIVE } from "../helpers/constant";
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

  public async getReportist(callback: Function): Promise<any> {
    try {

      let reportsData = await this.reports.findAll({
        attributes: [
          ["report_slug", "value"],
          ["report_title", "label"],
        ],
        where: {
          status: IS_ACTIVE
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
      let responseData;
      let condition: { [k: string]: any } = {};

      condition.limit = request.body && request.body.limit ? request.body.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT) ;
      condition.page = request.body.page || 1;
      condition.offset = condition.page >= 1 ? 0 + (condition.page - 1) * condition.limit : 0;
      condition.startDate = reportData.startDate ? reportData.startDate : null;
      condition.endDate = reportData.endDate ? reportData.endDate : null;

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
      tempData.reportSlug = reportData.reportSlug;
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
            label: dataSet.ReportingDate.toString()
          };

          data.userName = {
            value: dataSet.UserId,
            label: dataSet.UserName,
          };

          data.category = {
            label: dataSet.Category.toString()
          };

          data.reviewed = {
            label: dataSet.Reviewed.toString(),
            value: dataSet.Reviewed,
          };

          data.reviewApproved = {
            label: dataSet.ReviewApproved.toString(),
            value: dataSet.ReviewApproved,
          };

          tempData.rowList.push({
            id: dataSet.Id,
            data: data,
          });
        });

        let slicedData = tempData.rowList.slice(condition.offset);
        let limitedData = slicedData.slice(0, transformedData.length > condition.limit ? condition.limit : transformedData.length);
        tempData.rowList = limitedData;
        
        return callback(false, "REPORT0002", tempData)
      };

      if (responseData && Array.isArray(responseData) && responseData.length) {

        if (reportData.reportSlug == ENERGY_DRINK_REPORT) {
          tempData.totalResultCount = responseData.length;
          responseData.length && responseData.forEach((dataSet:any) => {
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
              label: dataSet.replacement ? dataSet.replacement.toString().trim() : ''
            };

            tempData.rowList.push({
              id: dataSet.productId,
              data: data,
            });
          })
        }

        let slicedData = tempData.rowList.slice(condition.offset);
        let limitedData = slicedData.slice(0, responseData.length > condition.limit ? condition.limit : responseData.length);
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
