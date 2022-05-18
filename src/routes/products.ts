import * as express from 'express';
import productsController from  "../controllers/productsController";


class products {

    private productsController: productsController;
    private router: express.Router;


    constructor(){
        this.productsController = new productsController();
        this.router = express.Router();
    }

    public route(): any {
        this.router.post("products/add",this.productsController.addProduct());
        return this.router;
    }
}
export default products;