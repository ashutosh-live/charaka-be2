import { body, check } from "express-validator";

class NotificationsValidation {

    public updateNotificationValidation() {
        return [
            check('id').isNumeric().trim().withMessage("Notification Id should be numeric."),
            body("status").notEmpty().isNumeric().withMessage("Status must be a non empty number."),
        ]
    }
}

export default NotificationsValidation;