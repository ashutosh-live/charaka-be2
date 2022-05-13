
import * as express from 'express';
import AdditivesController from  "../controllers/additivesController";


class Additives {

    private additivesController: AdditivesController;
    private router: express.Router;


    constructor(){
        this.additivesController = new AdditivesController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.post("/add",this.additivesController.addAdditives());
        this.router.get("/list",this.additivesController.additivesList());
        this.router.get("/detail/:plantId",this.additivesController.additivesDetail());
        this.router.put("/update/:additiveId",this.additivesController.updateAdditives());
        // this.router.delete("/delete/:plantId",this.plantsController.deletePlant());

        this.router.put("/update-task",this.additivesController.updateAdditiveTask());
        // this.router.post("/get-additive-list",this.additivesController.getAdditiveTaskList());
        this.router.get("/get-task-detail/:additiveId",this.additivesController.getAdditiveTaskDetail());
        this.router.delete("/task/:additiveTaskId",this.additivesController.deleteAdditiveTaskByid());
        // this.router.delete("/all-task/:plantId",this.plantsController.deletePlantTask());
        this.router.get("/search",this.additivesController.seachAdditives());


        // this.router.post("/add-regions",this.plantsController.addPlantRegions());
        // this.router.get("/get-regions-list/:plantId",this.plantsController.getPlantRegionsList());
        // this.router.get("/get-regions-detail/:plantRegionId",this.plantsController.getPlantRegionsDetail());

        // this.router.post("/add-product-categories",this.plantsController.addPlantProductCat());
        // // this.router.put("/update-product-categories/:plantProductCatId",this.plantsController.updatePlantProductCat());
        // this.router.get("/get-product-categories-list/:plantId",this.plantsController.getPlantProductCatList());
        // this.router.get("/get-product-categories-detail/:plantProductCatId",this.plantsController.getProductCatDetail());
        // this.router.delete("/product-categories/:plantProductCatId",this.plantsController.deleteProductCatByid());
        // this.router.delete("/all-product-categories/:plantId",this.plantsController.deleteProductCat());

        // this.router.post("/add-food-categories",this.plantsController.addPlantFoodCat());
        // // this.router.put("/update-food-categories/:plantFoodCatId",this.plantsController.updatePlantFoodCat());
        // this.router.get("/get-food-categories-list/:plantId",this.plantsController.getPlantFoodCatList());
        // this.router.get("/get-food-categories-detail/:plantFoodCatId",this.plantsController.getFoodCatDetail());
        // this.router.delete("/food-categories/:plantFoodCatId",this.plantsController.deleteFoodCatByid());
        // this.router.delete("/all-food-categories/:plantId",this.plantsController.deleteFoodCat());

        // this.router.put("/physico-chemical",this.plantsController.updatePhysicoChemicalPlant());
        // this.router.get("/get-physico-chemical-detail/:plantId",this.plantsController.getPhysicoChemicalDetail());

        // this.router.put("/nutrional-information",this.plantsController.updateNutrionalInformationPlant());
        // this.router.get("/get-nutrional-information-detail/:plantId",this.plantsController.getNutrionalInformationDetail());

        // this.router.put("/organoleptic",this.plantsController.updateOrganolepticPlant());
        // this.router.get("/get-organoleptic-detail/:plantId",this.plantsController.getOrganolepticDetail());


        // this.router.post("/add-functionalities",this.plantsController.addFunctionalities());
        // this.router.put("/update-functionalities/:plantFunctionalitiesId",this.plantsController.updatePlantFunctionalities());
        // this.router.get("/get-functionalities-list/:plantId",this.plantsController.getPlantFunctionalities());
        // this.router.get("/get-functionalities-detail/:plantFunctionalitiesId",this.plantsController.getPlantFunctionalitiesDetail());
        // this.router.delete("/functionalities/:plantFunctionalitiesId",this.plantsController.deleteFunctionalitiesByid());
        // this.router.delete("/all-functionalities/:plantId",this.plantsController.deleteFunctionalities());

        

        // // this.router.post("/task-feedback",this.plantsController.addTaskFeedback());
        // // this.router.post("/activity-logs",this.plantsController.addActivityLogs());

        return this.router;
    }
}

export default Additives;
