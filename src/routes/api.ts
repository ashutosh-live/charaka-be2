import * as express from 'express';
import AuthRouter from './auth';
import PlantsRouter from './plants';
import AdditivesRouter from './additives';

/* GET home page. */

class Api{
	private authRouter : AuthRouter;
	private plantsRouter : PlantsRouter;
	private additivesRouter : AdditivesRouter;
	private app: express.Application
	constructor(){
	 	this.authRouter = new AuthRouter();
	 	this.plantsRouter = new PlantsRouter();
	 	this.additivesRouter = new AdditivesRouter();
		this.app = express();
	}
	public route(): express.Application{
        
		this.app.use("/auth/", this.authRouter.route());
		this.app.use("/plants/", this.plantsRouter.route());
		this.app.use("/additives/", this.additivesRouter.route());

        
		return this.app;
	}
}

export default Api;
