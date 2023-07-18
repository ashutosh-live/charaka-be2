
import * as express from 'express';
import ReportController from  "../controllers/reportController";
import * as multer from'multer';
const upload = multer();

/* GET home page. */

class Report {
    private reportController: ReportController;
    private router: express.Router;


    constructor(){
        this.reportController = new ReportController();
        this.router = express.Router();
    }
    public route(): any {

        this.router.post("/report-list", this.reportController.reportList());
        this.router.post("/get-report", this.reportController.getReportData());

        return this.router;
    }
}

export default Report;
