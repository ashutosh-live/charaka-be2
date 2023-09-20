import { body, check } from "express-validator";

class NotificationsValidation {

    public updateNotificationValidation() {
        return [
            body("notification_ids").isArray().notEmpty().isNumeric()
            .withMessage("Notification ids must be a non empty array of integers."),
            body("status").notEmpty().isNumeric().withMessage("Status must be a non empty number."),
        ]
    }
    public addNotificationValidation() {
        return [
            body("user_id").notEmpty().isString().withMessage("User Id must be a non empty integer."),
            body("notification_text").notEmpty().isString().withMessage("Notification Text must be a non empty string."),
        ]
    }
}

export default NotificationsValidation;