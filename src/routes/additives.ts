
import * as express from 'express';
import AdditivesController from  "../controllers/additivesController";
import * as multer from 'multer';
const upload = multer();


class Additives {

    private additivesController: AdditivesController;
    private router: express.Router;


    constructor(){
        this.additivesController = new AdditivesController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.post("/properties/:additiveId",this.additivesController.additivesProperties());
        this.router.put("/update-properties",this.additivesController.updateAdditiveProperties());

        this.router.get("/get-synonyms/:additiveId",this.additivesController.getAdditivesynonyms());
        this.router.post("/synonyms/:additiveId",this.additivesController.addAdditivesynonyms());
        this.router.put("/synonyms/:additiveId/:additiveSynonymId",this.additivesController.updateAdditiveSynonym());
        this.router.delete("/synonyms/:additiveId/:additiveSynonymId",this.additivesController.deleteAdditiveSynonym());

        this.router.put("/update-status/:additiveId",this.additivesController.updateAdditiveStatus());
        this.router.post("/get-additive-list",this.additivesController.getAdditiveTaskList());
        this.router.post("/get-additive-list/:type",this.additivesController.getAdditiveTypeTaskList());

        this.router.post("/get-activity-log/:additiveId",this.additivesController.getActivityLog());

        //additivies lookup apis
        this.router.get("/language-list",this.additivesController.getLanguageList());
        this.router.get("/status-list",this.additivesController.getStatusList());
        this.router.get("/last-updated-by-list",this.additivesController.getLastUpdatedBy());
        this.router.get("/assigned-to-list",this.additivesController.getAssignedToList());
        this.router.get("/additive-fields-lookup",this.additivesController.additiveFieldsLookup());


        this.router.get("/filters-list",this.additivesController.getFiltersList());
        this.router.get("/replacement-filters-list",this.additivesController.getReplacementFiltersList());

        this.router.put("/update-task",this.additivesController.updateAdditiveTask());
        this.router.get("/get-additive-count",this.additivesController.getAdditiveCount());
        this.router.get("/search",this.additivesController.seachAdditives());

        this.router.post("/assign-with-categories",this.additivesController.assignTaskWithCategory());
        this.router.post("/assign-with-categories-list/:additiveId",this.additivesController.assignTaskWithCategoryList());
        this.router.put("/update-work-status/:additiveAssignmentId",this.additivesController.updateWorkStatusForAssignedWithCategories());

        this.router.post("/add-regions",this.additivesController.addAdditivesRegions());
        this.router.get("/get-regions-list/:additiveId",this.additivesController.getAdditivesRegionsList());
        this.router.get("/get-regions-detail/:additiveRegionId",this.additivesController.getAdditiveRegionsDetail());

        this.router.post("/add-product-categories",this.additivesController.addAdditiveProductCat());
        // this.router.put("/update-product-categories/:additiveProductCatId",this.additivesController.updateAdditiveProductCat());
        this.router.get("/get-product-categories-list/:additiveId",this.additivesController.getAdditiveProductCatList());
        this.router.get("/get-product-categories-detail/:additiveProductCatId",this.additivesController.getProductCatDetail());
        this.router.delete("/product-categories/:additiveProductCatId",this.additivesController.deleteProductCatByid());
        this.router.delete("/all-product-categories/:additiveId",this.additivesController.deleteProductCat());

        this.router.post("/add-food-categories",this.additivesController.addAdditiveFoodCat());
        // this.router.put("/update-food-categories/:plantFoodCatId",this.plantsController.updatePlantFoodCat());
        this.router.get("/get-food-categories-list/:additiveId",this.additivesController.getAdditiveFoodCatList());
        this.router.get("/get-food-categories-detail/:additiveFoodCatId",this.additivesController.getFoodCatDetail());
        this.router.delete("/food-categories/:additiveFoodCatId",this.additivesController.deleteFoodCatByid());
        this.router.delete("/all-food-categories/:additiveId",this.additivesController.deleteFoodCat());

        this.router.put("/physico-chemical",this.additivesController.updatePhysicoChemicalAdditives());
        this.router.get("/get-physico-chemical-detail/:additiveId",this.additivesController.getPhysicoChemicalDetail());

        this.router.put("/organoleptic",this.additivesController.updateOrganolepticAdditives());
        this.router.get("/get-organoleptic-detail/:additiveId",this.additivesController.getOrganolepticDetail());


        this.router.post("/add-functionalities",this.additivesController.addFunctionalities());
        this.router.put("/update-functionalities/:additiveFunctionalitiesId",this.additivesController.updateAdditiveFunctionalities());
        this.router.get("/get-functionalities-list/:additiveId",this.additivesController.getAdditiveFunctionalities());
        this.router.get("/get-functionalities-detail/:additiveFunctionalitiesId",this.additivesController.getAdditiveFunctionalitiesDetail());
        this.router.delete("/functionalities/:additiveFunctionalitiesId",this.additivesController.deleteFunctionalitiesByid());
        this.router.delete("/all-functionalities/:additiveId",this.additivesController.deleteFunctionalities());
        
        this.router.post("/add-replacements",this.additivesController.addReplacement());
        this.router.put("/update-replacements/:additiveReplacementId",this.additivesController.updateAdditiveReplacement());
        this.router.post("/get-replacements-list/:additiveId",this.additivesController.getAdditiveReplacement());
        this.router.delete("/replacements/:additiveReplacementId",this.additivesController.deleteReplacementById());
        this.router.get("/get-replacements-comment-history/:additiveReplacementId",this.additivesController.getAdditiveReplacementCommentHistory());

        this.router.post("/add-replacements-regions",this.additivesController.addReplacementRegions());
        this.router.get("/get-replacements-regions/:id",this.additivesController.getAdditiveReplacementRegions());
        this.router.delete("/replacements-regions/:id",this.additivesController.deleteReplacementRegionsById());

        // // this.router.post("/task-feedback",this.plantsController.addTaskFeedback());
        // // this.router.post("/activity-logs",this.plantsController.addActivityLogs());

        this.router.get("/list-paginate", this.additivesController.getAdditivesListWithPagination());
        this.router.put("/add-status-to-rework/:additiveId",this.additivesController.reworkStatus());
        this.router.post("/csv-bulkupload", this.additivesController.csvBulkuploadAdditive());
        this.router.post("/json-bulkupload", this.additivesController.jsonBulkuploadAdditives());
        //
        this.router.delete("/delete-plant-replacement/:additiveReplacementId", this.additivesController.deleteAdditiveReplacement());
        this.router.get("/food-categories-lookup", this.additivesController.getFoodCategories());
        this.router.get("/product-categories-lookup", this.additivesController.getProductCategories());
        this.router.get("/get-additive-replacement-tags/:additiveId/:additiveReplacementId", this.additivesController.getAdditivePlantReplacementTags());
        this.router.get("/additive-assignment-filters-list", this.additivesController.additiveAssignmentFilterList());
        this.router.post("/upload-additive-sheets/animal/:additiveId", upload.any(), this.additivesController.uploadSheetForAnimalBasedAdditives());
        this.router.post("/upload-additive-sheets/ultra/:additiveId", upload.any(), this.additivesController.uploadSheetForUltraBasedAdditives());
        this.router.delete("/delete-additive-sheets/:sampleSheetId", this.additivesController.deleteAdditiveSheets());
        this.router.get("/get-additive-count/:type",this.additivesController.getAdditiveTypeCount());
        this.router.get("/filters-list/:type",this.additivesController.getAnimalUltraFiltersList());
        this.router.post("/assign-with-categories-list",this.additivesController.assignTaskWithCategoryListDashboard());
        this.router.post("/link-extraction-to-additive",this.additivesController.extractionLinkToAdditive());
        this.router.get("/link-preparation-details/:extractionId", this.additivesController.getPlantExtractionByAdditiveId());

        return this.router;
    }
}

export default Additives;
