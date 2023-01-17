
import * as express from 'express';
import ProjectController from '../controllers/projectController';


class Project {

    private projectController: ProjectController;
    private router: express.Router;


    constructor(){
        this.projectController = new ProjectController();
        this.router = express.Router();
    }

    public route(): any {

        this.router.post("/get-project-settings",this.projectController.getProjectSetting());
        //this.router.put("/update-properties",this.projectController.updateAdditiveProperties());

        
        return this.router;
    }
}

export default Project;
