import * as express from 'express';
import AuthRouter from './auth';
import PlantsRouter from './plants';

/* GET home page. */

class Api{
	private authRouter : AuthRouter;
	private plantsRouter : PlantsRouter;
	private app: express.Application
	constructor(){
	 	this.authRouter = new AuthRouter();
	 	this.plantsRouter = new PlantsRouter();
		this.app = express();
	}
	public route(): express.Application{
        
		this.app.use("/auth/", this.authRouter.route());
		this.app.use("/plants/", this.plantsRouter.route());

        
		return this.app;
	}
}

export default Api;
