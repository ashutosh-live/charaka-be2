"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const authController_1 = require("../controllers/authController");
/* GET home page. */
class Auth {
    constructor() {
        this.authController = new authController_1.default();
        this.router = express.Router();
    }
    route() {
        this.router.post("/register", this.authController.register());
        this.router.post("/login", this.authController.login());
        this.router.get("/user-details/:userId", this.authController.userDetail());
        this.router.get("/user-list", this.authController.userList());
        this.router.put("/change-password", this.authController.changePassword());
        this.router.put("/edit-profile", this.authController.editProfile());
        this.router.put("/update-user-status", this.authController.updateUserStatus());
        this.router.delete("/delete-user/:userId", this.authController.deleteUser());
        return this.router;
    }
}
exports.default = Auth;
