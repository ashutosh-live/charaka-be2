
import * as express from 'express';
import AdditiveReplacementController from  "../controllers/additiveReplacementController";
import * as multer from 'multer';
const upload = multer();


class Additives {

    private replacementController: AdditiveReplacementController;
    private router: express.Router;


    constructor(){
        this.replacementController = new AdditiveReplacementController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.delete("/delete-plant-replacement/:additiveReplacementId", this.replacementController.deleteAdditiveReplacement());
        this.router.post("/create-replacement-group/:additiveId", this.replacementController.createAdditiveReplacementGroup());
        this.router.put("/update-replacement-group/:additiveId/:groupId", this.replacementController.updateAdditiveReplacementGroup());
        this.router.delete("/delete-replacement-group/:additiveId/:groupId", this.replacementController.deleteAdditiveReplacementGroup());
        this.router.get("/get-additive-replacement-groups/:additiveId", this.replacementController.getAdditiveReplacementGroups());
        this.router.get("/food-categories-lookup", this.replacementController.getFoodCategories());
        this.router.get("/product-categories-lookup", this.replacementController.getProductCategories());
        this.router.get("/replacement-group-log-tags", this.replacementController.getReplacementGroupLogTags());
        this.router.post("/create-replacement-group-logs/:additiveId/:additiveReplacementGroupId", upload.any(), this.replacementController.addLogForGroupReplacement());
        this.router.post("/update-replacement-group-logs/:additiveId/:additiveReplacementGroupId/:additiveReplacementLogId", upload.any(), this.replacementController.updateAdditiveReplacementGroupLog());
        this.router.get("/additive-replacement-group-log-details/:additiveId/:additiveReplacementGroupId", this.replacementController.getAdditiveReplacementGroupLogDetail());
        this.router.put("/update-replacement-group-log-status/:additiveId/:additiveReplacementGroupId", this.replacementController.approveAdditiveReplacementGroup());
        this.router.put("/update-replacement-tags/:additiveId/:additiveReplacementId", this.replacementController.updateAdditiveReplacementTags());
        this.router.get("/get-additive-replacement-tags/:additiveId/:additiveReplacementId", this.replacementController.getAdditivePlantReplacementTags());
        this.router.get("/replacement-group-properties/:replacementGroupId",this.replacementController.getReplacementGroupProperties());
        this.router.put("/update-replacement-group-properties/:replacementGroupId",this.replacementController.updateReplacementGroupProperties());
        return this.router;
    }
}