import * as express from 'express';
import GnpsController from '../controllers/gnpsController';
import * as multer from 'multer';
const upload = multer();
class Gnps {
    private gnpsController: GnpsController;
    private router: express.Router;
    constructor() {
        this.gnpsController = new GnpsController();
        this.router = express.Router();
    }
    public route(): any {
        this.router.post("/search-by-usi", this.gnpsController.searchByUSI());
        this.router.post("/find-strains-by-formula", this.gnpsController.findStrainsByFormula());
        this.router.post("/find-strains-by-smiles", this.gnpsController.findStrainsBySmiles());

        return this.router;
    }
}
export default Gnps;