import * as fs from "fs";
import * as moment from "moment";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import * as mailer from "../helpers/mailer";
import productModel from "../models/productModel";
import * as xlsx from "xlsx";
import productFormulationService from "../services/formulationsServices";
import template from "../helpers/template";
import productCategoryModel from "src/models/productCategoryModel";
import { Op } from "sequelize";
import notificationsModel from "../models/notificationsModel";
import productTeamMemberServices from "../services/productTeamMemberServices";
class CronController {
  private emailTemplates;

  constructor() { 
    this.emailTemplates = template.emailTemplates
  }

  public emailReportCron(callback: Function): any {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
    let subject = "Daily Report sheet";
    let body = "";

    let objData: { [key: string]: any } = {};

    plantsModel.getPlantReportDailyDataFromLog(
      objData,
      function (error: boolean, data: any) {

        additivesModel.getAdditivesReportDailyDataFromLog(
          data,
          null,
          function (error: boolean, plantData: any) {

            let dataAdd = plantData.objData;

            var dir = "./reports";
            if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir);
            }

            dir = "./reports/daily_reports";
            if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir);
            }

            let fileName =
              process.env.REVIEW_METRICS_REPORT +
              "_" +
              moment(new Date()).format("YYYY-MM-DD") + ".xlsx";
            let path = dir + "/" + fileName;

            var writeStream = fs.createWriteStream(path);

            var header =
              "Reporting date" +
              "\t" +
              "User" +
              "\t" +
              "Category" +
              "\t" +
              "Reviewed" +
              "\t" +
              "Review Approved" +
              "\n";
            writeStream.write(header);

            //reviewApproved is the review approved by the user
            //reviewed is the review by the the user

            for (let index in dataAdd) {
              for (let index1 in dataAdd[index]) {
                var rowPlant =
                  index +
                  "\t" +
                  dataAdd[index][index1]["plants"]["userName"] +
                  "\t" +
                  "Plants" +
                  "\t" +
                  dataAdd[index][index1]["plants"]["reviewed"] +
                  "\t" +
                  dataAdd[index][index1]["plants"]["reviewApproved"] +
                  "\n";
                var rowAdditive =
                  index +
                  "\t" +
                  dataAdd[index][index1]["additives"]["userName"] +
                  "\t" +
                  "Additives" +
                  "\t" +
                  dataAdd[index][index1]["additives"]["reviewed"] +
                  "\t" +
                  dataAdd[index][index1]["additives"]["reviewApproved"] +
                  "\n";

                writeStream.write(rowPlant);
                writeStream.write(rowAdditive);
              }
            }

            writeStream.close();

            mailer.sendWithAttachment(
              process.env.EMAIL_ADDRESS,
              listOfEmailId,
              subject,
              body,
              fileName,
              path,
              (err, result) => {
                if (err) {
                  console.log(err);
                  console.log("Something went wrong:-Daily Report cron");
                } else {
                  console.log("Daily Report sent Successfully");
                }
                if (fs.existsSync(path)) {
                  fs.unlinkSync(path);
                  fs.rmdirSync(dir);
                }
                return false;
              }
            );
          }
        );
      }
    );
  }

  /**
   * Cron Job to send the reports related to the Product category = Energy Drink
   * Related to the JIRA ID (TLGC - 140)
   */
  public async emailReportCronEnergyDrinks(callback: Function): Promise<any> {
   let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
   const lastWeekStart = moment().subtract(1, 'weeks').startOf('week').format('YYYY-MM-DD');
   const lastWeekEnd = moment().subtract(1, 'weeks').endOf('week').format('YYYY-MM-DD');

    let templateData = await this.emailTemplates.findOne({
      where: {
        id: process.env.ENERGY_DRINK_REPORT_TEMPLATE_ID
      }
    });
    templateData = JSON.parse(JSON.stringify(templateData));
   
    productModel.getEnergyDrinkWeeklyReport(null, function (error: boolean, weeklyEnergyDrinkData: any) {

      let dataAdd = weeklyEnergyDrinkData.additiveTagsData;

      if (dataAdd && dataAdd.length) {

        var dir = "./reports";
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }

        dir = "./reports/energy_drinks";
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }

        let fileName =
          process.env.ENERGY_DRINK_REPORT_FILENAME +
          "_" +
          moment(new Date()).format("YYYY-MM-DD") + ".xlsx";
        let path = dir + "/" + fileName;

        const header = [                                              // headers for file
          "Additive Id",
          "Additive Name",
          "Replacement ID",
          "Plant Name",
          "Functionality",
          "Plant Part",
          "Plant Form",
          "Preparation",
          "Replacement Type"
        ];

        const worksheetData = dataAdd.map((data) => [
          data.additiveId.toString(),
          data.additiveName,
          data.additivesPlantReplacementId.toString(),
          data.plantName,
          data.functionalityName,
          data.plantPartName,                               // mapping data to headers
          data.plantFormName,
          data.preparation,
          data.replacementType
        ]);

        const worksheet = xlsx.utils.aoa_to_sheet([
          header,                                                      // Adding data to file
          ...worksheetData,
        ]);

        const workbook = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

        let content = templateData.content ? templateData.content : '';
        let body = content.replaceAll('{Content}', `Please find the attached report from ${lastWeekStart} to ${lastWeekEnd} !!`)

        fs.writeFile(path, buffer, { encoding: "binary" }, (err) => {
          if (err) {
            console.error("Error writing file:", err);
          } else {
            console.log("Data saved to data.xls");

            mailer.sendWithAttachment(              // SEND EMAIL WITH ATTACHMENT
              process.env.EMAIL_ADDRESS,
              listOfEmailId,
              templateData.subject,
              body,
              fileName,
              path,
              (err, result) => {
                if (err) {
                  console.log(err);
                  console.log("Something went wrong: Daily Report cron");
                } else {
                  console.log("Daily Report sent Successfully");
                }
                if (fs.existsSync(path)) {
                  fs.unlinkSync(path);
                  fs.rmdirSync(dir);
                }
                return false;
              }
            );
          }
        });

      } else {
        let content = templateData.content ? templateData.content : '';
        content = content.toString().replaceAll('{Content}', `No Record Found for this report !!`)
        mailer.send(process.env.EMAIL_ADDRESS, listOfEmailId, templateData.subject, content, function (err, result) {
          if (err) {
            console.log(err);
          }
          console.log("Response sent Successfully");
        })
      }
    });
  }

  /**
   * Cron Job to send the reports related to the Product Formulation 
   * Related to the JIRA ID (TLGC-139)
   */
  public async emailReportCronProductFormulation( callback: Function): Promise<any> {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;

    let templateData = await this.emailTemplates.findOne({
      where: {
        id: process.env.FORMULATION_REPORT_TEMPLATE_ID
      }
    });
    templateData = JSON.parse(JSON.stringify(templateData));

    productFormulationService.getProductFormulationDailyReport(null, function (error: boolean, productFormulationData: any) {
      let dataAdd = productFormulationData.formulationData;

      if (dataAdd && dataAdd.length) {
        var dir = "./reports";
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }

        dir = "./reports/product_formulation";
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }

        let fileName =
          process.env.PRODUCT_FORMULATION_REPORT_FILENAME +
          "_" +
          moment(new Date()).format("YYYY-MM-DD") + ".xlsx";
        let path = dir + "/" + fileName;

        const header = [
          "Product Id",
          "Product Name",
          "Formulation Name",
          "Replacements",
          "User Name",
          "Email",
          "Phone"
        ];

        const worksheetData = dataAdd.map((item) => [
          item.productId,
          item.productName,
          item.formulationName,
          item.replacement,
          item.userName,
          item.userEmail,
          item.phones,
        ]);

        const worksheet = xlsx.utils.aoa_to_sheet([
          header,
          ...worksheetData,
        ]);
        const workbook = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

        let content = templateData.content ? templateData.content : '';
        let body = content.replaceAll('{Content}', `Please find the attached report for date: ${new Date().toLocaleDateString()} !!`)

        fs.writeFile(path, buffer, (err) => {
          if (err) {
            console.error("Error writing file:", err);
          } else {
            console.log("Data saved to data.xls");

            mailer.sendWithAttachment(
              process.env.EMAIL_ADDRESS,
              listOfEmailId,
              templateData.subject,
              body,
              fileName,
              path,
              (err, result) => {
                if (err) {
                  console.log(err);
                  console.log("Something went wrong: Daily Report cron");
                } else {
                  console.log("Daily Report sent Successfully");
                }

                if (fs.existsSync(path)) {
                  fs.unlinkSync(path);
                  fs.rmdirSync(dir);
                }
                return false;
              }
            );
          }
        })
      } else {
        let content = templateData.content ? templateData.content : '';
        content = content.toString().replaceAll('{Content}', `No Record Found for this report !!`)
        mailer.send(process.env.EMAIL_ADDRESS, listOfEmailId, templateData.subject, content, function (err, result) {
          if (err) {
            console.log(err);
          }
          console.log("Response sent Successfully");
        })
      }
    });
  }

  public async overdueStatusCronProductFormulation( callback: Function): Promise<any>  {
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000); // 48 hours ago
    const seventyTwoHoursAgo = new Date(Date.now() - 72 * 60 * 60 * 1000); // 24 hours ago
    let overdueFormulations = await productModel.productFormulation.findAll({
        where: {
          workflow_status: 'Approved',
          status :1
        },
        include: [
          {
            model : productModel.productformulationWorkflowLogs,
            where : {
              [Op.and] :{
                workflow_status: 'Approved',
              updated_at: {
                [Op.and] :{
                  [Op.lte]: fortyEightHoursAgo,
                  [Op.gte]: seventyTwoHoursAgo,
                }
              },
              }            
            },
            attributes : ["workflow_status", "updated_at"],
            as : "productFormulationWorkflowLogs",
            required : true
          },
          {
            model: productModel.product,
            as: "formulationProductName",
            attributes: ['product_name'],
            required: false,
          }
        ]
      });
    overdueFormulations = JSON.parse(JSON.stringify(overdueFormulations));
    let allNotifications: any = [];
    for (const formulation of overdueFormulations) {
      // Check if the status hasn't changed to "documentation complete"
      if (formulation.workflow_status !== 'documentation_complete') {
        
        const notificationText = `The ${formulation.formulation_name} Formulation of ${formulation.formulationProductName.product_name} Product has not been Document Complete `;
        let teamMembers: any = await (new Promise((resolve)=>{
          productTeamMemberServices.getProductTeamMembers(formulation.product_id, function(err, data){
            resolve(err ? [] : data);
          });
        }));
        let userIds = [];
        userIds = teamMembers.map(data => data.user_id);
        // Make an HTTP request to create notification API endpoint with the notification_text
        const notifs: any = await (new Promise((resolve)=>{
          notificationsModel.addNotificationByUserId(userIds, notificationText, "", function(err, result){
            if (err) {
              console.log(err);
            }
            resolve(err ? [] : result);
            // return callback(false, result, code);
          });
        }));
        allNotifications = allNotifications.concat(notifs);
      }
    }
    return callback(false, allNotifications, "NOTIFICATION0004");
  };

}

export default CronController;
