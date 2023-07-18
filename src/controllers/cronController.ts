import * as fs from "fs";
import * as moment from "moment";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import * as mailer from "../helpers/mailer";
import productModel from "../models/productModel";
import * as xlsx from "xlsx";
import productFormulationService from "../services/formulationsServices";
import template from "../helpers/template";
class CronController {
  private emailTemplates;

  constructor() { 
    this.emailTemplates = template.emailTemplates
  }

  public emailReportCron(isUserRequest: boolean, condition, callback: Function): any {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
    let subject = "Daily Report sheet";
    let body = "";

    let objData: { [key: string]: any } = {};

    plantsModel.getPlantReportDailyDataFromLog(
      objData,
      function (error: boolean, data: any) {
        // console.log("plant",JSON.stringify(data));

        additivesModel.getAdditivesReportDailyDataFromLog(
          data,
          condition,
          function (error: boolean, dataAdd: any) {
            // console.log("additive",JSON.stringify(dataAdd));

            if (isUserRequest) {
              return callback(false, dataAdd);
            } 
            else {  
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
          }
        );
      }
    );
  }

  /**
   * Cron Job to send the reports related to the Product category = Energy Drink
   * Related to the JIRA ID (TLGC - 140)
   */
  public async emailReportCronEnergyDrinks(isUserRequest: boolean, condition, callback: Function): Promise<any> {
   let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
   const lastWeekStart = moment().subtract(1, 'weeks').startOf('week').format('YYYY-MM-DD');
   const lastWeekEnd = moment().subtract(1, 'weeks').endOf('week').format('YYYY-MM-DD');

    let templateData = await this.emailTemplates.findOne({
      where: {
        id: process.env.ENERGY_DRINK_REPORT_TEMPLATE_ID
      }
    });
    templateData = JSON.parse(JSON.stringify(templateData));
   
    productModel.getEnergyDrinkWeeklyReport(condition, function ( error: boolean, dataAdd: any ) {

      if (isUserRequest) {
        return callback(false, dataAdd);
      } else {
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
          ];

          const worksheetData = dataAdd.map((item) => [
            item.data.additiveId.toString(),
            item.data.additiveName,
            item.id.toString(),
            item.data.plantName.label,
            item.data.functionality.label,
            item.data.plantPart.label,                               // mapping data to headers
            item.data.plantForm.label,
            item.data.preparation.label,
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
      }
    });
  }

  /**
   * Cron Job to send the reports related to the Product Formulation 
   * Related to the JIRA ID (TLGC-139)
   */
  public async emailReportCronProductFormulation(isUserRequest: boolean, condition, callback: Function): Promise<any> {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;

    let templateData = await this.emailTemplates.findOne({
      where: {
        id: process.env.FORMULATION_REPORT_TEMPLATE_ID
      }
    });
    templateData = JSON.parse(JSON.stringify(templateData));

    productFormulationService.getProductFormulationDailyReport(condition, function (error: boolean, dataAdd: any) {

      if (!isUserRequest) {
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
      } else {
        return callback(false, dataAdd);
      }
    });
  }
}

export default CronController;
