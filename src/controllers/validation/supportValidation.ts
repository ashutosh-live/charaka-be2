import { body, check } from "express-validator";

class SupportValidation {

    public supportTicketIdValidation() {
        return [
            check('supportTicketId').isNumeric().trim().withMessage("Ticket Id should be numeric.")
        ]
    }
}

export default SupportValidation;