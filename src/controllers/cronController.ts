import * as fs from "fs";
import * as moment from "moment";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import * as mailer from "../helpers/mailer";
import productModel from "../models/productModel";
import * as xlsx from "xlsx";
import productFormulationService from "../../src/services/formulationsServices";

class CronController {
  constructor() {}

  public emailReportCron(): any {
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
          function (error: boolean, dataAdd: any) {
            // console.log("additive",JSON.stringify(dataAdd));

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
              moment(new Date()).format("YYYY-MM-DD");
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
   * Related to the JIRA ID (TLGC-140)
   */
  public emailReportCronEnergyDrinks(): any {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
    let subject = process.env.ENERGY_DRINK_REPORT_SUBJECT;
    let body = "";

    productModel.getEnergyDrinkWeeklyReport(function (
      error: boolean,
      dataAdd: any
    ) {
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
        moment(new Date()).format("YYYY-MM-DD");
      let path = dir + "/" + fileName;

      //const header = "Additive Id\tadditiveName\tReplacement ID\tPlant Name\tFunctionality\tPlant Part\tPlant Form\tPreparation\n";
      const header = process.env.ENERGY_DRINK_REPORT_HEADERS;
      const worksheetData = dataAdd.map((item) => [
        item.data.additiveId.toString(),
        item.data.additiveName,
        item.id,
        item.data.plantName.label,
        item.data.functionality.label,
        item.data.plantPart.label,
        item.data.plantForm.label,
        item.data.preparation.label,
      ]);

      const worksheet = xlsx.utils.aoa_to_sheet([
        header.split("\t"),
        ...worksheetData,
      ]);
      const workbook = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1");
      const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

      fs.writeFile(path, buffer, (err) => {
        if (err) {
          console.error("Error writing file:", err);
        } else {
          console.log("Data saved to data.xls");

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
    });
  }

  /**
   * Cron Job to send the reports related to the Product Formulation 
   * Related to the JIRA ID (TLGC-139)
   */
  public emailReportCronProductFormulation(): any {
    let listOfEmailId = process.env.REPORTING_EMAIL_LIST;

    let subject = process.env.PRODUCT_FORMULATION_REPORT_SUBJECT;
    let body = "";

    productFormulationService.getProductFormulationDailyReport(function (
      error: boolean,
      dataAdd: any
    ) {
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
        moment(new Date()).format("YYYY-MM-DD");
      let path = dir + "/" + fileName;

      //const header = "Product Id\tProduct Name\tFormulation Name\tReplacements\tUser Name\tEmail\tPhone\n";
      const header = process.env.PRODUCT_FORMULATION_REPORT_HEADERS;
      const worksheetData = dataAdd.map((item) => [
        item.productId,
        item.productName,
        item.formulationName,
        item.replacement.toString(),
        item.userName,
        item.userEmail,
        item.phones,
      ]);

      const worksheet = xlsx.utils.aoa_to_sheet([
        header.split("\t"),
        ...worksheetData,
      ]);
      const workbook = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1");
      const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

      fs.writeFile(path, buffer, (err) => {
        if (err) {
          console.error("Error writing file:", err);
        } else {
          console.log("Data saved to data.xls");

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
    });
  }
}

export default CronController;
