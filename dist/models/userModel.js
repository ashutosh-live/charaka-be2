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
const bcrypt = require("bcrypt");
const databaseConfig_1 = require("../helpers/databaseConfig");
const roleModel_1 = require("./roleModel");
class UserModel {
    constructor() {
        this.users = databaseConfig_1.default.define("users", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            email: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            first_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            last_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            password: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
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
        this.usersProfiles = databaseConfig_1.default.define("users_profiles", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            phone: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            address: {
                type: sequelize_1.DataTypes.STRING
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
        this.users.hasMany(this.usersProfiles, { foreignKey: 'user_id' });
        this.usersProfiles.belongsTo(this.users, { foreignKey: 'user_id' });
    }
    emailIsExist(email, withStatus, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { email: email };
                if (withStatus) {
                    queryObject[sequelize_1.Op.not] = { status: 0 };
                }
                let userData = yield this.users.findOne({
                    where: queryObject
                });
                if (userData === null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    registration(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                userData.password = yield bcrypt.hashSync(userData.password, 10);
                const data = yield this.users.create({ first_name: userData.firstName, last_name: userData.lastName, email: userData.email, password: userData.password, status: userData.status, created_at: userData.createdAt, created_by: userData.createdBy });
                if (data.id) {
                    roleModel_1.default.userMapWithRole({ userId: data.id, roleId: parseInt(process.env.DEFAULT_ROLE_ID) }, function (err, code) {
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
                return callback(true);
            }
        });
    }
    login(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let userSet = {};
                let userDetail = yield this.users.findOne({ where: { email: userData.email, [sequelize_1.Op.not]: { status: 0 } } });
                if (userDetail === null) {
                    return callback(true, "AUTH0008", null);
                }
                userDetail = JSON.parse(JSON.stringify(userDetail));
                if (!bcrypt.compareSync(userData.password, userDetail.password)) {
                    callback(true, "AUTH0006", null);
                }
                else {
                    roleModel_1.default.findRoleId(userDetail.id, function (roleIdList) {
                        userSet = {
                            id: userDetail.id,
                            email: userDetail.email,
                            firstName: userDetail.first_name,
                            lastName: userDetail.last_name,
                            roleIds: roleIdList
                        };
                        return callback(false, null, userSet);
                    });
                }
            }
            catch (error) {
                return callback(true, null, error);
            }
        });
    }
    passwordIsExist(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let userDetail = yield this.users.findOne({ where: { id: userData.userId } });
                if (userDetail == null) {
                    return callback(true, 'VAL0004');
                }
                if (userDetail.status != 0) {
                    if (!bcrypt.compareSync(userData.password, userDetail.password)) {
                        callback(true, "VAL0005");
                    }
                    else {
                        callback(false, null);
                    }
                }
                else {
                    return callback(true, "VAL0006");
                }
            }
            catch (error) {
                return callback(true, "GEN0004");
            }
        });
    }
    updatePassword(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                userData.password = yield bcrypt.hashSync(userData.password, 10);
                let userDetailUpdated = yield this.users.update({ password: userData.password }, {
                    where: {
                        id: userData.userId
                    }
                });
                if (userDetailUpdated) {
                    callback(false, "AUTH0009");
                }
                callback(true, "GEN0004");
            }
            catch (error) {
                return callback(true, "GEN0004");
            }
        });
    }
    updateProfile(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let userAlreadyExist = yield this.usersProfiles.findOne({ where: { user_id: userData.userId } });
                if (userAlreadyExist === null) {
                    let userSet = {};
                    userSet.user_id = userData.userId;
                    if (userData.phone) {
                        userSet.phone = userData.phone;
                    }
                    if (userData.address) {
                        userSet.address = userData.address;
                    }
                    userSet.created_at = userData.updatedAt;
                    userSet.created_by = userData.updatedBy;
                    userSet.updated_at = userData.updatedAt;
                    userSet.updated_by = userData.updatedBy;
                    yield this.usersProfiles.create(userSet);
                }
                else {
                    let userSet = {};
                    if (userData.phone) {
                        userSet.phone = userData.phone;
                    }
                    if (userData.address) {
                        userSet.address = userData.address;
                    }
                    userSet.updated_at = userData.updatedAt;
                    userSet.updated_by = userData.updatedBy;
                    yield this.usersProfiles.update(userSet, {
                        where: {
                            user_id: userData.userId
                        }
                    });
                }
                callback(false, "AUTH0010");
            }
            catch (error) {
                console.log(error);
                return callback(true, "GEN0004");
            }
        });
    }
    updateUserStatus(userData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let userStatusUpdated = yield this.users.update({ status: userData.statusId }, {
                    where: {
                        id: userData.userId
                    }
                });
                if (userStatusUpdated) {
                    return callback(false, "AUTH0011");
                }
                return callback(true, "GEN0004");
            }
            catch (error) {
                return callback(true, "GEN0004");
            }
        });
    }
    deleteUser(userId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let userStatusUpdated = yield this.users.update({ status: process.env.DELETE_USER_STATUS_ID }, {
                    where: {
                        id: userId
                    }
                });
                if (userStatusUpdated) {
                    return callback(false, "AUTH0011");
                }
                return callback(true, "GEN0004");
            }
            catch (error) {
                return callback(true, "GEN0004");
            }
        });
    }
    userIsExist(userId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let userData = yield this.users.findOne({
                    where: { id: userId }
                });
                if (userData === null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getUserDetail(userId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let userData = yield this.users.findOne({
                    where: { id: userId },
                    attributes: ["id", "email", ["first_name", "firstName"], ["last_name", "lastName"], "status", [sequelize_1.Sequelize.col('users_profiles.phone'), 'phone'], [sequelize_1.Sequelize.col('users_profiles.address'), 'address']],
                    include: [{
                            model: this.usersProfiles,
                            attributes: [],
                            required: true
                        }]
                });
                userData = JSON.parse(JSON.stringify(userData));
                if (userData === null) {
                    check = true;
                }
                return callback(check, userData, "AUTH0013");
            }
            catch (error) {
                console.log(error);
                return callback(true, null, "GEN0004");
            }
        });
    }
    getUserList(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let userData = yield this.users.findAll({
                    attributes: ["id", "email", ["first_name", "firstName"], ["last_name", "lastName"], "status", [sequelize_1.Sequelize.col('users_profiles.phone'), 'phone'], [sequelize_1.Sequelize.col('users_profiles.address'), 'address']],
                    include: [{
                            model: this.usersProfiles,
                            attributes: [],
                            required: false
                        }]
                });
                userData = JSON.parse(JSON.stringify(userData));
                if (userData === null) {
                    check = true;
                }
                return callback(check, userData, "AUTH0013");
            }
            catch (error) {
                return callback(true, null, "GEN0004");
            }
        });
    }
}
exports.default = new UserModel();
