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
                allowNull: false,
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
                    family: plantSet.family,
                    foodSubGroup: plantSet.foodSubGroup,
                    enable_rating: plantSet.enableRating,
                    enable_parts: plantSet.enableParts,
                    use: plantSet.use,
                    source_database: plantSet.sourceDatabase,
                    description: plantSet.description,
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
                        return callback(error);
                    });
                }
                else {
                    return callback(error);
                }
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
}
exports.default = new FoodCategory();
