
import * as express from 'express';
import PlantsController from  "../controllers/plantsController";


class Plants {

    private plantsController: PlantsController;
    private router: express.Router;


    constructor(){
        this.plantsController = new PlantsController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.post("/add",this.plantsController.addPlants());
        this.router.get("/list",this.plantsController.plantList());
        this.router.get("/detail/:plantId",this.plantsController.plantDetail());
        this.router.put("/update/:plantId",this.plantsController.updatePlant());
        // this.router.delete("/delete/:plantId",this.plantsController.deletePlant());

        this.router.get("/source-list",this.plantsController.getSourceList());
        this.router.get("/form-list",this.plantsController.getFormList());
        this.router.get("/status-list",this.plantsController.getStatusList());
        this.router.get("/last-updated-by-list",this.plantsController.getLastUpdatedBy());
        this.router.get("/assinged-from-list",this.plantsController.getAssignedFromList());
        this.router.get("/assinged-to-list",this.plantsController.getAssignedToList());

        this.router.get("/filters-list",this.plantsController.getFiltersList());



        this.router.post("/save-files/:plantId",this.plantsController.saveFilesPlant());
        this.router.put("/set-default-image",this.plantsController.setDefaultImage());
        this.router.delete("/plant-image/:imageId",this.plantsController.deleteImagePlant());
        this.router.get("/plant-image-list/:plantId",this.plantsController.getImagePlantList());
        this.router.get("/plant-image-detail/:imageId",this.plantsController.getImagePlantDetail());

        this.router.put("/update-task",this.plantsController.updatePlantTask());
        this.router.get("/get-plant-count",this.plantsController.getPlantCount());
        this.router.post("/get-plant-list",this.plantsController.getPlantTaskList());
        this.router.get("/get-task-detail/:plantId",this.plantsController.getPlantTaskDetail());
        this.router.delete("/task/:plantTaskId",this.plantsController.deletePlantTaskByid());
        this.router.delete("/all-task/:plantId",this.plantsController.deletePlantTask());
        this.router.get("/search",this.plantsController.seachPlants());


        this.router.post("/add-regions",this.plantsController.addPlantRegions());
        this.router.get("/get-regions-list/:plantId",this.plantsController.getPlantRegionsList());
        this.router.get("/get-regions-detail/:plantRegionId",this.plantsController.getPlantRegionsDetail());

        this.router.post("/add-product-categories",this.plantsController.addPlantProductCat());
        // this.router.put("/update-product-categories/:plantProductCatId",this.plantsController.updatePlantProductCat());
        this.router.get("/get-product-categories-list/:plantId",this.plantsController.getPlantProductCatList());
        this.router.get("/get-product-categories-detail/:plantProductCatId",this.plantsController.getProductCatDetail());
        this.router.delete("/product-categories/:plantProductCatId",this.plantsController.deleteProductCatByid());
        this.router.delete("/all-product-categories/:plantId",this.plantsController.deleteProductCat());

        

        this.router.post("/add-food-categories",this.plantsController.addPlantFoodCat());
        // this.router.put("/update-food-categories/:plantFoodCatId",this.plantsController.updatePlantFoodCat());
        this.router.get("/get-food-categories-list/:plantId",this.plantsController.getPlantFoodCatList());
        this.router.get("/get-food-categories-detail/:plantFoodCatId",this.plantsController.getFoodCatDetail());
        this.router.delete("/food-categories/:plantFoodCatId",this.plantsController.deleteFoodCatByid());
        this.router.delete("/all-food-categories/:plantId",this.plantsController.deleteFoodCat());

        this.router.put("/physico-chemical",this.plantsController.updatePhysicoChemicalPlant());
        this.router.get("/get-physico-chemical-detail/:plantId",this.plantsController.getPhysicoChemicalDetail());
        this.router.get("/get-physico-chemical-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getPhysicoChemicalDetailByPlantPartId());

        this.router.put("/nutrional-information",this.plantsController.updateNutrionalInformationPlant());
        this.router.get("/get-nutrional-information-detail/:plantId",this.plantsController.getNutrionalInformationDetail());
        this.router.get("/get-nutrional-information-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getNutrionalInformationDetailByPlantPartId());

        this.router.put("/organoleptic",this.plantsController.updateOrganolepticPlant());
        this.router.get("/get-organoleptic-detail/:plantId",this.plantsController.getOrganolepticDetail());
        this.router.get("/get-organoleptic-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getOrganolepticDetailByPlantPartId());

        this.router.put("/toxicology",this.plantsController.updateToxicologyPlant());
        this.router.get("/get-toxicology-detail/:plantId",this.plantsController.getToxicologyDetail());
        this.router.get("/get-toxicology-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getToxicologyDetailByPlantPartId());

        this.router.put("/sustainability",this.plantsController.updateSustainabilityPlant());
        this.router.get("/get-sustainability-detail/:plantId",this.plantsController.getSustainabilityDetail());
        this.router.get("/get-sustainability-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getSustainabilityDetailByPlantPartId());

        this.router.put("/ayurveda",this.plantsController.updateAyurvedaPlant());
        this.router.get("/get-ayurveda-detail/:plantId",this.plantsController.getAyurvedaDetail());
        this.router.get("/get-ayurveda-detail-by-plantpart/:plantId/:plantPartId",this.plantsController.getAyurvedaDetailByPlantPartId());

        this.router.post("/add-functionalities",this.plantsController.addFunctionalities());
        this.router.put("/update-functionalities/:plantFunctionalitiesId",this.plantsController.updatePlantFunctionalities());
        this.router.post("/get-functionalities-list/:plantId",this.plantsController.getPlantFunctionalities());
        this.router.post("/get-functionalities-by-plantpart/:plantId/:plantPartId",this.plantsController.getPlantFunctionalitiesByPlantPartId());
        this.router.get("/get-functionalities-detail/:plantFunctionalitiesId",this.plantsController.getPlantFunctionalitiesDetail());
        this.router.delete("/functionalities/:plantFunctionalitiesId",this.plantsController.deleteFunctionalitiesByid());
        this.router.delete("/functionalities-deleted-by-plantpart/:plantId/:plantPartId",this.plantsController.deleteFunctionalitiesByPlantPartId());
        this.router.delete("/all-functionalities/:plantId",this.plantsController.deleteFunctionalities());

        
        this.router.get("/get-functionalities-list",this.plantsController.getFunctionalitiesList());


        this.router.post("/add-plant-processes",this.plantsController.addPlantProcesses());

        // this.router.post("/task-feedback",this.plantsController.addTaskFeedback());
        // this.router.post("/activity-logs",this.plantsController.addActivityLogs());

        return this.router;
    }
}

export default Plants;
