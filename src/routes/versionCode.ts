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
        this.router.post("/get-smart-search", this.versionCodeController.getSmartSearch());
        this.router.post("/get-smart-search/chatGpt", this.versionCodeController.callChatGpt());
        this.router.post("/get-smart-search/deepSeek", this.versionCodeController.callDeepSeek());
        this.router.post("/get-smart-search/claude", this.versionCodeController.callClaude());
        this.router.post("/summarize", this.versionCodeController.getSummarizeSearch());

        this.router.get("/get-search-term", this.versionCodeController.getSearchTerm());
        this.router.post("/get-summarize-results", this.versionCodeController.getSummarizeResult());

        return this.router;
    }
}
export default VersionCode;