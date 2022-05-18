import { Request, Response } from 'express';
// import * as moment from 'moment';
// import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import productsValidation from "./validation/productsValidation";
import productModel from "../models/productModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";
class productsController {
    private productsValidation: productsValidation;

    constructor() {
        this.productsValidation = new productsValidation();
    }
    /**
     * @swagger
     * /products/add
     *   post:
     *     tags:
     *       - productsController
     *     description: 
     *      add Product 
     *     produces:
     *       - application/json
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - product_name
     *             - product_category_id
     *             - product_description
     *           properties:
     *             product_name:
     *               type: string
     *             product_category_id:
     *               type: number
     *             product_description:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *     responses:
     *       200:
     *         description:  product  save Successfully
     * 
     */

    public addProduct(): any {
    return [
        authenticateJWT,
        this.productsValidation.addProduct(),
        async (request: Request, response: Response) => {
            try {
                // Extract the validation errors from a request.
                const errors = validationResult(request);
                if (!errors.isEmpty()) {
                    // Display sanitized values/errors messages.
                    return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                } else {
                    let productData = {
                        user_id: +request.headers.userId,
                        product_category_id: +request.body.product_category_id,
                        product_name: request.body.product_name,
                        description: request.body.product_description,
                        status: 1
                    };

                    productModel.addProduct(productData, function (error, productObj) {
                        if (!error) {
                            return apiResponse.successResponseWithData(response, "PRODUCT0001",productObj);
                        }

                        return apiResponse.unauthorizedResponse(response, "PRODUCT0002");
                    })


                }
            } catch (error) {
                //throw error in json response with status 500.
                return apiResponse.ErrorResponse(response, "GEN0004");
            }
        }
    ]
}

}

export default productsController;