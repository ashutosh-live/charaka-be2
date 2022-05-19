import * as express from 'express';
import ProductsController from '../controllers/productsController';

class Products {
    private productsController: ProductsController;
    private router: express.Router;


    constructor() {
        this.productsController = new ProductsController();
        this.router = express.Router();
    }
    public route(): any {
        this.router.get("/categories/list", this.productsController.productsCategoriesList());
        this.router.post("/add", this.productsController.addProduct());
        this.router.get("/list", this.productsController.listProducts());
        this.router.delete("/delete/:productId", this.productsController.deleteProduct());
        return this.router;
    }
}

export default Products;
