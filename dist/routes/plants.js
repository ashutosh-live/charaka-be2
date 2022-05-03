"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const plantsController_1 = require("../controllers/plantsController");
/* GET home page. */
class Plants {
    constructor() {
        this.plantsController = new plantsController_1.default();
        this.router = express.Router();
    }
    route() {
        this.router.post("/add", this.plantsController.addPlants());
        // this.router.get("/list",this.plantsController.plantList());
        // this.router.get("/detail/:plantId",this.plantsController.plantDetail());
        // this.router.put("/edit/:plantId",this.plantsController.editPlant());
        // this.router.delete("/delet/:plantId",this.plantsController.deletPlant());
        return this.router;
    }
}
exports.default = Plants;
