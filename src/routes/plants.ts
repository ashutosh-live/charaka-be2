
import * as express from 'express';
import PlantsController from "../controllers/plantsController";
import * as multer from'multer';
const upload = multer();


class Plants {

    private plantsController: PlantsController;
    private router: express.Router;


    constructor() {
        this.plantsController = new PlantsController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.post("/add", this.plantsController.addPlants());
        this.router.get("/list", this.plantsController.plantList());
        this.router.get("/detail/:plantId", this.plantsController.plantDetail());
        this.router.put("/update/:plantId", this.plantsController.updatePlant());
        this.router.put("/update-status/:plantId", this.plantsController.updatePlantStatus());
        // this.router.delete("/delete/:plantId",this.plantsController.deletePlant());

        this.router.post("/plant-csv-bulkupload", this.plantsController.csvBulkuploadPlants());
        this.router.post("/json-bulkupload", this.plantsController.jsonBulkuploadPlants());


        this.router.get("/source-list", this.plantsController.getSourceList());
        this.router.get("/form-list", this.plantsController.getFormList());
        this.router.get("/status-list", this.plantsController.getStatusList());
        this.router.get("/last-updated-by-list", this.plantsController.getLastUpdatedBy());
        this.router.get("/assigned-from-list", this.plantsController.getAssignedFromList());
        this.router.get("/assigned-to-list", this.plantsController.getAssignedToList());

        this.router.get("/filters-list", this.plantsController.getFiltersList());

        this.router.post("/get-activity-log/:plantId", this.plantsController.getActivityLog());


        this.router.post("/save-files/:plantId", this.plantsController.saveFilesPlant());
        this.router.put("/set-default-image", this.plantsController.setDefaultImage());
        this.router.delete("/plant-image/:imageId", this.plantsController.deleteImagePlant());
        this.router.get("/plant-image-list/:plantId", this.plantsController.getImagePlantList());
        this.router.get("/plant-image-detail/:imageId", this.plantsController.getImagePlantDetail());

        this.router.put("/update-task", this.plantsController.updatePlantTask());
        this.router.get("/get-plant-count", this.plantsController.getPlantCount());
        this.router.post("/get-plant-list", this.plantsController.getPlantTaskList());
        this.router.get("/get-task-detail/:plantId", this.plantsController.getPlantTaskDetail());
        this.router.delete("/task/:plantTaskId", this.plantsController.deletePlantTaskByid());
        this.router.delete("/all-task/:plantId", this.plantsController.deletePlantTask());
        this.router.get("/search", this.plantsController.seachPlants());
        this.router.get("/search-for-replacement/:functionalitiesId", this.plantsController.seachPlantsReplacement());


        this.router.post("/add-regions", this.plantsController.addPlantRegions());
        this.router.get("/get-regions-list/:plantId", this.plantsController.getPlantRegionsList());
        this.router.get("/get-regions-detail/:plantRegionId", this.plantsController.getPlantRegionsDetail());

        this.router.post("/add-product-categories", this.plantsController.addPlantProductCat());
        // this.router.put("/update-product-categories/:plantProductCatId",this.plantsController.updatePlantProductCat());
        this.router.get("/get-product-categories-list/:plantId", this.plantsController.getPlantProductCatList());
        this.router.get("/get-product-categories-detail/:plantProductCatId", this.plantsController.getProductCatDetail());
        this.router.delete("/product-categories/:plantProductCatId", this.plantsController.deleteProductCatByid());
        this.router.delete("/all-product-categories/:plantId", this.plantsController.deleteProductCat());
        this.router.get("/get-duplicate-plant-name/:plantId", this.plantsController.getDuplicatePlants());
        this.router.post("/mark-plant-original/:plantId", this.plantsController.markPlantAsOriginal());



        this.router.post("/add-food-categories", this.plantsController.addPlantFoodCat());
        // this.router.put("/update-food-categories/:plantFoodCatId",this.plantsController.updatePlantFoodCat());
        this.router.get("/get-food-categories-list/:plantId", this.plantsController.getPlantFoodCatList());
        this.router.get("/get-food-categories-detail/:plantFoodCatId", this.plantsController.getFoodCatDetail());
        this.router.delete("/food-categories/:plantFoodCatId", this.plantsController.deleteFoodCatByid());
        this.router.delete("/all-food-categories/:plantId", this.plantsController.deleteFoodCat());

        this.router.put("/physico-chemical", this.plantsController.updatePhysicoChemicalPlant());

        this.router.put("/nutrional-information", this.plantsController.updateNutrionalInformationPlant());

        this.router.put("/organoleptic", this.plantsController.updateOrganolepticPlant());

        this.router.put("/toxicology", this.plantsController.updateToxicologyPlant());

        this.router.put("/sustainability", this.plantsController.updateSustainabilityPlant());

        this.router.put("/ayurveda", this.plantsController.updateAyurvedaPlant());

        this.router.post("/properties/:plantExtractionId/:plantId", this.plantsController.getPlantProperties());

        this.router.put("/update-properties", this.plantsController.updatePlantProperties());

        this.router.put("/update-sustainability-ayurveda-properties", this.plantsController.updatePlantSusatainAyurveda());


        this.router.post("/add-functionalities", this.plantsController.addFunctionalities());
        this.router.put("/update-functionalities/:plantFunctionalitiesId", this.plantsController.updatePlantFunctionalities());
        this.router.post("/get-functionalities-list/:plantId/:functionalitiesId", this.plantsController.getPlantFunctionalitiesByFunctionalityId());
        this.router.post("/get-functionalities-list/:plantId", this.plantsController.getPlantFunctionalities());
        this.router.post("/get-functionalities-by-plantpart/:plantId/:plantPartId", this.plantsController.getPlantFunctionalitiesByPlantPartId());
        this.router.get("/get-functionalities-detail/:plantFunctionalitiesId", this.plantsController.getPlantFunctionalitiesDetail());
        this.router.delete("/functionalities/:plantFunctionalitiesId", this.plantsController.deleteFunctionalitiesByid());
        this.router.delete("/functionalities-deleted-by-plantpart/:plantId/:plantPartId", this.plantsController.deleteFunctionalitiesByPlantPartId());
        this.router.delete("/all-functionalities/:plantId", this.plantsController.deleteFunctionalities());


        this.router.get("/get-functionalities-list", this.plantsController.getFunctionalitiesList());
        this.router.get("/get-plants-parts-list", this.plantsController.getPlantFormWithPlantPart());
        this.router.get("/get-plants-sub-parts-list", this.plantsController.getPlantSubParts());


        this.router.post("/add-plant-extraction", this.plantsController.addPlantExtraction());
        this.router.put("/update-plant-extraction/:plantExtractionId", this.plantsController.updatePlantExtraction());
        this.router.get("/get-plant-extraction", this.plantsController.getPlantExtraction());
        this.router.post("/get-plant-extraction/:plantId/:plantPartId", this.plantsController.getPlantExtractionByPlantPartId());
        this.router.post("/get-plant-extraction/:plantId", this.plantsController.getPlantExtractionByPlantId());

        this.router.get("/get-form-list-by-plantPartId/:plantPartId", this.plantsController.getPlantFormByPlantPartId());

        // this.router.post("/task-feedback",this.plantsController.addTaskFeedback());
        // this.router.post("/activity-logs",this.plantsController.addActivityLogs());
        this.router.get("/list-paginate", this.plantsController.plantListWithPagination());
        this.router.put("/add-status-to-rework/:plantId", this.plantsController.reworkStatus());
        this.router.post("/search-plant-replacement-suggestion/:plantId/:additiveId", this.plantsController.searchPlantsReplacementSuggestions());

        this.router.post("/add-lab-sample", this.plantsController.addLabSample());
        this.router.post("/get-lab-sample/:plantId", this.plantsController.getLabSampleByPlantId());
        this.router.post("/update-lab-sample", this.plantsController.updateLabSample());
        this.router.get("/get-latest-lab-sample-id", this.plantsController.getLatestLabSampleId());
        this.router.get("/get-lab-samples", this.plantsController.getLabSampleNoList());
        this.router.get("/get-lab-samples/:plantId", this.plantsController.getLabSampleNoListByPlantId());
        this.router.get("/get-geographical-area-list", this.plantsController.getGeographicalAreaList());
        this.router.post("/save-sample-sheet/:labSampleId", upload.any(), this.plantsController.addSheetForLabSamples());
        this.router.post("/save-functionality-sheet/:plantFunctionalityId", upload.any(), this.plantsController.addSheetForfunctionality());
        this.router.post("/get-extractions-list", this.plantsController.getPlantExtractions());
        this.router.get("/extraction-filters-list", this.plantsController.extractionFiltersList());
        this.router.post("/update-lab-sample-by-sample-ids", this.plantsController.updateLabSampleBySampleIDs())
        this.router.post("/save-inventory-documents/:labSampleId", upload.any(), this.plantsController.saveInventoryDocuments());

        return this.router;
    }
}

export default Plants;
