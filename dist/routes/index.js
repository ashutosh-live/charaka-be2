"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
/* GET home page. */
class Index {
    constructor() {
        this.router = express.Router();
    }
    route() {
        this.router.get("/", function (req, res) {
            res.status(200).json({ status: false, message: `Welcome to ${process.env.APP_NAME} api.` });
        });
        return this.router;
    }
}
exports.default = Index;
