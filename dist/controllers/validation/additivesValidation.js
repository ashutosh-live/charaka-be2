"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const foodCategoryModel_1 = require("../../models/foodCategoryModel");
const additivesModel_1 = require("../../models/additivesModel");
const response_1 = require("../../helpers/response");
const userModel_1 = require("../../models/userModel");
const researchStagesModel_1 = require("../../models/researchStagesModel");
// valication for registation request
class AdditivesPlants {
    addAdditives() {
        return [
            (0, express_validator_1.body)("name").isLength({ min: 1, max: 50 }).trim().withMessage("Name has not empty."),
            (0, express_validator_1.body)("number").isNumeric().trim().withMessage("Number should be numaric."),
            (0, express_validator_1.body)("maxLevel").optional().isLength({ min: 1, max: 100 }).withMessage("Max level should be numaric."),
            (0, express_validator_1.body)("foodCategoryId").optional().isNumeric().withMessage("Invalid Food Category.").custom((value) => {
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
            // Sanitize fields.
            (0, express_validator_1.body)("name").escape(),
            (0, express_validator_1.body)("number").escape(),
            (0, express_validator_1.body)("maxLevel").escape(),
        ];
    }
    updateAdditives() {
        return [
            (0, express_validator_1.body)("name").optional().isLength({ min: 1, max: 50 }).trim().withMessage("Name has not empty."),
            (0, express_validator_1.body)("number").optional().isNumeric().trim().withMessage("Number should be numaric."),
            (0, express_validator_1.body)("maxLevel").optional().isLength({ min: 1, max: 100 }).withMessage("Max level should be numaric."),
            // Sanitize fields.
            (0, express_validator_1.body)("name").escape(),
            (0, express_validator_1.body)("number").escape(),
            (0, express_validator_1.body)("maxLevel").escape(),
        ];
    }
    updateAdditiveTask() {
        return [
            (0, express_validator_1.body)("*.additiveId").isNumeric().withMessage("Additive Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    additivesModel_1.default.additiveIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['ADTIVE0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("*.assignedTo").isNumeric().withMessage("User Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    userModel_1.default.userIsExist(value, function (error, data) {
                        if (error) {
                            reject(response_1.default['VAL0004'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("*.researchStageId").isNumeric().withMessage("Status Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    researchStagesModel_1.default.researchStageIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0008'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("*.comment").optional().isLength({ min: 1, max: 500 }).withMessage("Comment length should be less then 500 characters."),
            (0, express_validator_1.body)("*.dueDate").isDate().withMessage("Invalid Due Date.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    var specific_date = new Date(value);
                    var current_date = new Date();
                    if (current_date.getTime() > specific_date.getTime()) {
                        reject("Due Date should grater than current date");
                    }
                    else {
                        resolve(false);
                    }
                });
            }),
            (0, express_validator_1.body)("*.status").optional().isNumeric().withMessage("Status Should be numaric."),
            // Sanitize fields.
            (0, express_validator_1.body)("*.additiveId").escape(),
            (0, express_validator_1.body)("*.assignedTo").escape(),
            (0, express_validator_1.body)("*.researchStageId").escape(),
            (0, express_validator_1.body)("*.comment").escape(),
            (0, express_validator_1.body)("*.dueDate").escape(),
            (0, express_validator_1.body)("*.status").escape()
        ];
    }
}
exports.default = AdditivesPlants;
