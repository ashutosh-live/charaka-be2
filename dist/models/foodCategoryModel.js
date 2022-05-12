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
class FoodCategory {
    constructor() {
        this.foodCategory = databaseConfig_1.default.define("food_categories", {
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
            description: {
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
        this.plantsFoodCategories = databaseConfig_1.default.define("plants_food_categories", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            food_category_id: {
                type: sequelize_1.DataTypes.INTEGER,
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
        this.additivesFoodCategories = databaseConfig_1.default.define("additives_food_categories", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            additive_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            food_category_id: {
                type: sequelize_1.DataTypes.INTEGER,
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
    foodCategoryIsExist(id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { id: id, status: 1 };
                let categoryData = yield this.foodCategory.findOne({
                    where: queryObject
                });
                if (categoryData !== null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    plantMapWithFoodCat(data, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let foodCategoryExist = yield this.foodCategory.findOne({ where: { id: data.foodCategoryId, status: 1 } });
                if (foodCategoryExist === null) {
                    return callback(error, 'VAL0007');
                }
                const mapId = yield this.plantsFoodCategories.create({ plant_id: data.plantId, food_category_id: data.foodCategoryId, status: 1, created_by: data.createdBy, created_at: data.createdAt });
                if (mapId.id) {
                    error = false;
                }
                return callback(error, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    additivesMapWithFoodCat(data, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let foodCategoryExist = yield this.foodCategory.findOne({ where: { id: data.foodCategoryId, status: 1 } });
                if (foodCategoryExist === null) {
                    return callback(error, 'VAL0007');
                }
                const mapId = yield this.additivesFoodCategories.create({ additive_id: data.additivesId, food_category_id: data.foodCategoryId, status: 1, created_by: data.createdBy, created_at: data.createdAt });
                if (mapId.id) {
                    error = false;
                }
                return callback(error, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
}
exports.default = new FoodCategory();
