import * as fs from 'fs';
import * as moment from 'moment';
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import * as mailer from "../helpers/mailer";

class CronController {

    constructor() {
    }


    public emailReportCron(): any {
 
        let listOfEmailId = process.env.REPORTING_EMAIL_LIST;
        let subject = "Daily Report sheet";
        let body = "";

        let objData: {[key:string]: any} = {};


        plantsModel.getPlantReportDailyDataFromLog(objData, function (error: boolean, data: any) {    
            // console.log("plant",JSON.stringify(data));
                    
            additivesModel.getAdditivesReportDailyDataFromLog(data, function (error: boolean, dataAdd: any) {
                // console.log("additive",JSON.stringify(dataAdd));
                
                var dir = './reports';
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir);
                }

                dir = './reports/'+moment(new Date()).format("YYYY-MM-DD");
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir);
                }

                let fileName = "dailyReport_"+moment(new Date()).format("YYYY-MM-DD")+".xls";
                let path = dir+"/"+fileName;

                var writeStream = fs.createWriteStream(path);

                var header="Reporting date"+"\t"+"User"+"\t"+"Category"+"\t"+"Reviewed"+"\t"+"Review Approved"+"\n";
                writeStream.write(header);

                for (let index in dataAdd) {
                    for (let index1 in dataAdd[index]) {
                        
                        var rowPlant = index+"\t"+(dataAdd[index][index1]['plants']['userName'])+"\t"+"Plants"+"\t"+(dataAdd[index][index1]['plants']["reviewed"])+"\t"+(dataAdd[index][index1]['plants']["reviewApproved"])+"\n";
                        var rowAdditive = index+"\t"+(dataAdd[index][index1]['additives']['userName'])+"\t"+"Additives"+"\t"+(dataAdd[index][index1]['additives']["reviewed"])+"\t"+(dataAdd[index][index1]['additives']["reviewApproved"])+"\n";

                        writeStream.write(rowPlant);
                        writeStream.write(rowAdditive);
                    }
                }


                writeStream.close();

                mailer.sendWithAttachment(process.env.EMAIL_ADDRESS, listOfEmailId, subject, body, fileName, path, (err, result) => {
                    if (err) {
                        console.log(err);
                        console.log("Something went wrong:-Daily Report cron")
                        
                    } else{
                        console.log("Daily Report sent Successfully")

                    }
                    if (fs.existsSync(path)) {
                        fs.unlinkSync(path);
                        fs.rmdirSync(dir);
                    }
                    return false;
                });

            })
        })

    }

}

export default CronController;