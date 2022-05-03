
import * as express from 'express';
import PlantsController from  "../controllers/plantsController";

/* GET home page. */

class Plants {
    private plantsController: PlantsController;
    private router: express.Router;


    constructor(){
        this.plantsController = new PlantsController();
        this.router = express.Router();
    }
    public route(): any {

        this.router.post("/add",this.plantsController.addPlants());
        // this.router.get("/list",this.plantsController.plantList());
        // this.router.get("/detail/:plantId",this.plantsController.plantDetail());
        // this.router.put("/edit/:plantId",this.plantsController.editPlant());
        // this.router.delete("/delet/:plantId",this.plantsController.deletPlant());

        return this.router;
    }
}

export default Plants;
