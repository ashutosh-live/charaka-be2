import * as express from 'express';
import UserProductsController from  "../controllers/userProductsController";


class UserProducts {

    private userProductsController: UserProductsController;
    private router: express.Router;


    constructor(){
        this.userProductsController = new UserProductsController();
        this.router = express.Router();
    }

    public route(): any {
        this.router.post("/add-user-product",this.userProductsController.addUserProduct());
        return this.router;
    }
}
export default UserProducts;