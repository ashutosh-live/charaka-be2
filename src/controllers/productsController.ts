import { Request, Response } from 'express';
// import * as moment from 'moment';
// import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import productsValidation from "./validation/productsValidation";
import productModel from "../models/productModel";
import apiResponse from "../helpers/apiResponse";
import {authenticateJWT} from "../middlewares/jwt";
import productCategoryModel from '../models/productCategoryModel';
class ProductsController {
    private productsValidation: productsValidation;

    constructor() {
        this.productsValidation = new productsValidation();
    }
    /**
     * @swagger
     * /products/add:
     *   post:
     *     tags:
     *       - ProductsController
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

    /**
     * @swagger
     * /products/categories/list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get a Products Categories list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a products categories list
     *     responses:
     *       200:
     *         description: Get products categories list Successfully.
     * 
     */

     public productsCategoriesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        productCategoryModel.getProductCategoriesList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get a Products list
     *     parameters:
     *       - name: keyword
     *         in: query
     *         type: string
     *         required: false
     *         description: search product by keyword name
     *       - name: page
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get product list by page
     *       - name: limit
     *         in: query
     *         type: integer
     *         required: false
     *         description: Get products list by limit
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a products list
     *     responses:
     *       200:
     *         description: Get products list Successfully.
     * 
     */

    public listProducts(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const keyword: string = request.query.keyword ? request.query.keyword.toString() : null;
                        const page: number = request.query.page ? +request.query.page : null;
                        const limit: number = request.query.limit ? +request.query.limit : null;

                        productModel.getProductsList(keyword, page, limit, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

}

export default ProductsController;
