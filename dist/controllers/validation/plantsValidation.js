"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const foodCategoryModel_1 = require("../../models/foodCategoryModel");
const response_1 = require("../../helpers/response");
// valication for registation request
class AddPlants {
    addPlants() {
        return [
            (0, express_validator_1.body)("commonName").isLength({ min: 1, max: 50 }).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("scientificName").isLength({ min: 1, max: 100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("partOfThePlant").isLength({ min: 1, max: 20 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("species").isLength({ min: 1, max: 50 }).trim().withMessage("Species has not empty and non-alphanumeric characters."),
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
            (0, express_validator_1.body)("genus").isLength({ min: 1, max: 50 }).trim().withMessage("Genus has not empty."),
            (0, express_validator_1.body)("family").isLength({ min: 1, max: 50 }).trim().withMessage("Family has not empty."),
            (0, express_validator_1.body)("edibleRating").isLength({ min: 1, max: 100 }).withMessage("Edible Rating has not empty."),
            (0, express_validator_1.body)("description").isLength({ min: 1, max: 500 }).withMessage("Description has not empty."),
            (0, express_validator_1.body)("edibleParts").isLength({ min: 1, max: 250 }).withMessage("Edible parts has not empty."),
            (0, express_validator_1.body)("sourceDatabase").isLength({ min: 1, max: 250 }).withMessage("Source Database has not empty."),
            // Sanitize fields.
            (0, express_validator_1.body)("commonName").escape(),
            (0, express_validator_1.body)("foodCategoryId").escape(),
            (0, express_validator_1.body)("scientificName").escape(),
            (0, express_validator_1.body)("partOfThePlant").escape(),
            (0, express_validator_1.body)("species").escape(),
            (0, express_validator_1.body)("genus").escape(),
            (0, express_validator_1.body)("family").escape(),
            (0, express_validator_1.body)("edibleRating").escape(),
            (0, express_validator_1.body)("edibleParts").escape(),
            (0, express_validator_1.body)("sourceDatabase").escape(),
            (0, express_validator_1.body)("description").escape(),
        ];
    }
    updatePlants() {
        return [
            (0, express_validator_1.body)("commonName").optional().isLength({ min: 1, max: 50 }).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("scientificName").optional().isLength({ min: 1, max: 100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("partOfThePlant").optional().isLength({ min: 1, max: 20 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("species").optional().isLength({ min: 1, max: 50 }).trim().withMessage("Species has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("genus").optional().isLength({ min: 1, max: 50 }).trim().withMessage("Genus has not empty."),
            (0, express_validator_1.body)("family").optional().isLength({ min: 1, max: 50 }).trim().withMessage("Family has not empty."),
            (0, express_validator_1.body)("edibleRating").optional().isLength({ min: 1, max: 100 }).withMessage("Edible Rating has not empty."),
            (0, express_validator_1.body)("description").optional().isLength({ min: 1, max: 500 }).withMessage("Description has not empty."),
            (0, express_validator_1.body)("edibleParts").optional().isLength({ min: 1, max: 250 }).withMessage("Edible parts has not empty."),
            (0, express_validator_1.body)("sourceDatabase").optional().isLength({ min: 1, max: 250 }).withMessage("Source Database has not empty."),
            // Sanitize fields.
            (0, express_validator_1.body)("commonName").escape(),
            (0, express_validator_1.body)("scientificName").escape(),
            (0, express_validator_1.body)("partOfThePlant").escape(),
            (0, express_validator_1.body)("species").escape(),
            (0, express_validator_1.body)("genus").escape(),
            (0, express_validator_1.body)("family").escape(),
            (0, express_validator_1.body)("edibleRating").escape(),
            (0, express_validator_1.body)("edibleParts").escape(),
            (0, express_validator_1.body)("sourceDatabase").escape(),
            (0, express_validator_1.body)("description").escape(),
        ];
    }
}
exports.default = AddPlants;
