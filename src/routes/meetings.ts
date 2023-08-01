import * as express from 'express';
import meetingController from  "../controllers/meetingController";
import * as multer from'multer';
const upload = multer();

/* GET home page. */

class meeting {
    private meetingController: meetingController;
    private router: express.Router;


    constructor(){
        this.meetingController = new meetingController();
        this.router = express.Router();
    }
    public route(): any {

        this.router.post("/add", upload.any(), this.meetingController.addMeeting());

        return this.router;
    }
}

export default meeting;
