"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("./response");
class ApiResponse {
    constructor() {
    }
    successResponse(res, code) {
        var data = {
            status: true,
            code: response_1.default[code].code,
            message: response_1.default[code].msg
        };
        return res.status(200).json(data);
    }
    ;
    successResponseWithData(res, code, data) {
        var resData = {
            status: true,
            code: response_1.default[code].code,
            message: response_1.default[code].msg,
            data: data
        };
        return res.status(200).json(resData);
    }
    ;
    ErrorResponse(res, code) {
        var data = {
            status: false,
            code: response_1.default[code].code,
            message: response_1.default[code].msg
        };
        return res.status(500).json(data);
    }
    ;
    ErrorResponseWithMsg(res, code, msg) {
        var data = {
            status: false,
            code: code,
            message: msg
        };
        return res.status(500).json(data);
    }
    ;
    notFoundResponse(res, code) {
        var data = {
            status: false,
            code: response_1.default[code].code,
            message: response_1.default[code].msg
        };
        return res.status(404).json(data);
    }
    ;
    validationErrorWithData(res, code, data) {
        var resData = {
            status: false,
            code: response_1.default[code].code,
            message: response_1.default[code].msg,
            data: data
        };
        return res.status(400).json(resData);
    }
    ;
    unauthorizedResponse(res, code) {
        var data = {
            status: false,
            code: response_1.default[code].code,
            message: response_1.default[code].msg
        };
        return res.status(401).json(data);
    }
    ;
}
exports.default = new ApiResponse();
