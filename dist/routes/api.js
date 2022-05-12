"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const auth_1 = require("./auth");
const plants_1 = require("./plants");
const additives_1 = require("./additives");
/* GET home page. */
class Api {
    constructor() {
        this.authRouter = new auth_1.default();
        this.plantsRouter = new plants_1.default();
        this.additivesRouter = new additives_1.default();
        this.app = express();
    }
    route() {
        this.app.use("/auth/", this.authRouter.route());
        this.app.use("/plants/", this.plantsRouter.route());
        this.app.use("/additives/", this.additivesRouter.route());
        return this.app;
    }
}
exports.default = Api;
