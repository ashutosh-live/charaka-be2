import * as express from 'express';
import AuthRouter from './auth';
import UsersRouter from './userManagement';
import PlantsRouter from './plants';
import DashboardRouter from './dashboard';
import AdditivesRouter from './additives';
import ProductsRouter from './products';
import SuppliersRouter from './suppliers'
import SupportRouter from './support';
import ProjectSettingRouter from './projectSettings';
import AdditiveReplacement from './additiveReplacement';
import ReportRouter from './report';
import NotificationsRouter from './notifications';
import VersionCodeRouter from './versionCode';
import strainApiRoutes from './strainApiRoutes';
import strainSearchRoutes from './strainSearchRoutes';
import GnosRouter from './gnpsCode';

/* GET home page. */

class Api{
	private authRouter : AuthRouter;
	private usersRouter : UsersRouter;
	private plantsRouter: PlantsRouter;
	private dashboardRouter: DashboardRouter;
	private additivesRouter: AdditivesRouter;
	private productsRouter: ProductsRouter;
	private suppliersRouter: SuppliersRouter;
	private supportRouter: SupportRouter;
	private projectSettingRouter: ProjectSettingRouter;
	private additiveReplacementRouter : AdditiveReplacement;
	private reportRouter : ReportRouter;
	private notificationsRouter : NotificationsRouter;
	private versionCodeRouter : VersionCodeRouter;
	private strainApiRouter : strainApiRoutes;
	private strainSearchRouter : strainSearchRoutes;
	private gnpsRouter : GnosRouter;

	private app: express.Application
	constructor(){
	 	this.authRouter = new AuthRouter();
	 	this.usersRouter = new UsersRouter();
	 	this.plantsRouter = new PlantsRouter();
		this.dashboardRouter = new DashboardRouter;
	 	this.additivesRouter = new AdditivesRouter();
		this.productsRouter = new ProductsRouter();
		this.suppliersRouter = new SuppliersRouter();
		this.supportRouter = new SupportRouter();
		this.projectSettingRouter = new ProjectSettingRouter();
		this.additiveReplacementRouter = new AdditiveReplacement();
		this.reportRouter = new ReportRouter();
		this.notificationsRouter = new NotificationsRouter();
		this.versionCodeRouter = new VersionCodeRouter();
		this.strainApiRouter = new strainApiRoutes();
		this.strainSearchRouter = new strainSearchRoutes();
		this.gnpsRouter = new GnosRouter();
		this.app = express();
	}
	public route(): express.Application{
        
		this.app.use("/auth/", this.authRouter.route());
		this.app.use("/users/", this.usersRouter.route());
		this.app.use("/plants/", this.plantsRouter.route());
		this.app.use("/dashboard/", this.dashboardRouter.route());
		this.app.use("/additives/", this.additivesRouter.route());
		this.app.use("/products/", this.productsRouter.route());
		this.app.use("/suppliers/", this.suppliersRouter.route());
		this.app.use("/support/", this.supportRouter.route());
		this.app.use("/project/", this.projectSettingRouter.route());
		this.app.use("/additiveReplacements/", this.additiveReplacementRouter.route());
		this.app.use("/report/", this.reportRouter.route());
		this.app.use("/report/", this.reportRouter.route());
		this.app.use("/notifications/", this.notificationsRouter.route());
		this.app.use("/versionCode/", this.versionCodeRouter.route());
		this.app.use("/strain-api/", this.strainApiRouter.route());
		this.app.use("/strain-search/", this.strainSearchRouter.route());
		this.app.use("/gnps/", this.gnpsRouter.route());

		return this.app;
	}
}

export default Api;
