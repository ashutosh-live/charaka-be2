"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const databaseConfig_1 = require("../helpers/databaseConfig");
const foodCategoryModel_1 = require("./foodCategoryModel");
class FoodCategory {
    constructor() {
        this.plants = databaseConfig_1.default.define("plants", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            scientific_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            part_of_the_plant: {
                type: sequelize_1.DataTypes.STRING,
            },
            species: {
                type: sequelize_1.DataTypes.STRING,
            },
            image_link: {
                type: sequelize_1.DataTypes.TEXT,
            },
            genus: {
                type: sequelize_1.DataTypes.STRING,
            },
            family: {
                type: sequelize_1.DataTypes.STRING,
            },
            edible_rating: {
                type: sequelize_1.DataTypes.STRING,
            },
            description: {
                type: sequelize_1.DataTypes.STRING,
            },
            edible_parts: {
                type: sequelize_1.DataTypes.STRING,
            },
            source_database: {
                type: sequelize_1.DataTypes.STRING,
            },
            source_database_id: {
                type: sequelize_1.DataTypes.STRING,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
    }
    addPlants(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    name: plantSet.commonName,
                    scientific_name: plantSet.scientificName,
                    part_of_the_plant: plantSet.partOfThePlant,
                    species: plantSet.species,
                    genus: plantSet.genus,
                    family: plantSet.family,
                    edible_rating: plantSet.edibleRating,
                    description: plantSet.description,
                    edible_parts: plantSet.edibleParts,
                    status: plantSet.status,
                    created_by: plantSet.createdBy,
                    created_at: plantSet.createdAt
                };
                let plantData = yield this.plants.create(dbSet);
                if (plantData.id) {
                    foodCategoryModel_1.default.plantMapWithFoodCat({ plantId: plantData.id, foodCategoryId: plantSet.foodCategoryId, createdBy: plantSet.createdBy, createdAt: plantSet.createdAt }, function (err, code) {
                        if (!err) {
                            error = false;
                        }
                        return callback(error, plantData.id);
                    });
                }
                else {
                    return callback(error, null);
                }
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    updatePlants(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = false;
                let dbSet = {
                    updated_at: plantSet.updatedAt,
                    updated_by: plantSet.updatedBy
                };
                if (plantSet.commonName) {
                    dbSet.name = plantSet.commonName;
                }
                if (plantSet.scientificName) {
                    dbSet.scientific_name = plantSet.scientificName;
                }
                if (plantSet.partOfThePlant) {
                    dbSet.part_of_the_plant = plantSet.partOfThePlant;
                }
                if (plantSet.species) {
                    dbSet.species = plantSet.species;
                }
                if (plantSet.genus) {
                    dbSet.genus = plantSet.genus;
                }
                if (plantSet.family) {
                    dbSet.family = plantSet.family;
                }
                if (plantSet.edibleRating) {
                    dbSet.edible_rating = plantSet.edibleRating;
                }
                if (plantSet.edibleParts) {
                    dbSet.edible_parts = plantSet.edibleParts;
                }
                if (plantSet.status) {
                    dbSet.status = plantSet.status;
                }
                yield this.plants.update(dbSet, {
                    where: {
                        id: plantSet.plantId
                    }
                });
                return callback(error, plantSet.plantId);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let plantData = yield this.plants.findOne({
                    where: { id: plantId }
                });
                plantData = JSON.parse(JSON.stringify(plantData));
                if (plantData === null) {
                    check = true;
                }
                return callback(check, plantData, "PLANT0004");
            }
            catch (error) {
                console.log(error);
                return callback(true, null, "GEN0004");
            }
        });
    }
    getPlantList(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let plantsData = yield this.plants.findAll();
                plantsData = JSON.parse(JSON.stringify(plantsData));
                if (plantsData === null) {
                    check = true;
                }
                return callback(check, plantsData, "PLANT0005");
            }
            catch (error) {
                return callback(true, null, "GEN0004");
            }
        });
    }
}
exports.default = new FoodCategory();
