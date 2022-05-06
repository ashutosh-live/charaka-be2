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
class Functionalities {
    constructor() {
        this.functionalities = databaseConfig_1.default.define("functionalities", {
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
    functionalityIsExist(id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { id: id, status: 1 };
                let functionalitiesData = yield this.functionalities.findOne({
                    where: queryObject
                });
                if (functionalitiesData !== null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
}
exports.default = new Functionalities();
