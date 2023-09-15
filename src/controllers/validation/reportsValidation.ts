import { body, check } from "express-validator";

class GetReport {
    public getReport() {
        return [
            body("reportType").notEmpty().withMessage("Please select report type."),
            // body("fromResearchStage").notEmpty().isNumeric().withMessage("Please select from research stage."),
            // body("toResearchStage").notEmpty().isNumeric().withMessage("Please select to research stage."),
        ]
    }

};

export default GetReport;