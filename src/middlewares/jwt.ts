import { Request, Response, NextFunction } from 'express';
import * as jwt from "jsonwebtoken";
import apiResponse from "../helpers/apiResponse";

const getToken = (request: Request, response: Response, next: NextFunction) => {

}

const authenticateJWT = (request: Request, response: Response, next: NextFunction) => {
    let authHeader: string | any = request.cookies.token || request.headers.token || null;
    console.log("Get cookie on server ==>>>",request.cookies.token); // remove this line after resolving cookie issue

    if (authHeader) {

        jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return apiResponse.unauthorizedResponse(response, "GEN0005");
            }

            request.headers.userId = user.id;
            
            
            next();
        });
    } else {
        return apiResponse.unauthorizedResponse(response, "GEN0005");
    }
}

export {authenticateJWT};
