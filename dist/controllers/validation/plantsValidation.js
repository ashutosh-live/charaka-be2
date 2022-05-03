"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const foodCategoryModel_1 = require("../../models/foodCategoryModel");
const response_1 = require("../../helpers/response");
// valication for registation request
class AddPlants {
    addPlants() {
        return [
            (0, express_validator_1.body)("commonName").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("foodCategoryId").isNumeric().withMessage("Invalid Food Category.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    foodCategoryModel_1.default.foodCategoryIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['VAL0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("family").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Family has not empty."),
            (0, express_validator_1.body)("foodGroup").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Food Group has not empty."),
            (0, express_validator_1.body)("foodSubGroup").isLength({ min: 5, max: 250 }).withMessage("Food Sub Group has not empty."),
            (0, express_validator_1.body)("enableRating").isLength({ min: 5, max: 250 }).withMessage("Enable Rating has not empty."),
            (0, express_validator_1.body)("use").isLength({ min: 5, max: 250 }).withMessage("Use has not empty."),
            (0, express_validator_1.body)("sourceDatabase").isLength({ min: 5, max: 250 }).withMessage("Source Database has not empty."),
            (0, express_validator_1.body)("description").isLength({ min: 5, max: 250 }).withMessage("Description has not empty."),
            // Sanitize fields.
            (0, express_validator_1.body)("commonName").escape(),
            (0, express_validator_1.body)("foodCategoryId").escape(),
            (0, express_validator_1.body)("family").escape(),
            (0, express_validator_1.body)("foodGroup").escape(),
            (0, express_validator_1.body)("foodSubGroup").escape(),
            (0, express_validator_1.body)("enableRating").escape(),
            (0, express_validator_1.body)("use").escape(),
            (0, express_validator_1.body)("sourceDatabase").escape(),
            (0, express_validator_1.body)("description").escape(),
        ];
    }
}
exports.default = AddPlants;
