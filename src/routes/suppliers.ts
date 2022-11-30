
import * as express from 'express';
import SuppliersController from '../controllers/suppliersController';


class Suppliers {

    private suppliersController: SuppliersController;
    private router: express.Router;


    constructor(){
        this.suppliersController = new SuppliersController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.get("/list",this.suppliersController.getSuppliersList());

        return this.router;
    }
}

export default Suppliers;
