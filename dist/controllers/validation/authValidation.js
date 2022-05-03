"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const userModel_1 = require("../../models/userModel");
const response_1 = require("../../helpers/response");
// valication for registation request
class AuthValidation {
    registration() {
        return [
            (0, express_validator_1.body)("firstName").matches(/^[a-zA-Z]{1,20}$/).trim().withMessage("First name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("email").isEmail().withMessage("Email must be a valid email address.").custom((value) => {
                return new Promise(function (resolve, reject) {
                    userModel_1.default.emailIsExist(value, false, function (error, data) {
                        if (!error) {
                            reject(response_1.default['VAL0001'].msg);
                        }
                        else {
                            resolve(false);
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("password").matches(/^(?=.*\d)(?=.*[@$.!%*#?&])(?=.*[a-zA-Z])[a-zA-Z\d@$.!%*#?&]{6,}$/, "i").trim().withMessage("Password must be at least 6 characters in length, one lowercase/uppercase letter, one digit and a special character(@$.!%*#?&)."),
            // Sanitize fields.
            (0, express_validator_1.body)("firstName").escape(),
            (0, express_validator_1.body)("lastName").escape(),
            (0, express_validator_1.body)("email").escape(),
            (0, express_validator_1.body)("password").escape()
        ];
    }
    login() {
        return [
            (0, express_validator_1.body)("email").isEmail().withMessage("Email must be a valid email address."),
            (0, express_validator_1.body)("password").isLength({ min: 1 }).trim().withMessage("Password must be specified."),
            (0, express_validator_1.body)("email").escape(),
            (0, express_validator_1.body)("password").escape()
        ];
    }
    changePassword() {
        return [
            (0, express_validator_1.body)("currentPassword").custom((password, { req }) => {
                return new Promise(function (resolve, reject) {
                    let userId = parseInt(req.body.headerUser.id) || 0;
                    userModel_1.default.passwordIsExist({ userId, password }, function (error, code) {
                        if (error) {
                            reject(response_1.default[code].msg);
                        }
                        else {
                            if (password == req.body.newPassword) {
                                reject(response_1.default['VAL0002'].msg);
                            }
                            else {
                                resolve(true);
                            }
                        }
                    });
                });
            }),
            (0, express_validator_1.body)("newPassword").matches(/^(?=.*\d)(?=.*[@$.!%*#?&])(?=.*[a-zA-Z])[a-zA-Z\d@$.!%*#?&]{6,}$/, "i").trim().withMessage("at least 6 characters in length, one lowercase/uppercase letter, one digit and a special character(@$.!%*#?&)."),
            (0, express_validator_1.body)("confirmPassword").custom((value, { req }) => {
                return new Promise(function (resolve, reject) {
                    if (value == req.body.newPassword) {
                        resolve(true);
                    }
                    else {
                        reject(response_1.default['VAL0003'].msg);
                    }
                });
            })
        ];
    }
    editProfile() {
        return [
            (0, express_validator_1.body)("firstName").optional().matches(/^[a-zA-Z]{1,20}$/).trim().withMessage("First name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("lastName").optional().matches(/^[a-zA-Z]{1,20}$/).trim().withMessage("Last name has not empty and non-alphanumeric characters."),
            (0, express_validator_1.body)("phone").optional().isLength({ min: 5, max: 13 }).isNumeric().trim().withMessage("Phone number should be numeric."),
            (0, express_validator_1.body)("address").optional().isLength({ min: 5, max: 250 }).trim().withMessage("Address length should be more than 5 character and less than 220 character."),
            (0, express_validator_1.body)("firstName").escape(),
            (0, express_validator_1.body)("lastName").escape(),
            (0, express_validator_1.body)("phone").escape(),
            (0, express_validator_1.body)("address").escape(),
        ];
    }
    updateUserStatus() {
        return [
            (0, express_validator_1.body)("userId").isNumeric().withMessage("Invalid User."),
            (0, express_validator_1.body)("statusId").isNumeric().trim().withMessage("Invalid Status."),
            (0, express_validator_1.body)("userId").escape(),
            (0, express_validator_1.body)("statusId").escape()
        ];
    }
    userIdValidation() {
        return [
            (0, express_validator_1.check)('userId').isNumeric().trim().withMessage("User Id Should be numaric.").custom((value) => {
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
        ];
    }
}
exports.default = AuthValidation;
