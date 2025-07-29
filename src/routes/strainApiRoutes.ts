import * as express from 'express';
import StrainApiController from '../controllers/strainApiController';
import * as multer from 'multer';
const upload = multer();
class strainApiRoutes {
    private strainApiController: StrainApiController;
    private router: express.Router;
    constructor() {
        this.strainApiController = new StrainApiController();
        this.router = express.Router();
    }
    public route(): any {
        // PubChem routes
        this.router.post('/pubchem-data', this.strainApiController.fetchPubChemData());

        // UniProt routes
        this.router.post('/uniprot-data', this.strainApiController.fetchUniProtData());

        // Literature routes
        this.router.post('/literature-data', this.strainApiController.fetchLiteratureData());
        this.router.post('/search-literature', this.strainApiController.searchLiterature());

        // Pathway routes
        this.router.post('/search-pathways', this.strainApiController.searchPathways());

        // Health check
        this.router.get('/health-check', this.strainApiController.checkAPIHealth());

        return this.router;
    }
}
export default strainApiRoutes;