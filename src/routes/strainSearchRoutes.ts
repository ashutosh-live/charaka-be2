import * as express from 'express';
import StrainApiController from '../controllers/strainApiController';
import * as multer from 'multer';
import strainSearchController from '../controllers/strainSearchController';
const upload = multer();
class strainSearchRoutes {
    private strainSearchControllerInstance: strainSearchController;
    private router: express.Router;
    constructor() {
        this.strainSearchControllerInstance = new strainSearchController();
        this.router = express.Router();
    }
    public route(): any {
// Search routes
        this.router.post('/find-matching-strains', this.strainSearchControllerInstance.findMatchingStrains());
        this.router.post('/comprehensive-search', this.strainSearchControllerInstance.comprehensiveSearch());
        this.router.post('/get-recommendations', this.strainSearchControllerInstance.getRecommendations());


        return this.router;
    }
}
export default strainSearchRoutes;