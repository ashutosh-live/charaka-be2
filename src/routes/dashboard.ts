import * as express from 'express';
import DashboardController from "../controllers/dashboardController";
import * as multer from'multer';
const upload = multer();


class Dashboard {

    private dashboardController: DashboardController;
    private router: express.Router;


    constructor() {
        this.dashboardController = new DashboardController();
        this.router = express.Router();
    }

    public route(): any {
        this.router.post("/get-gene-list", this.dashboardController.getGeneList());
        this.router.post("/get-atcc-list", this.dashboardController.getAtccList());

        //Detail page
        this.router.get("/get-gene-detail/:geneId", this.dashboardController.getGeneDetail());

        return this.router;
    }
}

export default Dashboard;
