import { body, check } from "express-validator";

class NotificationsValidation {

    public updateNotificationValidation() {
        return [
            check('id').isNumeric().trim().withMessage("Notification Id should be numeric."),
            body("status").notEmpty().isNumeric().withMessage("Status must be a non empty number."),
        ]
    }
    public addNotificationValidation() {
        return [
            body("notification_text").notEmpty().isString().withMessage("Notification Text must be a non empty string."),
        ]
    }
}

export default NotificationsValidation;