"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateJWT = void 0;
const jwt = require("jsonwebtoken");
const apiResponse_1 = require("../helpers/apiResponse");
const getToken = (request, response, next) => {
};
const authenticateJWT = (request, response, next) => {
    let authHeader = request.headers.token || null;
    if (authHeader) {
        jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return apiResponse_1.default.unauthorizedResponse(response, "GEN0005");
            }
            request.headers.userId = user.id;
            next();
        });
    }
    else {
        return apiResponse_1.default.unauthorizedResponse(response, "GEN0005");
    }
};
exports.authenticateJWT = authenticateJWT;
