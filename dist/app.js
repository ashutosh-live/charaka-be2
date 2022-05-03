"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const logger = require("morgan");
const cors = require("cors");
const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const swagger_1 = require("./docTemplate/swagger");
const index_1 = require("./routes/index");
const api_1 = require("./routes/api");
const apiResponse_1 = require("./helpers/apiResponse");
const databaseConfig_1 = require("./helpers/databaseConfig");
class App {
    constructor() {
        this.indexRoute = new index_1.default();
        this.apiRouter = new api_1.default();
        this.app = express(); //run the express instance and store in app
        this.db = databaseConfig_1.default;
        this.swaggerDocs = swaggerJSDoc(swagger_1.default);
        this.config();
    }
    config() {
        this.db
            .authenticate()
            .then(function (err) {
            if (err)
                throw err;
            if (process.env.NODE_ENV !== "test") {
                console.log("Connected to db");
                console.log("App is running ... \n");
                console.log("Press CTRL + C to stop the process. \n");
            }
        })
            .catch(function (err) {
            console.log('db error', err);
            if (err.code === 'PROTOCOL_CONNECTION_LOST') { // Connection to the MySQL server is usually
                this.db.handleDisconnect(); // lost due to either server restart, or a
            }
            else { // connnection idle timeout (the wait_timeout
                throw err; // server variable configures this)
            }
        });
        if (process.env.NODE_ENV !== "test") {
            this.app.use(logger("dev"));
        }
        this.app.use(`/api/${process.env.APP_VERSION}/api-docs`, swaggerUi.serve, swaggerUi.setup(this.swaggerDocs));
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: false }));
        //To allow cross-origin requests
        this.app.use(cors());
        //Route Prefixes
        this.app.use("/", this.indexRoute.route());
        this.app.use(`/api/${process.env.APP_VERSION}/`, this.apiRouter.route());
        // throw 404 if URL not found
        this.app.use("*", function (req, res) {
            return apiResponse_1.default.notFoundResponse(res, 'GEN0001');
        });
        this.app.use((err, req, res) => {
            if (err.name == "UnauthorizedError") {
                return apiResponse_1.default.unauthorizedResponse(res, 'GEN0002');
            }
        });
    }
}
exports.default = new App().app;
