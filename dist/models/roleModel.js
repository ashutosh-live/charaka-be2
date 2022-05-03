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
class RoleModel {
    constructor() {
        this.roles = databaseConfig_1.default.define("roles", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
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
        this.users_roles = databaseConfig_1.default.define("users_roles", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            role_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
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
    userMapWithRole(data, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let roleIdExist = yield this.roles.findOne({ where: { id: data.roleId, status: 1 } });
                if (roleIdExist === null) {
                    return callback(error, 'AUTH0003');
                }
                let userIdExistWithSameRole = yield this.users_roles.findOne({ where: { role_id: data.roleId, user_id: data.userId } });
                if (userIdExistWithSameRole !== null) {
                    return callback(error, 'AUTH0004');
                }
                const assignRole = yield this.users_roles.create(data);
                if (assignRole.id) {
                    error = false;
                }
                return callback(error, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    findRoleId(user_id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            let roleIdList = yield this.users_roles.findAll({ where: { user_id: user_id }, attributes: ['role_id'] });
            roleIdList = JSON.parse(JSON.stringify(roleIdList));
            let rolesArr = [];
            roleIdList.forEach(element => {
                rolesArr.push(element.role_id);
            });
            return callback(rolesArr);
        });
    }
}
exports.default = new RoleModel();
