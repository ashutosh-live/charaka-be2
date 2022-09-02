import * as cron from "node-cron";
import CronController from "../controllers/cronController";

let cronController = new CronController();

const dailyReportCron = () => {
  //if(process.env.APP_ENV == "prod"){
  cron.schedule("0 33 17 * * *", () => {
    console.log("daily report cron start");
    cronController.emailReportCron();
    console.log("daily report cron complete");
  });
  //}
};


export default { dailyReportCron };
