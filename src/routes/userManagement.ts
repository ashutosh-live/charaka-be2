
import * as express from 'express';
import userManagementController from  "../controllers/userManagementController";
import * as multer from'multer';
const upload = multer();

/* GET home page. */

class userManagement {
    private userManagementController: userManagementController;
    private router: express.Router;


    constructor(){
        this.userManagementController = new userManagementController();
        this.router = express.Router();
    }
    public route(): any {

        this.router.get("/get-roles-count",this.userManagementController.getUserRoleCount());

        return this.router;
    }
}

export default userManagement;
