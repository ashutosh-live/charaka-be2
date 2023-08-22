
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

        this.router.get("/report-list", this.reportController.reportList());
        this.router.get("/charaka-report-list", this.reportController.charakaReportList());
        this.router.post("/get-report", this.reportController.getReportData());
        this.router.post("/get-charaka-report", this.reportController.getCharakaReportData());
        this.router.post("/get-quality-review-pending-to-rework-report", this.reportController.getQualityReviewPendingToReworkData());
        this.router.post("/get-rework-to-quality-review-pending-report", this.reportController.getReworkToQualityReviewReportData());
        this.router.post("/get-research-pending-to-quality-review-report", this.reportController.getResearchPendingToQualityReviewStatus());

        return this.router;
    }
}

export default Report;
