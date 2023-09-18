import { body, check } from "express-validator";

class NotificationsValidation {

    public updateNotificationValidation() {
        return [
            body("notification_ids").isArray().notEmpty().isNumeric()
            .withMessage("Notification ids must be a non empty array of integers."),
            body("status").notEmpty().isNumeric().withMessage("Status must be a non empty number."),
        ]
    }
}

export default NotificationsValidation;