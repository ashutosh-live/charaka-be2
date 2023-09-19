import * as express from 'express';
import NotificationsController from "../controllers/notificationsController";

class Notifications {
    private notificationsController: NotificationsController;
    private router: express.Router;


    constructor() {
        this.notificationsController = new NotificationsController();
        this.router = express.Router();
    }
    public route(): any {
        this.router.get("/list", this.notificationsController.getNotificationsByUserId());
        this.router.post("/add", this.notificationsController.addNotificationByUserId());
        this.router.put("/update/:id", this.notificationsController.updateNotificationById());
        
        return this.router;
    }
}

export default Notifications;