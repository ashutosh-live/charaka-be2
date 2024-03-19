import * as express from 'express';
import VersionCodeController from '../controllers/versionCodeController';
import * as multer from 'multer';
const upload = multer();
class VersionCode {
    private versionCodeController: VersionCodeController;
    private router: express.Router;
    constructor() {
        this.versionCodeController = new VersionCodeController();
        this.router = express.Router();
    }
    public route(): any {
        this.router.get("/get-version-codes", this.versionCodeController.versionCodeList());
        
        return this.router;
    }
}
export default VersionCode;