"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const foodCategoryModel_1 = require("../../models/foodCategoryModel");
const plantsModel_1 = require("../../models/plantsModel");
const response_1 = require("../../helpers/response");
const userModel_1 = require("../../models/userModel");
const researchStagesModel_1 = require("../../models/researchStagesModel");
const regionModel_1 = require("../../models/regionModel");
const functionalityModel_1 = require("../../models/functionalityModel");
const productCategoryModel_1 = require("../../models/productCategoryModel");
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
    updatePlantTask() {
        return [
            (0, express_validator_1.body)("*.plantStatusId").isNumeric().withMessage("Plant Status Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantStatusIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("*.plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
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
            (0, express_validator_1.body)("*.plantId").escape(),
            (0, express_validator_1.body)("*.assignedTo").escape(),
            (0, express_validator_1.body)("*.researchStageId").escape(),
            (0, express_validator_1.body)("*.comment").escape(),
            (0, express_validator_1.body)("*.dueDate").escape(),
            (0, express_validator_1.body)("*.status").escape()
        ];
    }
    getPlantTaskList() {
        return [
            (0, express_validator_1.body)("plantStatusId").optional().isNumeric().withMessage("Plant Status Id Should be numaric."),
            (0, express_validator_1.body)("taskStatus").optional().isNumeric().withMessage("Task Status Id Should be numaric."),
            (0, express_validator_1.body)("lastUpdatedBy").optional().isNumeric().withMessage("User Id Should be numaric."),
            (0, express_validator_1.body)("assignedFrom").optional().isNumeric().withMessage("User Id Should be numaric."),
            (0, express_validator_1.body)("assignedTo").optional().isNumeric().withMessage("User Id Should be numaric."),
            (0, express_validator_1.body)("dueDateFrom").optional().isDate().withMessage("Invalid Date Formate."),
            (0, express_validator_1.body)("dueDateTo").optional().isDate().withMessage("Invalid Date Formate."),
            (0, express_validator_1.body)("source").optional().isLength({ min: 1, max: 50 }).withMessage("Invalid Source."),
            (0, express_validator_1.body)("page").optional().isNumeric().withMessage("page Should be numaric."),
            (0, express_validator_1.body)("limit").optional().isNumeric().withMessage("Limit Should be numaric."),
            (0, express_validator_1.body)("source").escape(),
            (0, express_validator_1.body)("page").escape(),
            (0, express_validator_1.body)("limit").escape(),
            (0, express_validator_1.body)("dueDateTo").escape(),
            (0, express_validator_1.body)("dueDateFrom").escape(),
            (0, express_validator_1.body)("assignedTo").escape(),
            (0, express_validator_1.body)("assignedFrom").escape(),
            (0, express_validator_1.body)("lastUpdatedBy").escape(),
            (0, express_validator_1.body)("status").escape()
        ];
    }
    addPlantRegions() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("regionId").isNumeric().withMessage("Region Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    regionModel_1.default.regionIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['REGION0001'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("plantId").escape(),
            (0, express_validator_1.body)("regionId").escape(),
        ];
    }
    addFunctionalities() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("functionalityId").isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    functionalityModel_1.default.functionalityIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0011'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("explanation").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid explanation."),
            (0, express_validator_1.body)("bioActiveCompounds").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid Bio Active Compounds."),
            (0, express_validator_1.body)("comment").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid comment."),
            (0, express_validator_1.body)("sourceLink").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid Source Link."),
            (0, express_validator_1.body)("source").optional().isLength({ min: 1, max: 250 }).withMessage("Invalid Source."),
            (0, express_validator_1.body)("editableParts").optional().isLength({ min: 1, max: 250 }).withMessage("Invalid editable Parts."),
            (0, express_validator_1.body)("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
            (0, express_validator_1.body)("plantIdfunctionalityId").escape(),
            (0, express_validator_1.body)("functionalityId").escape(),
            (0, express_validator_1.body)("bioActiveCompounds").escape(),
            (0, express_validator_1.body)("comment").escape(),
            (0, express_validator_1.body)("source").escape(),
            (0, express_validator_1.body)("editableParts").escape(),
        ];
    }
    updatePlantFunctionalities() {
        return [
            (0, express_validator_1.body)("plantId").optional().isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("functionalityId").optional().isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    functionalityModel_1.default.functionalityIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0011'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
            (0, express_validator_1.body)("explanation").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid explanation."),
            (0, express_validator_1.body)("bioActiveCompounds").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid Bio Active Compounds."),
            (0, express_validator_1.body)("comment").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid comment."),
            (0, express_validator_1.body)("source").optional().isLength({ min: 1, max: 250 }).withMessage("Invalid Source."),
            (0, express_validator_1.body)("editableParts").optional().isLength({ min: 1, max: 250 }).withMessage("Invalid editable Parts."),
            (0, express_validator_1.body)("sourceLink").optional().isLength({ min: 1, max: 500 }).withMessage("Invalid Source Link."),
            (0, express_validator_1.body)("plantIdfunctionalityId").escape(),
            (0, express_validator_1.body)("functionalityId").escape(),
            (0, express_validator_1.body)("bioActiveCompounds").escape(),
            (0, express_validator_1.body)("comment").escape(),
            (0, express_validator_1.body)("source").escape(),
            (0, express_validator_1.body)("editableParts").escape(),
        ];
    }
    updatePhysicoChemicalPlant() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("meltingFreezingPoint").optional().isLength({ min: 1, max: 250 }).withMessage("meltingFreezingPoint less than 250 char."),
            (0, express_validator_1.body)("boilingPoint").optional().isLength({ min: 1, max: 250 }).withMessage("boilingPoint less than 250 char."),
            (0, express_validator_1.body)("pka").optional().isLength({ min: 1, max: 250 }).withMessage("pka less than 250 char."),
            (0, express_validator_1.body)("phMaximumConcentration").optional().isLength({ min: 1, max: 250 }).withMessage("phMaximumConcentration less than 250 char."),
            (0, express_validator_1.body)("ec").optional().isLength({ min: 1, max: 250 }).withMessage("ec less than 250 char."),
            (0, express_validator_1.body)("moisture").optional().isLength({ min: 1, max: 250 }).withMessage("moisture less than 250 char."),
            (0, express_validator_1.body)("coefficentOfExpansion").optional().isLength({ min: 1, max: 250 }).withMessage("coefficentOfExpansion less than 250 char."),
            (0, express_validator_1.body)("porosity").optional().isLength({ min: 1, max: 250 }).withMessage("porosity less than 250 char."),
            (0, express_validator_1.body)("density").optional().isLength({ min: 1, max: 250 }).withMessage("density less than 250 char."),
            (0, express_validator_1.body)("flammability").optional().isLength({ min: 1, max: 250 }).withMessage("flammability less than 250 char."),
            (0, express_validator_1.body)("thermalStability").optional().isLength({ min: 1, max: 250 }).withMessage("thermalStability less than 250 char."),
            (0, express_validator_1.body)("viscosity").optional().isLength({ min: 1, max: 250 }).withMessage("viscosity less than 250 char."),
            (0, express_validator_1.body)("gelificationEmulsification").optional().isLength({ min: 1, max: 250 }).withMessage("gelificationEmulsification less than 250 char."),
            (0, express_validator_1.body)("crystallization").optional().isLength({ min: 1, max: 250 }).withMessage("crystallization less than 250 char."),
            (0, express_validator_1.body)("adhesiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("adhesiveStrength less than 250 char."),
            (0, express_validator_1.body)("cohesiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("cohesiveStrength less than 250 char."),
            (0, express_validator_1.body)("leaveningPower").optional().isLength({ min: 1, max: 250 }).withMessage("leaveningPower less than 250 char."),
            (0, express_validator_1.body)("micMlcMicrobial").optional().isLength({ min: 1, max: 250 }).withMessage("micMlcMicrobial less than 250 char."),
            (0, express_validator_1.body)("oxidation").optional().isLength({ min: 1, max: 250 }).withMessage("oxidation less than 250 char."),
            (0, express_validator_1.body)("compressiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("compressiveStrength less than 250 char."),
            (0, express_validator_1.body)("tensileStrength").optional().isLength({ min: 1, max: 250 }).withMessage("tensileStrength less than 250 char."),
            (0, express_validator_1.body)("shearResistance").optional().isLength({ min: 1, max: 250 }).withMessage("shearResistance less than 250 char."),
            (0, express_validator_1.body)("impact").optional().isLength({ min: 1, max: 250 }).withMessage("impact less than 250 char."),
            (0, express_validator_1.body)("others").optional().isLength({ min: 1, max: 250 }).withMessage("others less than 250 char."),
        ];
    }
    updateNutrionalInformationPlant() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("calories").optional().isLength({ min: 1, max: 250 }).withMessage("calories less than 250 char."),
            (0, express_validator_1.body)("proteins").optional().isLength({ min: 1, max: 250 }).withMessage("proteins less than 250 char."),
            (0, express_validator_1.body)("netCarbohydrates").optional().isLength({ min: 1, max: 250 }).withMessage("netCarbohydrates less than 250 char."),
            (0, express_validator_1.body)("freeSugars").optional().isLength({ min: 1, max: 250 }).withMessage("freeSugars less than 250 char."),
            (0, express_validator_1.body)("sodium").optional().isLength({ min: 1, max: 250 }).withMessage("sodium less than 250 char."),
            (0, express_validator_1.body)("totalFats").optional().isLength({ min: 1, max: 250 }).withMessage("totalFats less than 250 char."),
            (0, express_validator_1.body)("saturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("saturatedFats less than 250 char."),
            (0, express_validator_1.body)("monoInsaturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("monoInsaturatedFats less than 250 char."),
            (0, express_validator_1.body)("polyInsaturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("polyInsaturatedFats less than 250 char."),
            (0, express_validator_1.body)("transFats").optional().isLength({ min: 1, max: 250 }).withMessage("transFats less than 250 char."),
            (0, express_validator_1.body)("cholesterol").optional().isLength({ min: 1, max: 250 }).withMessage("cholesterol less than 250 char."),
            (0, express_validator_1.body)("totalFiber").optional().isLength({ min: 1, max: 250 }).withMessage("totalFiber less than 250 char."),
            (0, express_validator_1.body)("solubleFiber").optional().isLength({ min: 1, max: 250 }).withMessage("solubleFiber less than 250 char."),
            (0, express_validator_1.body)("insolubleFiber").optional().isLength({ min: 1, max: 250 }).withMessage("insolubleFiber less than 250 char."),
            (0, express_validator_1.body)("vitamins").optional().isLength({ min: 1, max: 250 }).withMessage("vitamins less than 250 char."),
            (0, express_validator_1.body)("minerals").optional().isLength({ min: 1, max: 250 }).withMessage("minerals less than 250 char.")
        ];
    }
    updateOrganolepticPlant() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("formShapeSize").optional().isLength({ min: 1, max: 250 }).withMessage("formShapeSize less than 250 char."),
            (0, express_validator_1.body)("tastePurgeTrap").optional().isLength({ min: 1, max: 250 }).withMessage("tastePurgeTrap less than 250 char."),
            (0, express_validator_1.body)("juiciness").optional().isLength({ min: 1, max: 250 }).withMessage("juiciness less than 250 char."),
            (0, express_validator_1.body)("greasiness").optional().isLength({ min: 1, max: 250 }).withMessage("greasiness less than 250 char."),
            (0, express_validator_1.body)("texture").optional().isLength({ min: 1, max: 250 }).withMessage("texture less than 250 char."),
            (0, express_validator_1.body)("hardness").optional().isLength({ min: 1, max: 250 }).withMessage("hardness less than 250 char."),
            (0, express_validator_1.body)("plasticity").optional().isLength({ min: 1, max: 250 }).withMessage("plasticity less than 250 char."),
            (0, express_validator_1.body)("elasticity").optional().isLength({ min: 1, max: 250 }).withMessage("elasticity less than 250 char."),
            (0, express_validator_1.body)("smell").optional().isLength({ min: 1, max: 250 }).withMessage("smell less than 250 char."),
            (0, express_validator_1.body)("sound").optional().isLength({ min: 1, max: 250 }).withMessage("sound less than 250 char."),
            (0, express_validator_1.body)("colorAppearance").optional().isLength({ min: 1, max: 250 }).withMessage("colorAppearance less than 250 char.")
        ];
    }
    addPlantProductCat() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("productCategoryId").isNumeric().withMessage("product Category Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    productCategoryModel_1.default.productCategoryIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0026'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
        ];
    }
    addPlantFoodCat() {
        return [
            (0, express_validator_1.body)("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    plantsModel_1.default.plantIdIsExist(value, function (error, data) {
                        if (!error) {
                            reject(response_1.default['PLANT0007'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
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
        ];
    }
}
exports.default = AddPlants;
