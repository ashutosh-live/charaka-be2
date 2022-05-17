import * as express from 'express';
import AuthRouter from './auth';
import PlantsRouter from './plants';
import AdditivesRouter from './additives';
import UserProductsRouter from './userProducts';

/* GET home page. */

class Api{
	private authRouter : AuthRouter;
	private plantsRouter : PlantsRouter;
	private additivesRouter : AdditivesRouter;
	private userProductsRouter: UserProductsRouter;
	private app: express.Application;
	constructor(){
	 	this.authRouter = new AuthRouter();
	 	this.plantsRouter = new PlantsRouter();
		this.userProductsRouter = new UserProductsRouter();
	 	this.additivesRouter = new AdditivesRouter();
		this.app = express();
	}
	public route(): express.Application{
        
		this.app.use("/auth/", this.authRouter.route());
		this.app.use("/plants/", this.plantsRouter.route());
		this.app.use("/additives/", this.additivesRouter.route());
		this.app.use("/user-products/", this.userProductsRouter.route());

        
		return this.app;
	}
}

export default Api;
