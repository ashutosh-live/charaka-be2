import * as cron from 'node-cron';
import PlantsController from  "../controllers/plantsController";



let plantsController = new PlantsController();


const dailyReportCron = ()=>{
    // if(process.env.APP_ENV == "prod"){
        cron.schedule('0 0 23 * * *', () => {
            console.log("daily report cron start");
            plantsController.emailReportCron();
            console.log("daily report cron complete");
        });
    // }
}

export default {dailyReportCron};