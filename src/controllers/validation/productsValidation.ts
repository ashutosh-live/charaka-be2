import { body, check } from "express-validator";

class AddProduct {
    public addProduct() {
        return [
            body("product_name").isLength({ min: 1, max: 50 }).trim().withMessage("Product name cannot be empty."),
            body("product_category_id").isNumeric().withMessage("Invalid Product Category."),
            body("food_category_id").isNumeric().withMessage("Invalid Food Category."),
            body("product_description").isLength({ max: 5000 }).trim().withMessage("Product description cannot be of more than 5000 chars."),


            // Sanitize fields.
            body("product_name").escape(),
            body("product_category_id").escape(),
            body("food_category_id").escape(),
            body("product_description").escape(),
        ]
    }
    public addProductTeamMember() {
        return [
            body("user_product_id").isNumeric().withMessage("Invalid Product."),
            body("teamMembers").isArray().notEmpty().withMessage('Please add team members'),

            // Sanitize fields.
            body("user_product_id").escape(),
        ]
    }
    public addProductKPI() {
        return [
            body("kpi").isArray().notEmpty().withMessage('Please add kpis'),
            body("user_product_id").isNumeric().withMessage("Invalid Product."),
            // Sanitize fields.
            body("user_product_id").escape(),
        ]
    }
    public editProductTeamMember() {
        return [
            body("teamMembers").isArray().notEmpty().withMessage('Please add team members'),
        ]
    }
    public editProductKPI() {
        return [
            body("kpiUpdate").isArray().notEmpty().withMessage('Please add product kpi'),
        ]
    }

    public deleteProductImages() {
        return [
            body("product_id").isNumeric().withMessage("Product id must be integer."),
            body("image_ids").isArray().notEmpty().isNumeric()
                .withMessage("Image ids must be a non empty array of integers."),

            // Sanitize fields.
            body("product_id").escape(),
        ]
    }

    public updateDefaultImage() {
        return [
            body("image_id").notEmpty().isNumeric().withMessage("Image ids must be a non empty array of integers."),
            //Sanitize Fields
            body("image_id").escape(),
        ]
    }

    public productIdValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.")
        ]
    }

    public addProductAdditives() {
        return [
            body("addIngredient").notEmpty().isString().withMessage("Add Ingredient must be a non empty string"),
            body("ingredients.*").isArray().notEmpty().isString().withMessage("Ingredients must be a non empty array of strings.")
        ]
    }
    public updateProductAdditive() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric."),
            check('productAdditiveId').isNumeric().trim().withMessage("Product Additive Id Should be numeric."),
            body("additive_name").notEmpty().isString().withMessage("Additive Name must be a non empty string"),
        ]
    }
    public addShareProduct() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric."),
            body("[]").isArray().notEmpty().withMessage("body must be a non empty array of strings.").isEmail().withMessage("body must have a valid email address."),
        ]
    }
    public productSearchReplacements() {
        return [
            body("additivesId").isArray().notEmpty().isNumeric().withMessage("AdditivesId must be a non empty array of integers."),
        ]
    }
    public addProductReplacementToListValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric."),
            check('additivePlantReplacementId').isNumeric().trim().withMessage("Additive Plant ReplacementId Id Should be numeric.")
        ]
    }

    public productReplacementIdValidation() {
        return [
            check('productReplacementId').isNumeric().trim().withMessage("Product Replacement Id Should be numeric.")
        ]
    }
    public addLogForSingleReplacementValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric."),
            check('productAdditiveReplacementId').isNumeric().trim().withMessage("Product Additive ReplacementId Id Should be numeric."),
            body("comment").notEmpty().isString().withMessage("Comment must be a non empty string"),
            body("tags.*").optional().isArray().isString().withMessage("tags must be an array of strings.")
        ]
    }
    public addLogForSingleReplacementGroupValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric."),
            check('productReplacementGroupId').isNumeric().trim().withMessage("Product replacement group Id should be numeric."),
            body("comment").notEmpty().isString().withMessage("Comment must be a non empty string"),
            body("tags.*").optional().isArray().isString().withMessage("Tags must be an array of strings.")
        ]
    }


    public saveComment() {
        return [
            body("comment").notEmpty().isString().withMessage("Comment must be a non empty string")
        ]
    }
    public plantAdditiveReplacementValidation() {
        return [
            check('groupId').isNumeric().trim().notEmpty().withMessage("Group Id Should be numeric and can not be null."),
            check('productId').optional().isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
        ]
    }

    public formulationGroupValidation() {
        return [
            check('formulationId').optional().isNumeric().trim().notEmpty().withMessage("Formulation Should be numeric and can not be null."),
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
        ]
    }

    public addUpdateformulationGroupValidation() {
        return [
            check('formulationId').optional().isNumeric().trim().notEmpty().withMessage("Formulation Should be numeric and can not be null."),
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body("objective").isLength({ min: 20 }).trim().withMessage("Formulation objective should be minimum of 20 characters."),

        ]
    }
    public addBaseFormulationUpdate() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null.")
        ]
    }

    public productReplacementGroupValidation() {
        return [
            body("comment").isLength({ min: 100 }).trim().withMessage("Group comment should be minimum of 100 characters."),

        ]
    }

    public feedbackValidation() {
        return [
            body('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body('ingredientName').isString().trim().withMessage("Ingredient Name Should be string and can not be null."),
            body('email').isString().isEmail().trim().withMessage("Email Should be string and can not be null."),
            body("feedback_key").isString().trim().notEmpty().withMessage("Feedback reason must be a non empty string"),
            body("feedback").isString().trim().notEmpty().withMessage("Feedback comment must be a non empty string").isLength({ max: 120 }).withMessage("Feedback comment should be maximum of 120 characters."),
        ]
    }
    public addSensoryEvaluation() {
        return [
            body("sensoryEvaluations").isArray().notEmpty().withMessage('Please add sensory evaluations.')
        ]
    }

    public addFormulationTrials() {
        return [
            body("formulationTrials").isArray().notEmpty().withMessage('Please add formulation trials.')
        ]
    }

    public editSensoryEvaluation() {
        return [
            body("sensroyEvaluationData").isArray().notEmpty().withMessage('Please add sensory evaluations')
        ]
    }

    public editFormulationTrial() {
        return [
            body("formulationTrials").isArray().notEmpty().withMessage('Please add sensory evaluations')
        ]
    }
    public deleteProductKpi() {
        return [
            body("kpisIds").isArray().notEmpty().withMessage("KPIs IDs must be a non-empty array.")
        ];
    }

    public formulationWorkflowStatusValidation() {
        return [
            check('formulationId').optional().isNumeric().trim().notEmpty().withMessage("Formulation Should be numeric and can not be null."),
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body("workflowStatus").isString().custom((value, {req}) => {
                return new Promise(function (resolve, reject) {
                    if (['Draft', 'Reject'].includes(value) && !req.body.comment) {
                        reject(`Comment is required for ${value} status`);
                    }
                    resolve(false);
				});
        }),
        ]
    }
    public formulationGroupKpiValidation() {
        return [
            check('formulationKpiId').optional().isNumeric().trim().notEmpty().withMessage("Formulation Kpi Should be numeric and can not be null."),
            check('formulationId').optional().isNumeric().trim().notEmpty().withMessage("Formulation Should be numeric and can not be null."),
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
        ]
    }

    public compareProductFormulationValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body("formulationIds").isArray().notEmpty().withMessage("Formulation IDs must be a non-empty array."),
            body("parameters").isArray().notEmpty().withMessage("parameters must be a non-empty array.")
        ]
    }
    public saveComparedFormualtions() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body('comparisonName').isString().notEmpty().trim().withMessage("Comparison Name must be a non-empty string."),
            body("formulationIds").isArray().notEmpty().withMessage("Formulation IDs must be a non-empty array."),
            body("comparedFormulations").isArray().notEmpty().withMessage("Formulation IDs must be a non-empty array."),
        
        ]
    }
    public getComparedFormulationList() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null.")
        ]
    }
    public deleteComparedFormulation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric and can not be null."),
            body("comparedFormulationIds").isArray().notEmpty().withMessage("Formulation IDs must be a non-empty array."),
        ]
    }
    public deleteProductDocuments() {
        return [
            body("product_id").isNumeric().withMessage("Product id must be integer."),
            body("document_ids").isArray().notEmpty().isNumeric()
                .withMessage("Document ids must be a non empty array of integers."),

            // Sanitize fields.
            body("product_id").escape(),
        ]
    }

    public saveFormualtionTest() {
        return [
            check('formulationId').isNumeric().trim().withMessage("Formulation Id Should be numeric and can not be null."),
            body('Name').isString().notEmpty().trim().withMessage("Test Name must be a non-empty string."),
            //body("formulationIds").isArray().withMessage("Formulation IDs must be a array."),
            body("Type").isString().custom((value, {req}) => {
                return new Promise(function (resolve, reject) {
                    if (!(['duoTrio', 'Triangle', 'Hedonic'].includes(value)) && !req.body.type) {
                        reject(`Type is required for ${value} test`);
                    }
                    resolve(false);
				});
        }),
        
        ]
    }

    public getFormulationTest() {
        return [
            check('testId').isString().trim().withMessage("Test Id Should be numeric and can not be null."),
            check('formulationId').isNumeric().trim().withMessage("Formulation Id Should be numeric and can not be null.")
        ]
        
    }

    public getFormulationTestResult() {
        return [
            check('testId').isString().trim().withMessage("Test Id Should be numeric and can not be null.")
        ]
    }

    public getFormulationTestList() {
        return [
            check('formulationId').isNumeric().trim().withMessage("Formulation Id Should be numeric and can not be null.")
        ]
    }

    public saveFormualtionTestResult() {
        return [
            check('formulationId').isNumeric().trim().withMessage("Formulation Id Should be numeric and can not be null."),
            check('testId').isString().trim().withMessage("Test Id Should be numeric and can not be null."),
            body("feedback_type").isString().custom((value, {req}) => {
                return new Promise(function (resolve, reject) {
                    if (value && !(['good', 'bad'].includes(value))) {
                        reject(`Valid feedBack type is required `);
                    }
                    resolve(false);
				});
            })
        
        ]
    }
}



export default AddProduct;