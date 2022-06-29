import { body, check } from "express-validator";
import productModel from "../../models/productModel";
import responseCode from '../../helpers/response';
import productCategoryModel from '../../models/productCategoryModel';

class AddProduct {
    public addProduct() {
        return [
            body("product_name").isLength({ min: 1, max: 50 }).trim().withMessage("Product name cannot be empty."),
            body("product_category_id").isNumeric().withMessage("Invalid product Category.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productCategoryModel.productCategoryIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(responseCode['PRODUCT0026'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
            body("product_description").isLength({ max: 5000 }).trim().withMessage("Product description cannot be of more than 5000 chars."),


            // Sanitize fields.
            body("product_name").escape(),
            body("product_category_id").escape(),
            body("product_description").escape(),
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
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['PRODUCT0007'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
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
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['PRODUCT0007'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
            check('productAdditiveId').isNumeric().trim().withMessage("Product Additive Id Should be numeric."),
            body("additive_name").notEmpty().isString().withMessage("Additive Name must be a non empty string"),
        ]
    }
    public addShareProduct() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['PRODUCT0007'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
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
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['VAL0004'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
            check('extractionId').isNumeric().trim().withMessage("Extraction Id Should be numeric.")
        ]
    }

    public productReplacementIdValidation() {
        return [
            check('productReplacementId').isNumeric().trim().withMessage("Product Replacement Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productReplacementIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['VAL0011'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
        ]
    }
    public addLogForSingleReplacementValidation() {
        return [
            check('productId').isNumeric().trim().withMessage("Product Id Should be numeric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productModel.productIsExist(value, function (error, data) {
                        if (error) {
                            reject(responseCode['VAL0004'].msg);
                        } else {
                            resolve(false);
                        }
                    });
                });
            }),
            check('productAdditiveReplacementId').isNumeric().trim().withMessage("Product Additive ReplacementId Id Should be numeric."),
            body("comment").notEmpty().isString().withMessage("Comment must be a non empty string"),
            body("tags.*").optional().isArray().isString().withMessage("tags must be an array of strings.")
        ]
    }
}



export default AddProduct;