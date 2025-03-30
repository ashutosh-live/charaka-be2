import { Request, Response } from 'express';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import { validationResult } from "express-validator";
import productsValidation from "./validation/productsValidation";
import productModel from "../models/productModel";
import productKPIModel from "../models/productKpi";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import productCategoryModel from '../models/productCategoryModel';
import foodCategoryModel from '../models/foodCategoryModel';
import s3 from "../helpers/S3";
import responseCode from "../helpers/response";
import { createLog } from "../models/loggerModel";
import productService from '../services/productServices'
import productFormulationService from '../services/formulationsServices';
import productReplacementService from '../services/productReplacementServices'
import replacementGroupsService from '../services/replacementGroupServices';
import replacementGroupLogsService from '../services/replacementGroupLogService';
import productTeamMemberService from '../services/productTeamMemberServices'
import * as jwt from "jsonwebtoken";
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
     *     consumes:
     *       - multipart/form-data
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: formData
     *         name: images1
     *         type: file
     *         required: true 
     *       - in: formData
     *         name: product_name
     *         type: string
     *         required: true
     *         description: Product Name
     *       - in: formData
     *         name: product_category_id
     *         type: integer
     *         required: true
     *       - in: formData
     *         name: is_test
     *         type: boolean
     *         required: true
     *       - in: formData
     *         name: food_category_id
     *         type: integer
     *         required: true
     *         description: Product Name
     *       - in: formData
     *         name: product_description
     *         type: string
     *         required: true
     *         description: Product Name
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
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
                        // Safely handle request.files
                    const files = request.files || []; // Default to an empty array if undefined
                        let productData = {
                            user_id: +request.headers.userId,
                            product_group: request.body.product_group,
                            product_category_id: +request.body.product_category_id,
                            food_category_id: +request.body.food_category_id,
                            product_name: request.body.product_name,
                            description: request.body.product_description,
                            is_test: request.body.is_test ? JSON.parse(request.body.is_test) : false,
                            status: 1
                        };

                        // Limit number of files
                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                        if (request.files && (+request.files.length > maxFileLimit)) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } 
                        productService.addProduct(productData, function (error: boolean, productObj: any, code: string) {
                            if (!error && files.length ) {
                                    console.log(request.files);
                                    console.log(request.files.length);
                                    let subFolderName = randomstring.generate({
                                        length: 6,
                                        charset: 'alphabetic'
                                    });
                                    
                                    s3.uploadFileToLocalAndSaveToS3('uploadProductDocs', 'products/images', subFolderName, request, response, ['images'], productObj.id, async function (err: any, docName: any) {
                                        if (err) {
                                            return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                        } else {
                                            let files = [];
                                            docName.forEach(function (name, index) {
                                                files.push({
                                                    "user_product_id": productObj.id,
                                                    "photo_path": name,
                                                    "default_image": request.files[index].fieldname === 'default_image' ? true : false,
                                                    "status": 1,
                                                    "created_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                                });
                                            });
    
                                                    productService.saveFileData(productObj.user_id, productObj.id, files, function (error: boolean, filesData: any, fileCode: string) {
                                                        if (!error) {
                                                            return apiResponse.successResponseWithData(response, code, productObj);
                                                        } else {
                                                            return apiResponse.ErrorResponse(response, fileCode);
                                                        }
                                                    });
    
    
                                        }
                                    });
                                
                            } else {
                                if (error ){
                                    return apiResponse.ErrorResponse(response, code);
                                }else{
                                    return apiResponse.successResponseWithData(response, code, productObj);
                                }
                            }
                        });
                    }
                } catch (error) {
                    //throw error in json response with status 500.
                    createLog(error, 'addProduct', null, "productsController");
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
     *         required: false
     *         description: token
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
                        const userId = request.headers.userId + "";
                        productCategoryModel.getProductCategoriesList(userId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productsCategoriesList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/team-members:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all team members of a product
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *       - name: product_id 
     *         in: query
     *         type: string
     *         required: false
     *         description: the product_id for which team members to fetch
     *     responses:
     *       200:
     *         description: Get products team members list Successfully.
     * 
     */

    public productTeamMemberList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId: number | null = request.query.product_id ? +request.query.product_id.toString() : null;

                        productTeamMemberService.getProductTeamMembers(productId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {

                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productsTeamMembersList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/add-team-members:
     *   post:
     *      tags:
     *        - ProductsController
     *      description:
     *        add team members to product
     *      produces:
     *        - application/json
     *      parameters:
     *        - in: body
     *          name: body
     *          required: true
     *          schema:
     *            type: object
     *            properties:
     *               teamMembers:
     *                   type: array
     *                   items:
     *                       type: object
     *                       properties:
     *                           team_member_role_id:
     *                               type: number
     *                           user_id:
     *                               type: number
     *                       example: {team_member_role_id: 1, user_id: 1}
     *               user_product_id:
     *                   type: number
     *        - name: token
     *          in: header
     *          type: string
     *          required: false
     *          description: token
     * responses:
     *   200:
     *     description: Team member added successfully.
     */

    public addTeamMembersToProduct(): any {
        return [
            authenticateJWT,
            this.productsValidation.addProductTeamMember(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let productTeamMemberData = request.body.teamMembers;
                        productTeamMemberData = productTeamMemberData.map((val) => {
                            return {
                                team_member_role_id: parseInt(val.team_member_role_id),
                                user_id: parseInt(val.user_id),
                                user_product_id: parseInt(request.body.user_product_id),
                                createdBy: request.headers.userId,
                                createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                            }
                        })

                        let userId = +request.headers.userId || 0;
                        let productId = +request.body.user_product_id || 0;

                        productTeamMemberService.addTeamMembersToProduct(productTeamMemberData, userId, productId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {

                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'addTeamMembersToProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/edit-team-member:
     *   put:
     *     tags:
     *       - ProductsController
     *     description:
     *       Edit Product Team Member Api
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
     *             - id
     *             - user_id
     *             - team_member_role_id
     *           properties:
     *             id:
     *               type: number
     *             user_id:
     *               type: number
     *             team_member_role_id:
     *               type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product updated Successfully
     * 
     */


    public editProductTeamMember(): any {
        return [
            authenticateJWT,
            this.productsValidation.editProductTeamMember(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const { teamMembers } = request.body;
                        productTeamMemberService.editTeamMembersOfProduct(teamMembers, +request.headers.userId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'editProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /products/delete-team-member:
     *   delete:
     *     tags:
     *       - ProductsController
     *     summary: Delete product team member by ID
     *     parameters:
     *       - in: query
     *         name: teamMemberId
     *         schema:
     *           type: integer
     *         required: true
     *         description: team member ID
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product Deleted Successfully.
     * 
     */

    public deleteProductTeamMember(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const id = +request.query.teamMemberId;
                        productTeamMemberService.deleteTeamMember(id, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }
                } catch (err: any) {
                    createLog(err, 'deleteTeamMember', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/team-member-roles:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all team members roles
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get products team members roles list Successfully.
     * 
     */

    public productTeamMemberRolesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        productTeamMemberService.getTeamMemberRoles(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productsTeamMembersRolesList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
  * @swagger
  * /products/get-product-formulation-by-id/{id}:
  *   get:
  *     tags:
  *       - ProductsController
  *     summary: Get Formulation Trials
  *     parameters:
  *       - name: token
  *         in: header
  *         type: string
  *         required: false
  *         description: Token
  *       - name: id
  *         in: path
  *         required: true
  *         schema:
  *           type: integer
  *         description: Fetch Data ProductFormulation By Id
  *     responses:
  *       200:
  *         description: Get Data ProductFormulation By Id
  * 
  */

    public productFormulationByFormulationId(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const id = request.params.id;
                        productFormulationService.getProductFormulationDetailById(+id, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productFormulationDetailByProductId', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /products/kpi/{product_id}:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all kpis of a product
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *       - name: product_id 
     *         in: path
     *         schema:
     *           type: integer
     *         required: false
     *         description: the product_id for which kpis to fetch
     *     responses:
     *       200:
     *         description: Get products kpi list Successfully.
     * 
     */

    public productKPIList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId: number | null = request.params.product_id ? +request.params.product_id : null;
                        productKPIModel.getProductKPI(productId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {

                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productsKPIList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/kpi-listing:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all kpis-listing
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get kpi list Successfully.
     * 
     */

    public productKPIListing(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        productKPIModel.getProductKPIListing(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {

                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productsKPIList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /products/add-product-kpi:
*   post:
*     tags:
*       - ProductsController
*     summary: add kpi to a product
*     parameters:
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*            - kpi,
*            - user_product_id,
*           properties:
*             kpi:
*                 type: array
*                 items:
*                     type: object
*                     properties:
*                         variantName:
*                             type: string
*                         user_product_kpi_lookup_id:
*                             type: number
*                         kpi_level:
*                             type: number
*                         kpi_value:
*                             type: string
*                     example: {variantName : 'string', user_product_kpi_lookup_id: 1, kpi_level: 0, kpi_value: 'string'}
*             user_product_id:
*                 type: number
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Product KPI added successfully.
*/

    public addProductKPI(): any {
        return [
            authenticateJWT,
            this.productsValidation.addProductKPI(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const { user_product_id, kpi } = request.body;
                        let variantNames = [];
                        // variantNames = kpi.map(k => k.product_team_category ? k.product_team_category : null);
                        const versionKpiData = kpi?.map((k)=>{
                            const versionData = {
                                user_product_id : +user_product_id,
                                lookup_product_category_id : +k?.product_team_category_id,
                                lookup_product_flavor_id : +k?.product_flavors,
                                lookup_product_varient_id : +k?.product_varient,
                                created_by : +request.headers.userId
                            }
                            return versionData;
                        })
                            await productService.addProductKpiVersions(versionKpiData, async (error: boolean, versionDetails: any)=> {
                                if (error) {
                                    console.error(error)
                                    return apiResponse.ErrorResponse(response, "GEN0004");
                                } else {
                                    const kpiData = kpi.map((val:any,index:number) => {

                                        return {
                                            user_product_id: parseInt(user_product_id),
                                            user_product_kpi_lookup_id: parseInt(val.user_product_kpi_lookup_id),
                                            kpi_level: parseInt(val.kpi_level),
                                            kpi_value: val.kpi_value,
                                            user_product_variant_id: null, // val?.variantName?.length ? versionDetails[val.variantName] : null,
                                            user_product_version_id : versionDetails[index]?.dataValues?.id,
                                            createdBy: request.headers.userId,
                                            createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                                        }
                                    })
                                    await productKPIModel.addProductKPI(kpiData, function (error: boolean, data: any, code: string) {
                                        if (error) {
                                            return apiResponse.ErrorResponse(response, code);
                                        } else {
    
                                            return apiResponse.successResponseWithData(response, code, data);
                                        }
                                    })
                                }
                            })
                    }

                } catch (error) {
                    console.error(error)
                    createLog(error, 'addKpisToProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/edit-product-kpi:
     *   put:
     *     tags:
     *       - ProductsController
     *     description:
     *       Edit Product KPI Api
     *     parameters:
     *       - in: body
     *         name: body
     *         schema:
     *           type: object
     *           required:
     *            - kpiUpdate,
     *           properties:
     *             kpiUpdate:
     *                 type: array
     *                 items:
     *                     type: object
     *                     properties:
     *                         user_product_variant_id:
     *                             type: number
     *                         variantName:
     *                             type: string
     *                         id:
     *                             type: number
     *                         user_product_kpi_lookup_id:
     *                             type: number
     *                         kpi_level:
     *                             type: number
     *                         kpi_value:
     *                             type: string
     *                         user_product_id:
     *                             type: number
     *                     example: {user_product_variant_id: 1, variantName : 'string', id: 1, user_product_kpi_lookup_id: 1, kpi_level: 0, kpi_value: 'string', 'user_product_id': 0}
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product KPI updated Successfully
     * 
     */
    public editProductKPIByID(): any {
        return [
            authenticateJWT,
            //this.productsValidation.editProductKPI(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const { kpiUpdate } = request.body;
                        
                        const versionKpiData = kpiUpdate?.map((kpi:any)=>{
                            return {
                                lookup_product_category_id : kpi?.lookup_product_category_id,
                                lookup_product_flavor_id : kpi?.lookup_product_flavor_id,
                                lookup_product_varient_id : kpi?.lookup_product_varient_id,
                                product_version_id : kpi?.product_version_id,
                                user_product_id : kpi?.user_product_id,
                                user_product_kpi_lookup_id : kpi?.user_product_kpi_lookup_id,
                            }
                        })
                        
                        await productService.SaveOrUpdateProductKpiVersions(+request.headers.userId,versionKpiData, async (error: boolean, versionDetails: any)=> {
                            if (error) {
                                console.error(error)
                                return apiResponse.ErrorResponse(response, "GEN0004");
                            } else {
                                const kpiData = kpiUpdate?.map((val:any,index:number) => {

                                    return {
                                        user_product_id: parseInt(val?.user_product_id),
                                        user_product_kpi_lookup_id: parseInt(val.user_product_kpi_lookup_id),
                                        kpi_level: parseInt(val.kpi_level),
                                        kpi_value: val.kpi_value,
                                        user_product_variant_id: null, // val?.variantName?.length ? versionDetails[val.variantName] : null,
                                        user_product_version_id : versionDetails[index]?.product_version_id,
                                        createdBy: request.headers.userId,
                                        createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                        id: val?.id
                                    }
                                })


                                productKPIModel.editProductKPI(kpiData, +request.headers.userId, function (error: boolean, data: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        return apiResponse.successResponseWithData(response, code, data);
                                    }
                                })
                            }
                        })
                    };
                } catch (error) {
                    console.error(error)
                    createLog(error, 'editProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
   * @swagger
   * /products/delete-sensory-evaluation:
   *   delete:
   *     tags:
   *       - ProductsController
   *     summary: Delete Sensory Evaluation 
   *     parameters:
   *       - name: body
   *         description: object
   *         in: body
   *         required: true
   *         schema:
   *           type: object
   *           required:
   *             - kpisIds
   *           properties:
   *             kpisIds:
   *               type: array
   *               items:
   *                  type: number
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description:  Sensory Evaluation Delete Successfully.
   *
   */
    public deleteProductKpiBydID(): any {
        return [
            authenticateJWT,
            this.productsValidation.deleteProductKpi(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const ids = request.body.kpisIds
                        productKPIModel.deleteProductKPI(ids, +request.headers.userId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'editProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
     * @swagger
     * /food/categories/list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get a Food Categories list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get food categories list Successfully.
     * 
     */

    public foodCategoriesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        foodCategoryModel.getFoodCategoriesList(function (error, data, code) {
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
     *       - name: isTest
     *         in: query
     *         type: string
     *         required: false
     *         description: get isTest product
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
     *       - name: foodCategory
     *         in: query
     *         type: number
     *         required: false
     *         description: food category Id
     *       - name: productCategory
     *         in: query
     *         type: number
     *         required: false
     *         description: product category Id
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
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
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const keyword: string = request.query.keyword ? request.query.keyword.toString() : null;
                        const page: number = request.query.page ? +request.query.page : null;
                        const limit: number = request.query.limit ? +request.query.limit : null;
                        const isTest: boolean = request.query.isTest ? JSON.parse(request.query.isTest as string) : null
                        const product_category_Ids: any = request.query.productCategory ? request.query.productCategory : null;
                        const food_category_id: number = request.query.foodCategory ? +request.query.foodCategory : null;
                        productService.getProductsList(user_id, roleId, keyword, product_category_Ids, food_category_id, isTest, page, limit, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                console.log(data);
                                const allProducts = {
                                    count :  data?.count,
                                    rows : data?.rows
                                }
                                return apiResponse.successResponseWithData(response, code, allProducts);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'listProducts', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /products/delete/{productId}:
     *   delete:
     *     tags:
     *       - ProductsController
     *     summary: Delete product by product ID
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product Deleted Successfully.
     * 
     */

    public deleteProduct(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const id = parseInt(request.params.productId)
                        productService.deleteProduct(user_id, id, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                // delete the team members
                                productService.deleteTeamMemberByProductId(id, () => {
                                    return apiResponse.successResponse(response, code);
                                })
                            }
                        })
                    }
                } catch (err: any) {
                    createLog(err, 'deleteProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /products/edit/{productId}:
     *   put:
     *     tags:
     *       - ProductsController
     *     description:
     *       Edit Product Api
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - product_name
     *             - product_category_id
     *             - food_category_id
     *             - product_description
     *             - is_test
     *           properties:
     *             product_name:
     *               type: string
     *             product_category_id:
     *               type: number
     *             food_category_id:
     *               type: number
     *             product_description:
     *               type: string
     *             is_test:
     *               type: boolean
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product updated Successfully
     * 
     */


    public editProduct(): any {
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
                            productId: parseInt(request.params.productId),
                            user_id: +request.headers.userId,
                            product_category_id: request.body.product_category_id ? request.body.product_category_id : null,
                            food_category_id: request.body.food_category_id ? request.body.food_category_id : null,
                            product_name: request.body.product_name ? request.body.product_name : null,
                            description: request.body.product_description ? request.body.product_description : null,
                            status: request.body.status ? parseInt(request.body.status) : null,
                            is_test: request.body.is_test ? 1 : 0,
                            updatedBy: request.headers.userId,
                            updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                        }
                        productService.editProduct(productData, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'editProduct', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/product-images:
     *   delete:
     *     tags:
     *       - ProductsController
     *     summary: Delete product images by image ID
     *     parameters:
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - product_id
     *             - image_ids
     *           properties:
     *             product_id:
     *               type: number
     *             image_ids:
     *               type: array
     *               items:
     *                  type: number
     *                  required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product image Deleted Successfully.
     *
     */

    public deleteImageProduct(): any {
        return [
            authenticateJWT,
            this.productsValidation.deleteProductImages(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        productModel.deleteImageProduct(request.body.product_id, request.body.image_ids, function (error: boolean, data: any, code: string) {
                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }
                            return apiResponse.ErrorResponse(response, code);
                        })

                    }

                } catch (err) {
                    createLog(err, 'deleteImageProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/detail/{productId}:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get a products detail by product ID
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get product detail Successfully.
    * 
    */

    public productDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            console.log(productDetails);
                            productService.getproductDetail(productDetails.id, user_id, function (error, data, code) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });

                    }

                } catch (err) {
                    createLog(err, 'productDetail', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /products/add-image/{productId}:
     *   post:
     *     tags:
     *       - ProductsController
     *     description:
     *       Add products Api
     *     consumes:
     *       - multipart/form-data
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *       - in: formData
     *         name: images1
     *         type: file
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: product images uploaded Successfully
     * 
     */

    public addImageProduct(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let productId = parseInt(request.params.productId)
                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });
                        // Limit number of files
                        const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                        if (+request.files.length > maxFileLimit) {
                            return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                        } else {
                            if (!request.files.length) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0016');
                            }
                        }
                        s3.uploadFileToLocalAndSaveToS3('uploadProductDocs', 'products/images', subFolderName, request, response, ['images'], productId, async function (err: any, docName: any) {
                            if (err) {
                                return apiResponse.ErrorResponse(response, "PRODUCT0010");
                            } else {
                                let files = [];
                                docName.forEach(function (name, index) {
                                    files.push({
                                        "user_product_id": productId,
                                        "photo_path": name,
                                        "default_image": request.files[index].fieldname === 'default_image' ? true : false,
                                        "status": 1,
                                        "created_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),

                                    });

                                });

                                productService.saveFileData(user_id, productId, files, function (error: boolean, filesData: Array<any>, fileCode: string) {
                                    if (!error) {
                                        let newDefaultImageObj = files.find(x => x.default_image);
                                        if (newDefaultImageObj) {
                                            let newSavedDefaultImageObj = filesData.find(x => x.photo_path === newDefaultImageObj.photo_path);
                                            productModel.updateDefaultImage(user_id, productId, newSavedDefaultImageObj.id, function (error: boolean, data: any, code: string) {
                                                if (!error) {
                                                    return apiResponse.successResponseWithData(response, "PRODUCT0008", filesData);
                                                }
                                                return apiResponse.ErrorResponse(response, code);
                                            });
                                        } else {
                                            return apiResponse.successResponseWithData(response, fileCode, filesData);
                                        }
                                    } else {
                                        return apiResponse.ErrorResponse(response, fileCode);
                                    }
                                });
                            }
                        });
                    }
                } catch (err) {
                    createLog(err, 'addImageProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/{productId}/add-bulk-product-additives:
     *   post:
     *     tags:
     *       - ProductsController
     *     description:
     *       Add Bulk Product Additives
     *     consumes:
     *       - multipart/form-data
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - in: formData
     *         name: app_name
     *         type: string
     *         required: false
     *       - in: formData
     *         name: flag_name
     *         type: string
     *         required: false
     *       - in: formData
     *         name: label_image
     *         type: file
     *         required: false
     *       - in: formData
     *         name: addIngredient
     *         type: boolean
     *         required: true
     *         description: add Ingredient
     *       - in: formData
     *         name: ingredients
     *         type: array
     *         items:
     *           type: string
     *         example: ["str1", "str2"]
     *         required: true
     *         description: ingredients
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product Additives display Successfully.
     */

    public searchBulkAddProductAdditives(): any {
        return [
            authenticateJWT,
            this.productsValidation.addProductAdditives(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let appName = request.body.app_name || null;
                        let flagName = request.body.flag_name || null;
                        const user_id = +request.headers.userId;
                        let FilesRequest = request.files ? request.files : [];
                        let productId: number = parseInt(request.params.productId);
                        let ingredients: string[] = request.body.ingredients ? request.body.ingredients.split(",") : [];
                        let addIngredient: string = request.body.addIngredient ?? "false";
                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });
                        if (+FilesRequest.length > 0) {
                            s3.uploadFileToLocalAndSaveToS3('uploadProductDocs', 'products/images', subFolderName, request, response, ['images'], productId, function (err: any, docName: any) {
                                if (err) {
                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                } else {
                                    let files = [];
                                    docName.forEach(function (name, index) {
                                        files.push({
                                            "id": productId,
                                            "label_image_path": name,
                                        });
                                    })
                                    productModel.searchAndAddBulkProductAdditives(user_id, productId, null, appName, flagName, files, ingredients, null, null, addIngredient, function (error: boolean, data: any, code: string) {
                                        if (error) {
                                            return apiResponse.ErrorResponse(response, code);
                                        } else {
                                            return apiResponse.successResponseWithData(response, code, data);
                                        }
                                    })
                                }
                            });
                        } else {
                            productModel.searchAndAddBulkProductAdditives(user_id, productId, null, appName, flagName, [], ingredients, null, null, addIngredient, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }
                    }
                } catch (err) {
                    createLog(err, 'searchBulkAddProductAdditives', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/{productId}/edit-product-additive/{productAdditiveId}:
     *   put:
     *     tags:
     *       - ProductsController
     *     summary: Update Product Additive
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - in: path
     *         name: productAdditiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product additive ID
     *       - name: body
     *         description: object
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - addditive_name
     *             - extraction_id
     *             - app_name
     *             - flag_name
     *           properties:
     *             additive_name:
     *               type: string
     *             plant_extraction_id:
     *               type: number
     *             app_name:
     *               type: string
     *             flag_name:
     *               type: string
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product Additives updated Successfully.
     *
     */

    public updateProductAdditive(): any {
        return [
            authenticateJWT,
            this.productsValidation.updateProductAdditive(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let appName = request.body.app_name || null;
                        let flagName = request.body.flag_name || null;
                        let productAdditiveData = {
                            id: parseInt(request.params.productAdditiveId),
                            user_product_id: parseInt(request.params.productId),
                            extraction_id: request.body.plant_extraction_id ? parseInt(request.body.plant_extraction_id) : null,
                            is_plant_linked: request.body.isPlantLinked ? request.body.isPlantLinked : '',
                            additive_name: request.body.additive_name ? request.body.additive_name : null,
                        }
                        productModel.editProductAdditive(user_id, appName, flagName, productAdditiveData, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'updateProductAdditive', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
      * @swagger
      * /products/{productId}/link-product-ingredient/{productAdditiveId}:
      *   put:
      *     tags:
      *       - ProductsController
      *     summary: Update Product Additive
      *     parameters:
      *       - in: path
      *         name: productId
      *         schema:
      *           type: integer
      *         required: true
      *         description: product ID
      *       - in: path
      *         name: productAdditiveId
      *         schema:
      *           type: integer
      *         required: true
      *         description: product additive ID
      *       - name: body
      *         description: object
      *         in: body
      *         required: true
      *         schema:
      *           type: object
      *           required:
      *             - addditive_name
      *             - extraction_id
      *             - functionality_id
      *           properties:
      *             additive_name:
      *               type: string
      *             plant_extraction_id:
      *               type: number
      *             functionality_id:
      *               type: number
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: token
      *     responses:
      *       200:
      *         description: Plant Preparation Add Successfully.
      *
      */

    public linkPlantPreparation(): any {
        return [
            authenticateJWT,
            this.productsValidation.updateProductAdditive(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let productAdditiveData = {
                            id: parseInt(request.params.productAdditiveId),
                            user_product_id: parseInt(request.params.productId),
                            extraction_id: request.body.plant_extraction_id ? parseInt(request.body.plant_extraction_id) : null,
                            functionality_id: request.body.functionality_id ? parseInt(request.body.functionality_id) : null,
                            is_plant_linked: request.body.isPlantLinked ? request.body.isPlantLinked : 0,
                            additive_name: request.body.additive_name ? request.body.additive_name : null,
                        }
                        productModel.linkPreparationPlant(user_id, productAdditiveData, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'updateProductAdditive', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
      * @swagger
      * /products/{productId}/link-product-ingredient-additive/{productAdditiveId}:
      *   put:
      *     tags:
      *       - ProductsController
      *     summary: Update Product Additive
      *     parameters:
      *       - in: path
      *         name: productId
      *         schema:
      *           type: integer
      *         required: true
      *         description: product ID
      *       - in: path
      *         name: productAdditiveId
      *         schema:
      *           type: integer
      *         required: true
      *         description: product additive ID
      *       - name: body
      *         description: object
      *         in: body
      *         required: true
      *         schema:
      *           type: object
      *           required:
      *             - addditive_name
      *             - extraction_id
      *             - functionality_id
      *           properties:
      *             additive_name:
      *               type: string
      *             plant_extraction_id:
      *               type: number
      *             functionality_id:
      *               type: number
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: token
      *     responses:
      *       200:
      *         description: Plant Preparation Add Successfully.
      *
      */    
    public linkAdditivePreparation(): any {
        return [
            authenticateJWT,
            this.productsValidation.updateProductAdditive(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let productAdditiveData = {
                            id: parseInt(request.params.productAdditiveId),
                            user_product_id: parseInt(request.params.productId),
                            additive_id: request.body.additive_id ? parseInt(request.body.additive_id) : null,
                            additive_name: request.body.additive_name ? request.body.additive_name : null,
                        }
                        productModel.linkPreparationAdditive(user_id, productAdditiveData, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'updateProductAdditive', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
     * @swagger
     * /products/{productId}/delete-product-additive/{productAdditiveId}:
     *   delete:
     *     tags:
     *       - ProductsController
     *     summary: Delete product additive by additive ID
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - in: path
     *         name: productAdditiveId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product additive ID
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: token
     *     responses:
     *       200:
     *         description: Product Additive Deleted Successfully.
     * 
     */

    public deleteProductAdditive(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        productModel.deleteProductAdditive(user_id, parseInt(request.params.productId), parseInt(request.params.productAdditiveId), function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'deleteProductAdditive', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /products/update-default-image/{productId}:
      *   put:
      *     tags:
      *       - ProductsController
      *     description:
      *       Update product default image Api
      *     parameters:
      *       - in: path
      *         name: productId
      *         type: integer
      *       - name: token
      *         in: header
      *         type: string
      *         required: true
      *       - name: body
      *         description: object
      *         in: body
      *         required: true
      *         schema:
      *           type: object 
      *           required:
      *             - image_id
      *           properties:
      *             image_id:
      *               type: number 
      *     responses:
      *       200:
      *         description: Default Image updated successfully.
      * 
      */

    public updateDefaultImage(): any {
        return [
            authenticateJWT,
            this.productsValidation.updateDefaultImage(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        productModel.updateDefaultImage(user_id, parseInt(request.params.productId), request.body.image_id, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })

                    }
                } catch (err) {
                    createLog(err, 'updateDefaultImage', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/status/{productId}:
    *   put:
    *     tags:
    *       - ProductsController
    *     description:
    *       mark product status as complete
    *     parameters:
    *       - in: path
    *         name: productId
    *         type: integer
    *         required: true
    *       - name: token
    *         in: header
    *         type: string
    *         required: true
    *     responses:
    *       200:
    *         description: Update product status as complete successfully.
    * 
    */

    public updateStatusForCompleteProduct(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = parseInt(`${request.headers.userId}`);
                        productModel.updateStatusForCompleteProduct(parseInt(request.params.productId), userId, function (error: boolean, code: string) {
                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }
                            return apiResponse.ErrorResponse(response, code);
                        })
                    }
                } catch (err) {
                    createLog(err, 'updateStatusForCompleteProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/{productId}/share-product/{encryptedProductId}:
     *   post:
     *     tags:
     *       - ProductsController
     *     summary: Share Product
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - in: path
     *         name: encryptedProductId
     *         schema:
     *           type: string
     *         required: true
     *         description: Encrypted ProductId ID
     *       - in: body
     *         name: emails share with
     *         schema:
     *           type: array
     *           items:
     *             type: string
     *           example: ["str@str.com"]
     *         required: true
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Product Shared Successfully.
     */


    public addShareProduct(): any {
        return [
            authenticateJWT,
            this.productsValidation.addShareProduct(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        productModel.addShareProduct(user_id, parseInt(request.params.productId), request.params.encryptedProductId.toString(), request.body, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'addShareProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
    * @swagger
    * /products/shared-products/list:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get a shared Products list
    *     parameters:
    *       - name: keyword
    *         in: query
    *         type: string
    *         required: false
    *         description: search shared product by keyword name
    *       - name: page
    *         in: query
    *         type: integer
    *         required: false
    *         description: Get shared products list by page
    *       - name: foodCategory
    *         in: query
    *         type: number
    *         required: false
    *         description: food category Id
    *       - name: productCategory
    *         in: query
    *         type: number
    *         required: false
    *         description: product category Id
    *       - name: limit
    *         in: query
    *         type: integer
    *         required: false
    *         description: Get shared products list by limit
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get shared products list Successfully.
    * 
    */

    public listShareProducts(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const keyword: string = request.query.keyword ? request.query.keyword.toString() : null;
                        const page: number = request.query.page ? +request.query.page : null;
                        const limit: number = request.query.limit ? +request.query.limit : null;
                        const product_category_id: number = request.query.productCategory ? +request.query.productCategory : null;
                        const food_category_id: number = request.query.foodCategory ? +request.query.foodCategory : null;
                        productModel.getSharedProductsList(user_id, product_category_id, food_category_id, keyword, page, limit, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'listShareProducts', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
     * @swagger
     * /products/{productId}/share-products/already-shared-list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get Product Already Share list
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get product already share list Successfully.
     * 
     */

    public listEmailsProductAlreadyShareWith(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        productModel.getEmailsProductAlreadyShareWithList(user_id, parseInt(request.params.productId), function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'listEmailsProductAlreadyShareWith', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/{productId}/share-products/revoke-email/{userId}:
     *   post:
     *     tags:
     *       - ProductsController
     *     summary: Revoke email
     *     parameters:
     *       - in: path
     *         name: productId
     *         schema:
     *           type: integer
     *         required: true
     *         description: product ID
     *       - in: path
     *         name: userId
     *         schema:
     *           type: integer
     *         required: true
     *         description: user ID
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Email Revoked Successfully.
     * 
     */

    public RevokeEmailProductAlreadyShareWith(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        productModel.RevokeEmailWithUserIdProductAlreadyShareWith(parseInt(request.params.userId), parseInt(request.params.productId), function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'RevokeEmailProductAlreadyShareWith', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/search-replacements:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Search Product Replacements
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - name: body
    *         in: body
    *         required: true
    *         description: body
    *         schema:
    *           type: object 
    *           required:
    *             - additivesId
    *           properties:
    *             additivesId:
    *               type: array
    *               items:
    *                 type: integer
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Product Replacements Searched Successfully.
    */

    public productSearchReplacements(): any {
        return [
            authenticateJWT,
            this.productsValidation.productSearchReplacements(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let additivesId = request.body && request.body.additivesId ? request.body.additivesId : [];
                        productModel.SearchProductReplacements(user_id, parseInt(request.params.productId), additivesId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'productSearchReplacements', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/popular-products/list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get a Popular Products list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get popular products list Successfully.
     * 
     */

    public listPopularProducts(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        let popularProductIds = (process.env.DEFAULT_POPULAR_PRODUCTS_IDS).split(',').map(function (popularProductId) {
                            return +popularProductId;
                        });
                        productModel.getPopularProductsList(popularProductIds, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'listPopularProducts', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/add-replacement/{additivePlantReplacementId}:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Add Replacement to list
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - in: path
    *         name: additivePlantReplacementId
    *         schema:
    *           type: integer
    *         required: true
    *         description: additive plant replacement ID
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Product Additive Replacement Added Successfully.
    */

    public addProductReplacementToList(): any {
        return [
            authenticateJWT,
            this.productsValidation.addProductReplacementToListValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            productReplacementService.AddProductReplacementToList(user_id, parseInt(productDetails.id), parseInt(request.params.additivePlantReplacementId), function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        })
                    }

                } catch (err) {
                    createLog(err, 'addProductReplacementToList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
  * @swagger
  * /products/{productId}/delete-replacement/{productReplacementId}:
  *   delete:
  *     tags:
  *       - ProductsController
  *     summary: Delete Replacement 
  *     parameters:
  *       - in: path
  *         name: productId
  *         schema:
  *           type: integer
  *         required: true
  *         description: product ID
  *       - in: path
  *         name: productReplacementId
  *         schema:
  *           type: integer
  *         required: true
  *         description: productReplacementId
  *       - name: token
  *         in: header
  *         type: string
  *         required: false
  *         description: token
  *     responses:
  *       200:
  *         description: Product Replacement Deleted Successfully.
  */

    public deleteProductReplacement(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            this.productsValidation.productReplacementIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            productReplacementService.deleteProductReplacement(user_id, parseInt(productDetails.id), parseInt(request.params.productReplacementId), function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponse(response, code);
                                }
                            })
                        })

                    }
                } catch (err) {
                    createLog(err, 'deleteProductReplacement', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /** 
    * @swagger
    * /products/{productId}/replacement-log-add/{productAdditiveReplacementId}:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Add product replacement log
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - in: path
    *         name: productAdditiveReplacementId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product additive replacement ID
    *       - in: formData
    *         name: comment
    *         type: string
    *         required: true
    *         description: comment
    *       - in: formData
    *         name: file1
    *         type: file
    *         required: false
    *         description: file1
    *       - in: formData
    *         name: file2
    *         type: file
    *         required: false
    *         description: file2
    *       - in: formData
    *         name: tags
    *         type: array
    *         items:
    *           type: string
    *         example: ["str1", "str2"]
    *         required: false
    *         description: tags
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Product Replacement Log Added Successfully.
    */
    public addLogForSingleReplacement(): any {
        return [
            authenticateJWT,
            this.productsValidation.addLogForSingleReplacementValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            let ReplacementDataForLogs = {
                                productId: product.id,
                                productAdditiveReplacementId: parseInt(request.params.productAdditiveReplacementId),
                                comment: request.body.comment,
                                status: 1
                            }
                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                productReplacementService.AddProductReplacementLog(ReplacementDataForLogs, function (error: boolean, replacementLogDataObj: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        if (+request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductReplacementLogDocs', 'productReplacementLog/files', subFolderName, request, response, ['files'], replacementLogDataObj.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_replacement_log_id": replacementLogDataObj.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                                    productReplacementService.saveDataForFilesAndTags(replacementLogDataObj.id, files, tags, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: replacementLogDataObj.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            productReplacementService.saveDataForFilesAndTags(replacementLogDataObj.id, [], tags, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: replacementLogDataObj.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'addLogForSingleReplacement', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/{productAdditiveReplacementId}/replacement-log-details/{productReplacementLogId}:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get product replacement log by product id and product replacement log id
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *       - in: path
    *         name: productAdditiveReplacementId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product additive replacement ID
    *       - in: path
    *         name: productReplacementLogId
    *         schema:
    *           type: integer
    *         required: true
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get product replacement log detail Successfully.
    * 
    */

    public getProductReplacementLogDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            productReplacementService.getProductReplacementLogDetail(product.id, parseInt(request.params.productAdditiveReplacementId), parseInt(request.params.productReplacementLogId), function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getProductReplacementLogDetail', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/{productAdditiveReplacementId}/replacement-log-edit/{productReplacementLogId}:
    *   put:
    *     tags:
    *       - ProductsController
    *     summary: update product replacement log
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - in: path
    *         name: productAdditiveReplacementId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product additive replacement ID
    *       - in: path
    *         name: productReplacementLogId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product replacement log ID
    *       - in: formData
    *         name: comment
    *         type: string
    *         required: true
    *         description: comment
    *       - in: formData
    *         name: file1
    *         type: file
    *         required: false
    *         multiple: true
    *         description: file1
    *       - in: formData
    *         name: file2
    *         type: file
    *         required: false
    *         description: file2
    *       - in: formData
    *         name: tags
    *         type: array
    *         items:
    *           type: string
    *         example: ["str1", "str2"]
    *         required: false
    *         description: tags
    *       - in: formData
    *         name: fileIds
    *         type: array
    *         items:
    *           type: integer
    *         example: [0, 1]
    *         required: false
    *         description: fileIds
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Product Replacement Log Updated Successfully.
    */
    public updateSingleProductReplacementLog(): any {
        return [
            authenticateJWT,
            this.productsValidation.addLogForSingleReplacementValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            let ReplacementDataForLogs = {
                                productId: product.id,
                                productAdditiveReplacementId: parseInt(request.params.productAdditiveReplacementId),
                                id: parseInt(request.params.productReplacementLogId),
                                comment: request.body.comment,
                            }
                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            let fileIds: number[] = request.body && request.body.fileIds ? request.body.fileIds.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                productReplacementService.updateProductReplacementLog(ReplacementDataForLogs, function (error: boolean, replacementLogDataObj: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        if (+request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductReplacementLogDocs', 'productReplacementLog/files', subFolderName, request, response, ['files'], ReplacementDataForLogs.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_replacement_log_id": ReplacementDataForLogs.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                                    productReplacementService.updateDataForFilesAndTags(ReplacementDataForLogs.id, files, tags, fileIds, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            productReplacementService.updateDataForFilesAndTags(ReplacementDataForLogs.id, [], tags, fileIds, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'updateSingleProductReplacementLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/replacement-details/{additivePlantReplacementId}:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get product replacement details by product id and additive plant replacement id
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product Id
    *       - in: path
    *         name: additivePlantReplacementId
    *         schema:
    *           type: integer
    *         required: true
    *         description: additive plant replacement ID
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get product replacement detail Successfully.
    */

    public getProductRelacementDetail(): any {
        return [
            authenticateJWT,
            this.productsValidation.addProductReplacementToListValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        productReplacementService.getProductReplacementDetail(user_id, parseInt(request.params.productId), parseInt(request.params.additivePlantReplacementId), function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getProductRelacementDetail', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
       * @swagger
       * /products/{productId}/save-comment:
       *   post:
       *     tags:
       *       - ProductsController
       *     summary: Save Comment
       *     parameters:
       *       - in: path
       *         name: productId
       *         schema:
       *           type: integer
       *         required: true
       *         description: product ID
       *       - in: body
       *         name: body
       *         schema:
       *           type: object
       *           required:
       *             - comment
       *           properties:
       *             comment:
       *               type: string
       *               description: product comment
       *       - name: token
       *         in: header
       *         type: string
       *         required: false
       *         description: token
       *     responses:
       *       200:
       *         description: Product comment saved Successfully.
       */

    public saveComment(): any {
        return [
            authenticateJWT,
            this.productsValidation.saveComment(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(+request.headers.userId, roleId, parseInt(request.params.productId)).then((product) => {
                            let productData = {
                                user_product_id: product.id,
                                comment: request.body.comment,
                            };
                            productModel.saveComment(productData, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'saveComment', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/replacement-log-tags:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get Unique Replacement Log Tags
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product Id
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get replacement log tags list Successfully.
    */

    public getUniqueReplacementLogTags(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            productModel.getUniqueReplacementLogTags(function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getUniqueReplacementLogTags', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
* @swagger
* /products/{productId}/create-replacement-group:
*   post:
*     tags:
*       - ProductsController
*     summary: Create new replacement group
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: product Id
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*             - comment
*             - groupData
*             - groupName
*           properties:
*             comment:
*               type: string
*             groupData:
*               type: object
*             groupName:
*               type: string
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Replacement group created successfully..
*/


    public createReplacementGroup(): any {
        return [
            authenticateJWT,
            this.productsValidation.productReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        const userId = +request.headers.userId;
                        let data = request.body
                        replacementGroupsService.createReplacementGroup(productId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createReplacementGroup', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
    * @swagger
    * /products/{productId}/{groupId}/update-replacement-group:
    *   put:
    *     tags:
    *       - ProductsController
    *     summary: Update replacement group
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Product Id
    *       - in: path
    *         name: groupId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Group Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - groupData
    *             - groupName
    *             - comment
    *           properties:
    *             groupData:
    *               type: object
    *             groupName:
    *               type: string
    *             comment:
    *               type: string
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Replacement group updated successfully..
    */



    public updateReplacementGroup(): any {
        return [
            authenticateJWT,
            this.productsValidation.productReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const groupId = +request.params.groupId;
                        const productId = +request.params.productId;
                        const userId = +request.headers.userId;

                        let data = request.body
                        replacementGroupsService.updateReplacementGroup(groupId, userId, productId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateReplacementGroup', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
   * @swagger
   * /products/{productId}/delete-replacement-group/{groupId}:
   *   delete:
   *     tags:
   *       - ProductsController
   *     summary: Delete replacement group
   *     parameters:
   *       - in: path
   *         name: productId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Product Id
   *       - in: path
   *         name: groupId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Group Id
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description: Replacement group deleted successfully.
   */


    public deletePlantAdditiveReplacementGroup(): any {
        return [
            authenticateJWT,
            // this.productsValidation.plantAdditiveReplacementValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const groupId = +request.params.groupId;
                        const productId = +request.params.productId;
                        replacementGroupsService.deletePlantAdditiveReplacementGroup(groupId, productId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deletePlantAdditiveReplacementGroup', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
   * @swagger
   * /products/{productId}/get-replacement-groups:
   *   get:
   *     tags:
   *       - ProductsController
   *     summary: Get product replacement groups
   *     parameters:
   *       - in: path
   *         name: productId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Product Id
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description: Replacement groups fetched successfully.
   */

    public getReplacementGroupsForProduct(): any {
        return [
            authenticateJWT,
            // this.productsValidation.plantAdditiveReplacementValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const groupId = +request.params.groupId;
                        const productId = +request.params.productId;
                        replacementGroupsService.getReplacementGroupsForProduct(productId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getReplacementGroupsForProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /** 
 * @swagger
 * /products/{productId}/replacement-group-log-add/{productReplacementGroupId}:
 *   post:
 *     tags:
 *       - ProductsController
 *     summary: Add product replacement group log.
 *     parameters:
 *       - in: path
 *         name: productId
 *         schema:
 *           type: integer
 *         required: true
 *         description: product ID
 *       - in: path
 *         name: productReplacementGroupId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Product replacement group ID
 *       - in: formData
 *         name: comment
 *         type: string
 *         required: true
 *         description: comment
 *       - in: formData
 *         name: file1
 *         type: file
 *         required: false
 *         description: file1
 *       - in: formData
 *         name: file2
 *         type: file
 *         required: false
 *         description: file2
 *       - in: formData
 *         name: tags
 *         type: array
 *         items:
 *           type: string
 *         example: ["str1", "str2"]
 *         required: false
 *         description: tags
 *       - name: token
 *         in: header
 *         type: string
 *         required: false
 *         description: token
 *     responses:
 *       200:
 *         description: Product Replacement Group Log Added Successfully.
 */

    public addLogForGroupReplacement(): any {
        return [
            authenticateJWT,
            this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id: number = +request.headers.userId || 0;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            let ReplacementGroupDataForLogs = {
                                productId: product.id,
                                productReplacementGroupId: parseInt(request.params.productReplacementGroupId),
                                comment: request.body.comment,
                                status: 1
                            }

                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {

                                replacementGroupLogsService.AddProductReplacementGroupLog(ReplacementGroupDataForLogs, user_id, function (error: boolean, replacementGroupLogData: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {

                                        if (+request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductReplacementGroupLogDocs', 'productReplacementGroupLog/files', subFolderName, request, response, ['files'], replacementGroupLogData.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_replacement_group_log_id": replacementGroupLogData.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });

                                                    replacementGroupLogsService.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, files, tags, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            replacementGroupLogsService.saveDataForReplacementGroupFilesAndTags(replacementGroupLogData.id, [], tags, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: replacementGroupLogData.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {
                            createLog(err, 'addLogForGroupReplacement', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'addLogForGroupReplacement', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
   * @swagger
   * /products/{productId}/{productReplacementGroupId}/replacement-group-log-details:
   *   get:
   *     tags:
   *       - ProductsController
   *     summary: Get product replacement group log by product id and product replacement group log id
   *     parameters:
   *       - in: path
   *         name: productId
   *         schema:
   *           type: integer
   *         required: true
   *       - in: path
   *         name: productReplacementGroupId
   *         schema:
   *           type: integer
   *         required: true
   *         description: Product replacement group id
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description: Product replacement group log details fetched Successfully.
   * 
   */

    public getProductReplacementGroupLogDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            replacementGroupLogsService.getProductReplacementGroupLogDetail(product.id, parseInt(request.params.productReplacementGroupId), function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            createLog(err, 'getProductReplacementGroupLogDetail', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getProductReplacementGroupLogDetail', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
  * @swagger
  * /products/{productId}/{productReplacementGroupId}/replacement-group-log-edit/{productReplacementLogId}:
  *   put:
  *     tags:
  *       - ProductsController
  *     summary: update product replacement group log
  *     parameters:
  *       - in: path
  *         name: productId
  *         schema:
  *           type: integer
  *         required: true
  *         description: product ID
  *       - in: path
  *         name: productReplacementGroupId
  *         schema:
  *           type: integer
  *         required: true
  *         description: product additive replacement ID
  *       - in: path
  *         name: productReplacementLogId
  *         schema:
  *           type: integer
  *         required: true
  *         description: product replacement group log ID
  *       - in: formData
  *         name: comment
  *         type: string
  *         required: true
  *         description: comment
  *       - in: formData
  *         name: file1
  *         type: file
  *         required: false
  *         multiple: true
  *         description: file1
  *       - in: formData
  *         name: file2
  *         type: file
  *         required: false
  *         description: file2
  *       - in: formData
  *         name: tags
  *         type: array
  *         items:
  *           type: string
  *         example: ["str1", "str2"]
  *         required: false
  *         description: tags
  *       - in: formData
  *         name: fileIds
  *         type: array
  *         items:
  *           type: integer
  *         example: [0, 1]
  *         required: false
  *         description: fileIds
  *       - name: token
  *         in: header
  *         type: string
  *         required: false
  *         description: token
  *     responses:
  *       200:
  *         description: Product Replacement Group Log Updated Successfully.
  */

    public updateSingleProductReplacementGroupLog(): any {
        return [
            authenticateJWT,
            this.productsValidation.addLogForSingleReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id: number = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            let ReplacementDataForLogs = {
                                productId: product.id,
                                productAdditiveReplacementId: parseInt(request.params.productReplacementGroupId),
                                id: parseInt(request.params.productReplacementLogId),
                                comment: request.body.comment,
                            }

                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            let fileIds: number[] = request.body && request.body.fileIds ? request.body.fileIds.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                replacementGroupLogsService.updateProductReplacementGroupLog(ReplacementDataForLogs, user_id, function (error: boolean, replacementLogDataObj: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        if (+request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductReplacementGroupLogDocs', 'productReplacementGroupLog/files', subFolderName, request, response, ['files'], ReplacementDataForLogs.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_replacement_group_log_id": ReplacementDataForLogs.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                                    replacementGroupLogsService.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, files, tags, fileIds, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            replacementGroupLogsService.updateDataForReplacementGroupFilesAndTags(ReplacementDataForLogs.id, [], tags, fileIds, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: ReplacementDataForLogs.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {
                            createLog(err, 'updateSingleProductReplacementGroupLog', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'updateSingleProductReplacementGroupLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
  * @swagger
  * /products/{productId}/replacement-group-log-tags:
  *   get:
  *     tags:
  *       - ProductsController
  *     summary: Get Unique replacement group Log Tags
  *     parameters:
  *       - in: path
  *         name: productId
  *         schema:
  *           type: integer
  *         required: true
  *         description: product Id
  *       - name: token
  *         in: header
  *         type: string
  *         required: false
  *         description: token
  *     responses:
  *       200:
  *         description: Get replacement group log tags list Successfully.
  */

    public getUniqueReplacementGroupLogTags(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            replacementGroupLogsService.getUniqueReplacementGroupLogTags(function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getUniqueReplacementGroupLogTags', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/search-plant-replacement-suggestion:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Get a plants replacement suggestion
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - name: body
    *         in: body
    *         required: true
    *         description: body
    *         schema:
    *           type: object 
    *           required:
    *             - additivesId
    *           properties:
    *             additivesId:
    *               type: array
    *               items:
    *                 type: integer
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Plant suggestion list display Successfully.
    * 
    */

    public searchPlantsReplacementSuggestions(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let additivesId = request.body && request.body.additivesId ? request.body.additivesId : [];
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            productModel.searchPlantsReplacementSuggestions(user_id, parseInt(productDetails.id), additivesId, function (error: boolean, data: any, code: string) {

                                if (!error) {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }

                                return apiResponse.unauthorizedResponse(response, code);
                            })
                        })

                    }

                } catch (err) {
                    createLog(err, 'searchPlantsReplacementSuggestions', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/create-product-formulation:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Create new formulation group
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - formulationName
    *             - formulationData
    *             - preparedByUserId
    *             - conductedByUserId
    *             - preparationSteps
    *             - approvedByUserId
    *             - formulationResult
    *             - formulationKPIData
    *             - inference
    *             - objective
    *             - formulationId
    *           properties:
    *             formulationName:
    *               type: string
    *             preparedByUserId:
    *                type: number
    *             conductedByUserId:
    *                type: number
    *             preparationSteps:
    *                type: string
    *             approvedByUserId:
    *                type: number
    *             formulationResult:
    *                type: string
    *             inference:
    *                type: string
    *             objective:
    *                type: string
     *             formulationKPIData:
    *                type: array
    *                items:
    *                   type: object
    *                   properties:
    *                     id:
    *                       type: number
    *                     user_product_variant_id:
    *                       type: number
    *             formulationData:
    *                type: object
    *                properties:
    *                  additivePlantReplacementIds:
    *                    type: object
    *                  groupIds:
    *                    type: object
    *                  userProductadditiveIds:
    *                    type: object
    *                  additiveProductIds:
    *                    type: object
    *                example:
    *                  groupIds: {}
    *                  additivePlantReplacementIds: {}
    *                  userProductadditiveIds: {}
    *                  additiveProductIds: {} 
    *             formulationId:
    *                type: number
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Formulation group created successfully
    * 
    */

    public createFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.addUpdateformulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        let userId: number = +request.headers.userId || 0
                        let data = request.body
                        productFormulationService.createFormulation(productId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }



    /**
* @swagger
* /products/{productId}/{formulationId}/update-product-formulation:
*   put:
*     tags:
*       - ProductsController
*     summary: Update formulation group
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: Product Id
*       - in: path
*         name: formulationId
*         schema:
*           type: integer
*         required: true
*         description: Formulation Id
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*             - formulationData
*             - formulationName
*             - comment
*             - preparedByUserId
*             - conductedByUserId
*             - preparationSteps
*             - approvedByUserId
*             - formulationResult
*             - inference
*             - objective
*           properties:
    *             formulationName:
    *               type: string
    *             comment:
    *               type: string
    *             preparedByUserId:
    *                type: number
    *             conductedByUserId:
    *                type: number
    *             preparationSteps:
    *                type: string
    *             approvedByUserId:
    *                type: number
    *             formulationResult:
    *                type: string
    *             inference:
    *                type: string
    *             objective:
    *                type: string
    *             formulationKPIData:
    *                type: array
    *                items:
    *                   type: object
    *                   properties:
    *                     id:
    *                       type: number
    *                     user_product_variant_id:
    *                       type: number
    *                     user_product_kpi_lookup_id:
    *                       type: number
    *                     user_product_kpi_lookup_value:
    *                       type: string
    *                     observation_log:
    *                       type: string
    *                     is_tested_in_external_lab:
    *                       type: string
    *                     user_product_kpi_lookup_result:
    *                       type: number
    *             formulationData:
    *                type: object
    *                properties:
    *                  additivePlantReplacementIds:
    *                    type: object
    *                  groupIds:
    *                    type: object
    *                  userProductadditiveIds:
    *                    type: object
    *                  additiveProductIds:
    *                    type: object
    *                example:
    *                  groupIds: {}
    *                  additivePlantReplacementIds: {}
    *                  userProductadditiveIds: {}
    *                  additiveProductIds: {} 
    *             formulationId:
    *                type: number
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Product formulation updated successfully.
*/


    public updateProductFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.addUpdateformulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        const userId: number = +request.headers.userId;
                        let data = request.body

                        productFormulationService.updateProductFormulation(formulationId, userId, productId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateProductFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    public updateProductFormulationStatus(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        const userId: number = +request.headers.userId;
                        let data = request.body

                        productFormulationService.updateProductFormulationStatus(formulationId, userId, productId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'updateProductFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

// bulk update for product formulation
    public updateBulkProductFormulations(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (!request.body || request.body.length === 0) {
                            return apiResponse.ErrorResponseWithMsg(response, "GEN0004", "Please Update Something.");
                        } else {
                            const productId = +request.params.productId;
                            const userId: number = +request.headers.userId;
                            const data = request.body;
    
                            if (data && data.length) {
                                for (const formulation of data) {
                                    const formulationId = formulation.formulationId;
                                    const formulationDetails = { formulation_name: formulation.formulationName, objective: formulation.objective, inference: formulation.inference };
                                    
                                    // Update formulation details
                                    await productFormulationService.updateBulkProductFormulation(userId, formulationId, productId, formulationDetails, function (error: boolean, code: string, detail: any) {
                                        if (error) {
                                            return apiResponse.ErrorResponse(response, code);
                                        }
                                    });

                                    // Update weight and percentage details
                                    const combinedDetails = formulation.weight.map((weight: any) => {
                                        const correspondingPercentage = formulation.percentage.find((percentage: any) => percentage.ingredient_id === weight.ingredient_id);
                                        return {
                                            ingredient_id: weight.ingredient_id,
                                            weight: weight.weight,
                                            percentage: correspondingPercentage ? correspondingPercentage.percentage : undefined,
                                        };
                                    });

                                    await productFormulationService.updateBulkFormulationDetails(userId, formulationId, productId, combinedDetails, function (error: boolean, code: string, detail: any) {
                                        if (error) {
                                            return apiResponse.ErrorResponse(response, code);
                                        }
                                    });
    
                                    let kpiDetailsList = [];
                                    if (formulation?.kpis && formulation?.kpis?.length) {
                                        for (const kpi of formulation?.kpis) {
                                            const kpiDetails = {
                                                observation_log: kpi.observation_log,
                                                user_product_kpi_lookup_result: kpi.kpi_result,
                                                user_product_kpi_lookup_id: kpi.kpi_lookup_id,
                                                user_product_kpi_lookup_value: kpi.kpi_value || '',
                                                user_product_formulation_id: formulationId,
                                                user_product_kpi_id: kpi.user_product_kpi_id || '',
                                                user_product_variant_id: kpi.user_product_variant_id || '',
                                                is_tested_in_external_lab: kpi.is_tested_in_external_lab || 'n',
                                                updated_by: userId,
                                                updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
                                                created_by: userId,
                                                created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
                                            };
                                            kpiDetailsList.push(kpiDetails);
                                        }
                                    }
                                    // Update kpi details
                                    await productFormulationService.updateBulkFormulationKpi(userId, formulationId, productId, kpiDetailsList, function (error: boolean, code: string, data: any) {
                                        if (error) {
                                            return apiResponse.ErrorResponse(response, code);
                                        }
                                    });
                                }
                                return apiResponse.successResponseWithData(response, 'PRODUCT0068', data);
                            }
                        }
                    }
                } catch (err) {
                    createLog(err, 'updateProductFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
 * @swagger
 * /products/{productId}/delete-product-formulation/{formulationId}:
 *   delete:
 *     tags:
 *       - ProductsController
 *     summary: Delete formulation group
 *     parameters:
 *       - in: path
 *         name: productId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Product Id
 *       - in: path
 *         name: formulationId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Formulation Id
 *       - name: token
 *         in: header
 *         type: string
 *         required: false
 *         description: token
 *     responses:
 *       200:
 *         description: Formulation deleted successfully.
 */



    public deleteProductFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        productFormulationService.deleteProductFormulations(formulationId, productId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteProductFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }



    /**
* @swagger
* /products/{productId}/get-product-formulation:
*   get:
*     tags:
*       - ProductsController
*     summary: Get product formulations
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: Product Id
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*       - name: formulation_name
*         in: query
*         type: string
*         required: false
*       - name: workflow_status
*         in: query
*         type: string
*         required: false
*       - name: formulation_result 
*         in: query
*         type: number
*         required: false
*       - name: kpi_name 
*         in: query
*         type: number
*         required: false
*       - name: kpi_result 
*         in: query
*         type: number
*         required: false
*       - name: tags 
*         in: query
*         type: string
*         required: false
*       - name: start_date
*         in: query
*         type: Date
*         required: false
*       - name: end_date
*         in: query
*         type: Date
*         required: false
*       - name: sortKey 
*         in: query
*         type: string
*         required: false
*       - name: sortOrder 
*         in: query
*         type: string
*         required: false
*     responses:
*       200:
*         description: Formulation fetched successfully.
*/
    public getFormulationForProduct(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        const formulationResult = request.query.formulation_result != null ? request.query.formulation_result : null;
                        const tags = request.query.tags ? request.query.tags : null;
                        const formulationName = request.query.formulation_name ? request.query.formulation_name : null;
                        const workflowStatus = request.query.workflow_status ? request.query.workflow_status : null;
                        const startDate = request.query.start_date ? request.query.start_date : null;
                        const endDate = request.query.end_date ? request.query.end_date : null;
                        const kpiNames = request.query.kpi_name ? request.query.kpi_name : null;
                        const kpiResults = request.query.kpi_result ? request.query.kpi_result : null;
                        const sortKey = request.query.sortKey ? request.query.sortKey : null;
                        const sortOrder = request.query.sortOrder ? request.query.sortOrder : null;
                        productFormulationService.getFormulationForProduct(productId, { formulationResult, tags, formulationName, workflowStatus, startDate, endDate, kpiNames, kpiResults, sortKey, sortOrder }, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getFormulationForProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /** 
 * @swagger
 * /products/{productId}/product-formulation-log-add/{formulationId}:
 *   post:
 *     tags:
 *       - ProductsController
 *     summary: Add product formulation group log.
 *     parameters:
 *       - in: path
 *         name: productId
 *         schema:
 *           type: integer
 *         required: true
 *         description: product ID
 *       - in: path
 *         name: formulationId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Product formulation ID
 *       - in: formData
 *         name: comment
 *         type: string
 *         required: true
 *         description: comment
 *       - in: formData
 *         name: file1
 *         type: file
 *         required: false
 *         description: file1
 *       - in: formData
 *         name: file2
 *         type: file
 *         required: false
 *         description: file2
 *       - in: formData
 *         name: tags
 *         type: array
 *         items:
 *           type: string
 *         example: ["str1", "str2"]
 *         required: false
 *         description: tags
 *       - name: token
 *         in: header
 *         type: string
 *         required: false
 *         description: token
 *     responses:
 *       200:
 *         description: Product formulation Log Added Successfully.
 */

    public addLogForProductFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId: number = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(userId, roleId, parseInt(request.params.productId)).then((product) => {

                            let formulationDataForLogs = {
                                productId: product.id,
                                formulationId: parseInt(request.params.formulationId),
                                comment: request.body.comment,
                                status: 1
                            }

                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (request.files && +request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                productFormulationService.AddProductFormulationLog(formulationDataForLogs, userId, function (error: boolean, formulationLogData: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {

                                        if (request.files && +request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductFormulationLogDocs', 'productFormulationLog/files', subFolderName, request, response, ['files'], formulationLogData.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_formulation_log_id": formulationLogData.id,
                                                            "file": name,
                                                            "status": 1
                                                        });
                                                    });
                                                    productFormulationService.saveDataForFormulationFilesAndTags(formulationLogData.id, files, tags, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: formulationLogData.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            productFormulationService.saveDataForFormulationFilesAndTags(formulationLogData.id, [], tags, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: formulationLogData.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {

                            createLog(err, 'addLogForProductFormulation', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'addLogForProductFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /products/{productId}/{formulationId}/product-formulation-log-details:
*   get:
*     tags:
*       - ProductsController
*     summary: Get product formulation log by product id and product formulation id
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*       - in: path
*         name: formulationId
*         schema:
*           type: integer
*         required: true
*         description: Product formulation id
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Product formulation log details fetched Successfully.
* 
*/

    public getProductFormulationLogDetail(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            productFormulationService.getProductFormulationLogDetails(product.id, parseInt(request.params.formulationId), function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            createLog(err, 'getProductFormulationLogDetail', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getProductFormulationLogDetail', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /products/{productId}/{formulationId}/product-formulation-log-edit/{formulationLogId}:
*   put:
*     tags:
*       - ProductsController
*     summary: update product formulation log
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: product ID
*       - in: path
*         name: formulationId
*         schema:
*           type: integer
*         required: true
*         description: product formulation id
*       - in: path
*         name: formulationLogId
*         schema:
*           type: integer
*         required: true
*         description: product formulation log id
*       - in: formData
*         name: comment
*         type: string
*         required: true
*         description: comment
*       - in: formData
*         name: file1
*         type: file
*         required: false
*         multiple: true
*         description: file1
*       - in: formData
*         name: file2
*         type: file
*         required: false
*         description: file2
*       - in: formData
*         name: tags
*         type: array
*         items:
*           type: string
*         example: ["str1", "str2"]
*         required: false
*         description: tags
*       - in: formData
*         name: fileIds
*         type: array
*         items:
*           type: integer
*         example: [0, 1]
*         required: false
*         description: fileIds
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Product formulation Log Updated Successfully.
*/

    public updateSingleProductFormulationLog(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id: number = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            let formulationDataForLogs = {
                                productId: product.id,
                                formulationId: parseInt(request.params.formulationId),
                                id: parseInt(request.params.formulationLogId),
                                comment: request.body.comment ? request.body.comment : null,
                            }

                            let tags: string[] = request.body && request.body.tags ? request.body.tags.split(",") : [];
                            let fileIds: number[] = request.body && request.body.fileIds ? request.body.fileIds.split(",") : [];
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_IMAGES_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            } else {
                                productFormulationService.updateProductFormulationLogs(formulationDataForLogs, user_id, function (error: boolean, formulationLogDataObj: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        if (+request.files.length > 0) {
                                            let subFolderName = randomstring.generate({
                                                length: 6,
                                                charset: 'alphabetic'
                                            });
                                            s3.uploadFileToLocalAndSaveToS3('uploadProductFormulationLogDocs', 'productFormulationLog/files', subFolderName, request, response, ['files'], formulationDataForLogs.id, async function (err: any, docName: any) {
                                                if (err) {
                                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                                } else {
                                                    let files = [];
                                                    docName.forEach(function (name, index) {
                                                        files.push({
                                                            "user_product_formulation_log_id": formulationDataForLogs.id,
                                                            file: `${name}`,
                                                            status: 1
                                                        });
                                                    });
                                                    productFormulationService.updateDataForFormulationFilesAndTags(formulationDataForLogs.id, files, tags, fileIds, function (error: boolean, data: any, code: string) {
                                                        if (error) {
                                                            return apiResponse.ErrorResponse(response, code);
                                                        } else {
                                                            return apiResponse.successResponseWithData(response, code, { id: formulationDataForLogs.id });
                                                        }
                                                    });
                                                }
                                            });
                                        } else {
                                            productFormulationService.updateDataForFormulationFilesAndTags(formulationDataForLogs.id, [], tags, fileIds, function (error: boolean, data: any, code: string) {
                                                if (error) {
                                                    return apiResponse.ErrorResponse(response, code);
                                                } else {
                                                    return apiResponse.successResponseWithData(response, code, { id: formulationDataForLogs.id });
                                                }
                                            });
                                        }
                                    }
                                })
                            }
                        }).catch((err) => {
                            createLog(err, 'updateSingleProductFormulationLog', null, "productsController");
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'updateSingleProductFormulationLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
* @swagger
* /products/{productId}/product-formulation-log-tags:
*   get:
*     tags:
*       - ProductsController
*     summary: Get Unique product formulation Log Tags
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: product Id
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Get product formulation log tags list Successfully.
*/

    public getUniqueFormulationLogTags(): any {
        return [
            authenticateJWT,
            this.productsValidation.productIdValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((product) => {
                            productFormulationService.getUniqueFormulationLogTags(function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }

                } catch (err) {
                    createLog(err, 'getUniqueFormulationLogTags', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/add-feedback:
    *   post:
    *     tags:
    *       - ProductsController
    *     description:
    *       Add Feedback
    *     parameters:
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - productId
    *             - ingredientName
    *             - email
    *             - feedback
    *             - feedback_key
    *           properties:
    *             productId:
    *               type: string
    *             ingredientName:
    *               type: string
    *             email:
    *               type: string
    *             feedback:
    *               type: string
    *             feedback_key:
    *               type: string
    *         required: true
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Feedback added Successfully.
    */

    public AddFeedbackForProductIngredient(): any {
        return [
            authenticateJWT,
            this.productsValidation.feedbackValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const email = request.body.email || null;
                        const productId = request.body.productId || null;
                        const ingredientName = request.body.ingredientName || null;
                        const feedback = request.body.feedback || null;
                        const feedback_key = request.body.feedback_key || null;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(productId)).then((product) => {
                            productModel.addFeedbackForProductIngredient(email, product, ingredientName, feedback, feedback_key, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'addFeedbackForProductIngredientLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/search-replacements-with-tags:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Search Product Replacements With Tags
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - name: body
    *         in: body
    *         required: true
    *         description: body
    *         schema:
    *           type: object 
    *           required:
    *             - additivesId
    *           properties:
    *             additivesId:
    *               type: array
    *               items:
    *                 type: integer
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Product Replacements Searched Successfully.
    */

    public productSearchReplacementsWithTags(): any {
        return [
            authenticateJWT,
            this.productsValidation.productSearchReplacements(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let additivesId = request.body && request.body.additivesId ? request.body.additivesId : [];
                        const keyword: string = '';
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            replacementGroupsService.SearchProductReplacementsWithTags(user_id, parseInt(productDetails.id), additivesId, keyword, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        })
                    }

                } catch (err) {
                    createLog(err, 'productSearchReplacements', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
  * @swagger
  * /products/{productId}/create-duplicate-replacement-groups:
  *   post:
  *     tags:
  *       - ProductsController
  *     summary: Create duplicate replacement group
  *     parameters:
  *       - in: path
  *         name: productId
  *         required: true
  *         description: product Id
  *       - name: body
  *         in: body
  *         required: true
  *         description: body
  *         schema:
  *           type: object 
  *           required:
  *             - groupIds
  *           properties:
  *             groupIds:
  *               type: array
  *               items:
  *                 type: integer
  *       - name: token  
  *         in: header
  *         type: string
  *         required: false
  *         description: token
  *     responses:
  *       200:
  *         description: Replacement group created successfully..
  */


    public createDuplicateReplacementGroup(): any {
        return [
            authenticateJWT,
            //this.productsValidation.productReplacementGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        const groupIds = request.body?.groupIds || [];
                        const userId = +request.headers.userId;
                        replacementGroupsService.createDuplicateReplacementGroup(productId, groupIds, userId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createDuplicateReplacementGroup', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
       * @swagger
       * /products/{productId}/create-duplicate-product-formulation:
       *   post:
       *     tags:
       *       - ProductsController
       *     summary: Create new formulation group
       *     parameters:
       *       - in: path
       *         name: productId
       *         schema:
       *           type: integer
       *         required: true
       *         description: product Id
       *       - name: body
    *         in: body
    *         required: true
    *         description: body
    *         schema:
    *           type: object 
    *           required:
    *             - formulationIds
    *           properties:
    *             formulationIds:
    *               type: array
    *               items:
    *                 type: integer
       *       - name: token
       *         in: header
       *         type: string
       *         required: false
       *         description: token
       *     responses:
       *       200:
       *         description: Duplicate formulation group created successfully..
       */



    public createDuplicateFormulation(): any {
        return [
            authenticateJWT,
            //this.productsValidation.addUpdateformulationGroupValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        const formulationIds = request.body?.formulationIds || [];
                        let userId: number = +request.headers.userId;
                        productFormulationService.createDuplicateFormulation(productId, formulationIds, userId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
     * @swagger
     * /products/add-sensory-evaluation:
     *   post:
     *     tags:
     *       - ProductsController
     *     description: create user product sensory evaluation KPI
     *     parameters:
     *       - name: body
     *         description: request body containing an array of sensory evaluations
     *         in: body
     *         required: true
     *         schema:
     *           type: object
     *           required:
     *             - sensoryEvaluations
     *           properties:
     *             sensoryEvaluations:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   user_product_id:
     *                     type: number
     *                   sensory_evaluation_kpi_id:
     *                     type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token description
     *     responses:
     *       200:
     *         description: Sensory Evaluation added successfully.
     */


    public createUserProductSensoryEvaluationKpi(): any {
        return [
            authenticateJWT,
            this.productsValidation.addSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const { sensoryEvaluations } = request.body
                        const created_by = +request.headers.userId
                        const data = sensoryEvaluations.map((val) => {
                            return {
                                ...val, sensory_evaluation_kpi_id: val.sensory_evaluation_kpi_id,
                                created_by,
                                created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                            }
                        })


                        productKPIModel.createSensoryEvaluation(data,
                            function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                    }

                } catch (err) {
                    createLog(err, 'productSensory', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }




    /**
    * @swagger
    * /products/add-product-sensory-trials:
    *   post:
    *     tags:
    *       - ProductsController
    *     description: Create product sensory trials
    *     parameters:
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - formulationTrials
    *           properties:
    *             formulationTrials:
    *               type: array
    *               items:
    *                 type: object
    *                 properties:
    *                   sensory_evaluation_kpi_value:
    *                     type: string
    *                   user_product_sensory_evaluation_kpi_id:
    *                     type: number
    *                   sensory_evaluation_kpi_user_id:
    *                     type: number
    *                   sensory_evaluation_kpi_user_name:
    *                     type: string
    *                   user_product_formulation_id:
    *                     type: number
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Create Formulation Trial Successfully.
    */


    public createUserProductSensoryTrials(): any {
        return [
            authenticateJWT,
            this.productsValidation.addFormulationTrials(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const { formulationTrials } = request.body
                        const created_by = +request.headers.userId
                        const data = formulationTrials.map((val) => {
                            return {
                                ...val,
                                created_by,
                                created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                            }
                        })


                        productKPIModel.createFormulationTrials(data,
                            function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                    }

                } catch (err) {
                    createLog(err, 'productFormulationTrials', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }



    /**
     * @swagger
     * /products/edit-product-sensory-trial:
     *   put:
     *     tags:
     *       - ProductsController
     *     description: update product sensory trials
     *     produces:
     *       - application/json
     *     parameters:
     *       - in: body
     *         name: body
     *         schema:
     *           type: object
     *           required:
     *             - formulationTrials
     *           properties:
     *             formulationTrials:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   id:
     *                     type: number
     *                   sensory_evaluation_kpi_value:
     *                     type: string
     *                   user_product_sensory_evaluation_kpi_id:
     *                     type: number
     *                   sensory_evaluation_kpi_user_id:
     *                     type: number
     *                   sensory_evaluation_kpi_user_name:
     *                     type: string
     *                   user_product_formulation_id:
     *                     type: number
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description:  Formulation Trial updated Successfully
     */
    public editUserProductFormulationTrial(): any {
        return [
            authenticateJWT,
            this.productsValidation.editFormulationTrial(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const { formulationTrials } = request.body;

                        productKPIModel.editFormulationTrials(formulationTrials, +request.headers.userId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'editProductSensoryEvalution', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
   * @swagger
   * /products/get-sensory-evaluation/{productId}:
   *   get:
   *     tags:
   *       - ProductsController
   *     summary: Get sensory Evaluation By Id
   *     parameters:
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *       - name: productId
   *         in: path
   *         required: true
   *         schema:
   *           type: integer
   *         description: the productId for which kpis to fetch
   *     responses:
   *       200:
   *         description: Get Sensory api list Successfully.
   * 
   */
    public getUserProductSensoryEvaluationKpi(): any {
        return [
            authenticateJWT,
            // this.productsValidation.addSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const productId: number | null = request.params.productId ? +request.params.productId : null

                        productKPIModel.getSensoryEvaluation(productId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getSensoryEvavalution', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    public editSensoryEvaluationKpi(): any {
        return [
            authenticateJWT,
            // this.productsValidation.addSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        // const foodCatagoryId: number | null = request.params.foodCatagoryId ? +request.params.foodCatagoryId : null
                        const payload = request.body;

                        productKPIModel.editDefaultSensoryEvaluation(payload, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getSensoryEvavalution', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
    * @swagger
    * /products/get-sensory-evaluation-kpi:
    *   get:
    *     tags:
    *       - ProductsController
    *     parameters:
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Get Sensory api list Successfully.
    * 
    */
    public getSensoryEvaluationKpi(): any {
        return [
            authenticateJWT,
            // this.productsValidation.addSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        // const productId: number | null = request.params.productId ? +request.params.productId : null

                        productKPIModel.getSensoryEvaluationKpi(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getSensoryEvavalution', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
  * @swagger
  * /products/get-product-sensory-trial/{formulation_id}:
  *   get:
  *     tags:
  *       - ProductsController
  *     summary: Get Formulation Trials
  *     parameters:
  *       - name: token
  *         in: header
  *         type: string
  *         required: false
  *         description: Token
  *       - name: formulation_id
  *         in: path
  *         required: true
  *         schema:
  *           type: integer
  *         description: The formulation_id for which KPIs to fetch
  *     responses:
  *       200:
  *         description: Get Formulation Trials.
  * 
  */

    public getUserProductFormulationTrial(): any {
        return [
            authenticateJWT,
            // this.productsValidation.addSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {

                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const formulationId: number | null = request.params.formulation_id ? +request.params.formulation_id : null

                        productKPIModel.getFormulationTrials(formulationId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getSensoryTrial', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }




    /**
 * @swagger
 * /products/edit-sensory-evaluation:
 *   put:
 *     tags:
 *       - ProductsController
 *     description: editUserProductSensoryEvaluationKpi
 *     parameters:
 *       - name: body
 *         description: request body containing an array of sensory evaluations
 *         in: body
 *         required: true
 *         schema:
 *           type: object
 *           required:
 *             - sensroyEvaluationData
 *           properties:
 *             sensroyEvaluationData:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: number
 *                   user_product_id:
 *                     type: number
 *                   sensory_evaluation_kpi_id:
 *                     type: number
 *       - name: token
 *         in: header
 *         type: string
 *         required: false
 *         description: token description
 *     responses:
 *       200:
 *         description: Sensory Evaluation edit successfully.
 */

    public editUserProductSensoryEvaluationKpi(): any {
        return [
            authenticateJWT,
            this.productsValidation.editSensoryEvaluation(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        const { sensroyEvaluationData } = request.body;

                        productKPIModel.editSensoryEvaluation(sensroyEvaluationData, +request.headers.userId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    };
                } catch (error) {
                    createLog(error, 'editProductSensoryEvalution', null, "productsController");
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }



    /**
   * @swagger
   * /products/delete-sensory-evaluation:
   *   delete:
   *     tags:
   *       - ProductsController
   *     summary: Delete Sensory Evaluation 
   *     parameters:
   *       - name: body
   *         description: object
   *         in: body
   *         required: true
   *         schema:
   *           type: object
   *           required:
   *             - sensoryIds
   *           properties:
   *             sensoryIds:
   *               type: array
   *               items:
   *                  type: number
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description:  Sensory Evaluation Delete Successfully.
   *
   */


    public deleteSensoryEvaluation(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const ids = request.body.sensoryIds;
                        productKPIModel.deleteUserSensoryEvaluation(ids, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }
                } catch (err: any) {
                    createLog(err, 'deleteTeamMember', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }




    /**
         * @swagger
         * /products/delete-formulation-trials:
         *   delete:
         *     tags:
         *       - ProductsController
         *     summary: Delete  formulation trials
         *     parameters:
         *       - name: body
         *         description: object
         *         in: body
         *         required: true
         *         schema:
         *           type: object
         *           required:
         *             - formulationTrialIds
         *           properties:
         *             formulationTrialIds:
         *               type: array
         *               items:
         *                  type: number
         *       - name: token
         *         in: header
         *         type: string
         *         required: false
         *         description: token
         *     responses:
         *       200:
         *         description:  Delete Formulation Trails Successfully.
         *
         */

    public deleteFormulationTrial(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const ids = request.body.formulationTrialIds;
                        productKPIModel.deleteFormulationTrial(ids, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponse(response, code);
                            }
                        })
                    }
                } catch (err: any) {
                    createLog(err, 'deleteFormulationTrial', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/search-plant-preparation-replacement:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get a plants preparation replacement
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - name: keyword
    *         in: query
    *         type: string
    *         required: false
    *       - name: limit
    *         in: query
    *         type: string
    *         required: false
    *       - name: page
    *         in: query
    *         type: string
    *         required: false
    *         description: search shared product by keyword name
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Plant preparation replacements list display Successfully.
    * 
    */

    public searchPlantsPreparationReplacement(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const keyword: string = request.query.keyword ? (request.query.keyword.toString() || '').trim() : null;
                        let additivesId = [];
                        replacementGroupsService.SearchProductReplacementsWithTags(user_id, parseInt(request.params.productId), additivesId, keyword, function (error: boolean, data: any, code: string) {

                            if (!error) {
                                return apiResponse.successResponseWithData(response, code, data);
                            }

                            return apiResponse.unauthorizedResponse(response, code);
                        })

                    }

                } catch (err) {
                    createLog(err, 'searchPlantsPreparationReplacement', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/product-formulation-workflow-status-add/{formulationId}:
    *   put:
    *     tags:
    *       - ProductsController
    *     summary: Workflow Status For Product Formulation saved Successfully.
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Product Id
    *       - in: path
    *         name: formulationId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Formulation Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - workflowStatus
    *             - comment
    *           properties:
    *             workflowStatus:
    *               type: string
    *             comment:
    *               type: string
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Workflow Status For Product Formulation saved Successfully.
    */

    public addWorkflowStatusForProductFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationWorkflowStatusValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        const userId = +request.headers.userId;
                        let workFlowData = request.body;
                        productTeamMemberService.getUserRoleInProduct(productId, userId, function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                productFormulationService.addWorkflowStatusForProductFormulation(productId, formulationId, userId, workFlowData, function (error: boolean, data: any, code: string) {
                                    if (error) {
                                        return apiResponse.ErrorResponse(response, code);
                                    } else {
                                        return apiResponse.successResponseWithData(response, code, data);
                                    }
                                });
                            }
                        });
                    }

                } catch (err) {
                    createLog(err, 'addedWorkflowStatus', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{formulationId}/product-formulation-workflow-status-log/{workflowLogId}:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Workflow Status For Product Formulation fetched Successfully.
    *     parameters:
    *       - in: path
    *         name: formulationId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Formulation Id
    *       - in: path
    *         name: workflowLogId
    *         schema:
    *           type: integer
    *         required: true
    *         description: workflowLog Id
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Workflow Log For Product Formulation fetched Successfully.
    */

    public getWorkflowStatusLogForProductFormulation(): any {
        return [
            authenticateJWT,
            //this.productsValidation.formulationWorkflowStatusValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const workflowLogId = +request.params.workflowLogId;
                        productFormulationService.fetchWorkflowStatusLogForProductFormulation(formulationId, workflowLogId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        });

                    }

                } catch (err) {
                    createLog(err, 'fetchWorkflowLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{productId}/delete-product-formulation/{formulationId}/kpi/{formulationKpiId}:
    *   delete:
    *     tags:
    *       - ProductsController
    *     summary: Delete formulation Kpi By Id
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Product Id
    *       - in: path
    *         name: formulationId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Formulation Id
    *       - in: path
    *         name: formulationKpiId
    *         schema:
    *           type: integer
    *         required: true
    *         description: Formulation Kpi Id
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Formulation KPI deleted successfully.
    */
    public deleteProductFormulationKpiById(): any {
        return [
            authenticateJWT,
            this.productsValidation.formulationGroupKpiValidation(),
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationKpiId = +request.params.formulationKpiId;
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        productFormulationService.deleteProductFormulationKpiById(formulationKpiId, formulationId, productId, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteProductFormulationKpi', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
   * @swagger
   * /products/{productId}/create-base-product-formulation:
   *   post:
   *     tags:
   *       - ProductsController
   *     summary: Create new Base formulation group
   *     parameters:
   *       - in: path
   *         name: productId
   *         schema:
   *           type: integer
   *         required: true
   *         description: product Id
   *       - in: body
   *         name: body
   *         schema:
   *           type: object
   *           required:
   *             - formulationName
   *             - formulationData
   *           properties:
   *             formulationName:
   *               type: string
   *             formulationData:
   *                type: object
   *                properties:
   *                  additivePlantReplacementIds:
   *                    type: object
   *                  groupIds:
   *                    type: object
   *                  userProductadditiveIds:
   *                    type: object
   *                example:
   *                  groupIds: {}
   *                  additivePlantReplacementIds: {}
   *                  userProductadditiveIds: {}
   *             formulationId:
   *                type: number
   *       - name: token
   *         in: header
   *         type: string
   *         required: false
   *         description: token
   *     responses:
   *       200:
   *         description: Base formulation group created successfully
   * 
   */

    public createBaseProductFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.addBaseFormulationUpdate(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const productId = +request.params.productId;
                        let userId: number = +request.headers.userId || 0
                        let data = request.body
                        productFormulationService.createBaseProductFormulation(productId, userId, data, function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
    * @swagger
    * /products/{productId}/search-plant-preparation:
    *   get:
    *     tags:
    *       - ProductsController
    *     summary: Get a plants preparation
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product ID
    *       - name: keyword
    *         in: query
    *         type: string
    *         required: false
    *         description: search plant preparation by keyword name
    *       - name: page
    *         in: query
    *         type: integer
    *         required: false
    *         description: Get plant preparation list by page
    *       - name: limit
    *         in: query
    *         type: integer
    *         required: false
    *         description: Get plant preparation list by limit
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Plant preparations list display successfully.
    * 
    */

    public searchPlantPreparationByKeyword(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const keyword: string = request.query.keyword ? (request.query.keyword.toString() || '').trim() : null;
                        const page: number = request.query.page ? +request.query.page : null;
                        const limit: number = request.query.limit ? +request.query.limit : null;
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then(() => {
                            productService.searchPlantPreparationByKeyword(keyword, page, limit, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");
                        });
                    }
                } catch (err) {
                    createLog(err, 'searchPlantPreparationByKeyword', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
    /**
       * @swagger
       * /products/{productId}/compare-formulation:
       *   post:
       *     tags:
       *       - ProductsController
       *     summary: Compare formulation
       *     parameters:
       *       - in: path
       *         name: productId
       *         schema:
       *           type: integer
       *         required: true
       *         description: product Id
       *       - in: body
       *         name: body
       *         schema:
       *           type: object
       *           required:
       *             - formulationIds
       *             - parameters
       *           properties:
       *             formulationIds:
       *               type: array
       *               items: 
       *                  type: number
       *             parameters:
       *               type: array
       *               items: 
       *                  type: string
       *       - name: token
       *         in: header
       *         type: string
       *         required: false
       *         description: token
       *     responses:
       *       200:
       *         description: Compared formulation fetched successfully
       */
    
    public singleProductFormulations(): any {
        return [
            authenticateJWT,
            this.productsValidation.compareProductFormulationValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const productId = request.params.productId || null;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const formulationIds: number[] = request.body.formulationIds || [];
                        const parameters: string[] = request.body.parameters || [];
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(productId)).then((product) => {
                            productFormulationService.singleProductFormulations(product.id, formulationIds, parameters, function (error: boolean, code: string, data: any) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });
                    }
                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }
    /**
* @swagger
* /products/{productId}/single-formulations:
*   post:
*     tags:
*       - ProductsController
*     summary: Get single product formulations
*     parameters:
*       - in: path
*         name: productId
*         schema:
*           type: integer
*         required: true
*         description: product Id
*       - in: body
*         name: body
*         schema:
*           type: object
*           required:
*             - formulationIds
*             - parameters
*           properties:
*             formulationIds:
*               type: array
*               items: 
*                 type: number
*             parameters:
*               type: array
*               items: 
*                 type: string
*       - name: token
*         in: header
*         type: string
*         required: false
*         description: token
*     responses:
*       200:
*         description: Get single product formulations successfully
*/

    public compareProductFormulations(): any {
        return [
            authenticateJWT,
            this.productsValidation.compareProductFormulationValidation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const productId = request.params.productId || null;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const formulationIds: number[] = request.body.formulationIds || [];
                        const parameters: string[] = request.body.parameters || [];
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(productId)).then((product) => {
                            productFormulationService.compareProductFormulations(product.id, formulationIds, parameters, function (error: boolean, code: string, data: any) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });
                    }
                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }
    /**
    * @swagger
    * /products/{productId}/save-compared-formulation:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Compare formulation
    *     parameters:
    *       - in: path
    *         name: productId
    *         schema:
    *           type: integer
    *         required: true
    *         description: product Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - comparisonName
    *             - formulationIds
    *             - parameters
    *           properties:
    *             comparisonName:
    *               type: string
    *             formulationIds:
    *               type: array
    *               items: 
    *                  type: number
    *             comparedFormulations:
    *               type: array
    *               items: 
    *                  type: string
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Save Compared formulation  successfully
    */

    public saveComparedFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.saveComparedFormualtions(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const productId = request.params.productId || null;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const comparisonName: string = request.body.comparisonName || "";
                        const formulationIds: number[] = request.body.formulationIds || [];
                        const comparedFormulations: string[] = request.body.comparedFormulations || []
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(productId)).then((product) => {
                            productFormulationService.saveComparedFormulation(product.id, user_id, comparisonName, formulationIds, comparedFormulations, function (error: boolean, code: string, data: any) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });
                    }
                } catch (err) {
                    createLog(err, 'createFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
       * @swagger
       * /products/{productId}/product-formulation-activity-log/{formulationId}:
       *   get:
       *     tags:
       *       - ProductsController
       *     summary: activity log For Product Formulation fetched Successfully.
       *     parameters:
       *       - in: path
       *         name: formulationId
       *         schema:
       *           type: integer
       *         required: true
       *         description: Formulation Id
       *       - in: path
       *         name: productId
       *         schema:
       *           type: integer
       *         required: true
       *         description: product Id
       *       - name: token
       *         in: header
       *         type: string
       *         required: false
       *         description: token
       *     responses:
       *       200:
       *         description: activity Log For Product Formulation fetched Successfully.
       */

    public activityLogForProductFormulation(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const productId = +request.params.productId;
                        productFormulationService.fetchActivityLogForProductFormulation(formulationId, productId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        });

                    }

                } catch (err) {
                    createLog(err, 'fetchWorkflowLog', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
       * @swagger
       * /products/{productId}/compared-formulation-list:
       *   get:
       *     tags:
       *       - ProductsController
       *     summary: Get Compared Formulation List
       *     parameters:
       *       - in: path
       *         name: productId
       *         schema:
       *         type: integer
       *         required: true
       *         description:  product Id
       *       - name: token
       *         in: header
       *         type: string
       *         required: false
       *         description: Token
       *     responses:
       *       200:
       *         description: Compared Formulations Fetched Successfully.
       */

    public getComparedFormulationsList(): any {
        return [
            authenticateJWT,
            this.productsValidation.getComparedFormulationList(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const productId = +request.params.productId;
                        productService.checkIfProductExistsToUser(user_id, roleId, productId).then((product) => {
                            productFormulationService.getComparedFormulationsList(product.id, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });
                    }

                } catch (err) {
                    createLog(err, 'getComparedFormulationsList', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
            * @swagger
            * /products/{productId}/compared-formulation-delete:
            *   delete:
            *     tags:
            *       - ProductsController
            *     summary: Delete Compared Formulations
            *     parameters:
            *       - in: path
            *         name: productId
            *         schema:
            *         type: integer
            *         required: true
            *         description:  product Id
            *       - name: body
            *         description: object
            *         in: body
            *         required: true
            *         schema:
            *           type: object
            *           required:
            *             - comparedFormulationIds
            *           properties:
            *             comparedFormulationIds:
            *               type: array
            *               items:
            *                  type: number
            *       - name: token
            *         in: header
            *         type: string
            *         required: false
            *         description: token
            *     responses:
            *       200:
            *         description:  Delete Compared Formulation Successfully.
            *
            */

    public deleteComparedFormulation(): any {
        return [
            authenticateJWT,
            this.productsValidation.deleteComparedFormulation(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const ids = request.body.comparedFormulationIds;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        const productId = +request.params.productId;
                        productService.checkIfProductExistsToUser(user_id, roleId, productId).then((product) => {
                            productFormulationService.deleteComparedFormulation(product.id, ids, function (error: boolean, data: any, code: string) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {
                                    return apiResponse.successResponse(response, code);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });
                    }
                } catch (err: any) {
                    createLog(err, 'deleteComparedFormulation', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
         * @swagger
         * /products/add-document/{productId}:
         *   post:
         *     tags:
         *       - ProductsController
         *     description:
         *       Add products Api
         *     consumes:
         *       - multipart/form-data
         *     parameters:
         *       - in: path
         *         name: productId
         *         schema:
         *           type: integer
         *         required: true
         *       - in: formData
         *         name: document1
         *         type: file
         *         required: true
         *       - name: token
         *         in: header
         *         type: string
         *         required: false
         *         description: token
         *     responses:
         *       200:
         *         description: product documents uploaded Successfully
         * 
         */

    public addDocumentProduct(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        let productId = parseInt(request.params.productId)
                        let subFolderName = randomstring.generate({
                            length: 6,
                            charset: 'alphabetic'
                        });

                        let files = [];
                        const docURLS = request.body.productDocURL? JSON.parse(request.body.productDocURL) : []

                        if(docURLS.length){
                            docURLS.forEach(function (name, index) {
                                console.log(name);
                                
                                const fileNameDetails = name.name?.split("/");
                                const fileName = fileNameDetails[fileNameDetails?.length-1];
                                files.push({
                                    "user_product_id": productId,
                                    "file_name": name.file_name || "",
                                    "file_path": name.name,
                                    "status": 1,
                                    "created_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                    "created_by": user_id,
                                    "updated_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                    "updated_by": user_id,
                                });

                            });
                        }

                        if(request.files.length){
                            // Limit number of files
                            const maxFileLimit = parseInt(process.env.MAX_PRODUCT_DOCUMENTS_LIMIT);
                            if (+request.files.length > maxFileLimit) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT00135');
                            } else {
                                if (!request.files.length) {
                                    return apiResponse.ErrorResponse(response, 'PRODUCT0016');
                                }
                            }
                            const maxFileSizeLimit = parseInt(process.env.PRODUCT_DOCUMENT_MAX_SIZE_LIMIT);
                            let haveMaxLimitExceededFiles = false;
                            for (let i = 0; i < +request.files.length; i++) {
                                if (request.files[i].size > (+maxFileSizeLimit) * 1024000) {
                                    haveMaxLimitExceededFiles = true;
                                }
                            }
    
                            if (haveMaxLimitExceededFiles) {
                                return apiResponse.ErrorResponse(response, 'PRODUCT0017');
                            }
                            s3.uploadProductFileToLocalAndSaveToS3('uploadProductDocs', 'products/Documents', subFolderName, request, response, ['productDocs'], productId, async function (err: any, docName: any, originalname: any) {
                                if (err) {
                                    return apiResponse.ErrorResponse(response, "PRODUCT0010");
                                } else {
                                    docName.forEach(function (name, index) {
                                        const fileNameDetails = name?.split("/");
                                        const fileName = fileNameDetails[fileNameDetails?.length-1];
                                        files.push({
                                            "user_product_id": productId,
                                            "file_name": originalname[fileName] || "",
                                            "file_path": name,
                                            "status": 1,
                                            "created_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                            "created_by": user_id,
                                            "updated_at": moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                                            "updated_by": user_id,
                                        });
                                    });
                                    productService.saveFilesDataForProduct(files, function (error: boolean, data: any, code: string) {
                                        if (!error) {
                                            return apiResponse.successResponseWithData(response, code, files);
                                        } else {
                                            return apiResponse.ErrorResponse(response, code);
                                        }
                                    });
                                }
                            });
                        }
                        else {
                            productService.saveFilesDataForProduct(files, function (error: boolean, data: any, code: string) {
                                if (!error) {
                                    return apiResponse.successResponseWithData(response, code, files);
                                } else {
                                    return apiResponse.ErrorResponse(response, code);
                                }
                            });
                        }
                        
                    }
                } catch (err) {
                    createLog(err, 'addDocumentProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
         * @swagger
         * /products/product-documents:
         *   delete:
         *     tags:
         *       - ProductsController
         *     summary: Delete product documents by document ID
         *     parameters:
         *       - name: body
         *         description: object
         *         in: body
         *         required: true
         *         schema:
         *           type: object
         *           required:
         *             - product_id
         *             - document_ids
         *           properties:
         *             product_id:
         *               type: number
         *             document_ids:
         *               type: array
         *               items:
         *                  type: number
         *                  required: true
         *       - name: token
         *         in: header
         *         type: string
         *         required: false
         *         description: token
         *     responses:
         *       200:
         *         description: Product document Deleted Successfully.
         *
         */

    public deleteDocumentProduct(): any {
        return [
            this.productsValidation.deleteProductDocuments(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const userId = +request.headers.userId
                        const productId = request.body.product_id;
                        const documentIds = request.body.document_ids;
                        productService.deleteDocumentProduct(userId, productId, documentIds, function (error: boolean, data: any, code: string) {
                            if (!error) {
                                return apiResponse.successResponse(response, code);
                            }
                            return apiResponse.ErrorResponse(response, code);
                        })
                    }

                } catch (err) {
                    createLog(err, 'deleteDocumentProduct', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
    * @swagger
    * /products/{formulationId}/save-formulation-test:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Save formulation Test
    *     parameters:
    *       - in: path
    *         name: formulationId
    *         schema:
    *           type: integer
    *         required: true
    *         description: formulation Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *             - Name
    *             - Type
    *             - formulationIds
    *           properties:
    *            Name:
    *               type: string
    *            Type:
    *               type: string
    *            formulationIds:
    *               type: array
    *               items: 
    *                  type: number
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Save formulation Test successfully
    */

    public saveFormulationTest(): any {
        return [
            //authenticateJWT,
            this.productsValidation.saveFormualtionTest(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (request.cookies.token || request.headers.token) {
                            const authHeader = request.cookies.token || request.headers.token;
                            jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
                                request.headers.userId = user.id;
                                request.headers.userRole = user.roleIds;
                            });
                        }
                        const user_id = +request.headers.userId;
                        const formulationId: number = parseInt(request.params.formulationId);
                        const Name: string = request.body.Name || "";
                        const Type: string = request.body.Type || "";
                        const formulationIds: number[] = request.body.formulationIds || [];
                        productFormulationService.saveFormulationTest(formulationId, user_id, Name, Type, formulationIds, function (error: boolean, data: any, code: string,) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    console.error(err)
                    createLog(err, 'saveFormulationTest', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }

    /**
      * @swagger
      * /products/{formulationId}/test/{testId}:
      *   get:
      *     tags:
      *       - ProductsController
      *     summary: Get Formulation Test
      *     parameters:
      *       - in: path
      *         name: formulationId
      *         schema:
      *         type: string
      *         required: true
      *         description:  formulation Id
      *       - in: path
      *         name: testId
      *         schema:
      *         type: string
      *         required: true
      *         description:  test Id
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Formulation test Fetched Successfully.
      */

    public getFormulationTest(): any {
        return [
            //authenticateJWT,
            this.productsValidation.getFormulationTest(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        const testId = +request.params.testId;
                        productFormulationService.getFormulationTestByTestId(formulationId, testId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getComparedFormulationsList', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
          * @swagger
          * /products/test-Result/{testId}:
          *   get:
          *     tags:
          *       - ProductsController
          *     summary: Get Formulation Test
          *     parameters:
          *       - in: path
          *         name: testId
          *         schema:
          *         type: string
          *         required: true
          *         description:  Test Id
          *       - name: token
          *         in: header
          *         type: string
          *         required: false
          *         description: Token
          *     responses:
          *       200:
          *         description: Formulation test Result Fetched Successfully.
          */

    public getFormulationTestResult(): any {
        return [
            //authenticateJWT,
            this.productsValidation.getFormulationTestResult(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const testId = +request.params.testId;
                        productFormulationService.getFormulationTestResult(testId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getComparedFormulationsList', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
          * @swagger
          * /products/{formulationId}/test-list:
          *   get:
          *     tags:
          *       - ProductsController
          *     summary: Get Formulation Test List
          *     parameters:
          *       - in: path
          *         name: formulationId
          *         schema:
          *         type: string
          *         required: true
          *         description:  formulation Id
          *       - name: token
          *         in: header
          *         type: string
          *         required: false
          *         description: Token
          *     responses:
          *       200:
          *         description: Formulation test list Fetched Successfully.
          */

    public getListOfFormulationTest(): any {
        return [
            //authenticateJWT,
            this.productsValidation.getFormulationTestList(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const formulationId = +request.params.formulationId;
                        productFormulationService.getFormulationTestList(formulationId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    createLog(err, 'getComparedFormulationsList', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


    /**
    * @swagger
    * /products/{formulationId}/{testId}/save-formulation-test-result:
    *   post:
    *     tags:
    *       - ProductsController
    *     summary: Save formulation Test Result
    *     parameters:
    *       - in: path
    *         name: formulationId
    *         schema:
    *           type: integer
    *         required: true
    *         description: formulation Id
    *       - in: path
    *         name: testId
    *         schema:
    *           type: integer
    *         required: true
    *         description: test Id
    *       - in: body
    *         name: body
    *         schema:
    *           type: object
    *           required:
    *            - user_name,
    *            - user_email,
    *            - observation,
    *            - comment,
    *            - selectedSample,
    *            - feedback_type
    *           properties:
    *            user_name:
    *               type: string
    *            user_email:
    *               type: string
    *            observation:
    *               type: string
    *            comment:
    *               type: string
    *            selectedSample:
    *               type: number
    *            feedback_type:
    *               type: string
    *       - name: token
    *         in: header
    *         type: string
    *         required: false
    *         description: token
    *     responses:
    *       200:
    *         description: Save formulation Test successfully
    */

    public saveFormulationTestResult(): any {
        return [
            //authenticateJWT,
            this.productsValidation.saveFormualtionTestResult(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (request.cookies.token || request.headers.token) {
                            const authHeader = request.cookies.token || request.headers.token;
                            jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
                                request.headers.userId = user.id;
                                request.headers.userRole = user.roleIds;
                            });
                        }
                        const userId = +request.headers.userId;
                        const formulationId: number = parseInt(request.params.formulationId);
                        const testId: number = parseInt(request.params.testId);
                        productFormulationService.saveFormulationTestResult(formulationId, testId, userId, request.body, function (error: boolean, data: any, code: string,) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'saveFormulationTestResult', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }]
    }


    /**
     * @swagger
     * /products/{productId}/variant:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all variants
     *     parameters:
     *       - name: productId 
     *         in: path
     *         schema:
     *           type: number
     *         required: false
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get variant list Successfully.
     * 
     */

    public variantList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            productKPIModel.getVariants(productDetails.id, function (error, data, code) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {

                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            console.error(err)
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });

                    }

                } catch (err) {
                    createLog(err, 'variantList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
     * @swagger
     * /products/{productId}/{variantId}/variant-kpis:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get all kpis for a variant
     *     parameters:
     *       - name: productId 
     *         in: path
     *         schema:
     *           type: integer
     *         required: false
     *       - name: variantId 
     *         in: path
     *         schema:
     *           type: integer
     *         required: false
     *       - name: token
     *         in: header
     *         type: string
     *         required: false
     *         description: token
     *     responses:
     *       200:
     *         description: Get variant's Kpi list Successfully.
     * 
     */

    public variantKpisList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        const user_id = +request.headers.userId;
                        const variantId = parseInt(request.params.variantId)
                        const roleId = (request.headers.userRole as string[]).map(val => +val);
                        productService.checkIfProductExistsToUser(user_id, roleId, parseInt(request.params.productId)).then((productDetails) => {
                            productKPIModel.getVariantKpis(productDetails.id, variantId, function (error, data, code) {
                                if (error) {
                                    return apiResponse.ErrorResponse(response, code);
                                } else {

                                    return apiResponse.successResponseWithData(response, code, data);
                                }
                            })
                        }).catch((err) => {
                            return apiResponse.ErrorResponse(response, "PRODUCT0007");

                        });

                    }

                } catch (err) {
                    createLog(err, 'variantList', null, "productsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /products/{formulationId}/test/{testId}/duo-trio-report:
      *   get:
      *     tags:
      *       - ProductsController
      *     summary: Get Formulation Test Report
      *     parameters:
      *       - in: path
      *         name: formulationId
      *         schema:
      *         type: string
      *         required: true
      *         description:  formulation Id
      *       - in: path
      *         name: testId
      *         schema:
      *         type: string
      *         required: true
      *         description:  test Id
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Formulation Duo Trio Test Report Fetched Successfully.
      */

    public getFormulationDuoTrioTestReport(): any {
        return [
            authenticateJWT,
            this.productsValidation.getFormulationTest(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (request.cookies.token || request.headers.token) {
                            const authHeader = request.cookies.token || request.headers.token;
                            jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
                                request.headers.userId = user.id;
                                request.headers.userRole = user.roleIds;
                            });
                        }
                        const formulationId = +request.params.formulationId;
                        const testId = +request.params.testId;
                        productFormulationService.getFormulationDuoTrioTestReportByTestId(formulationId, testId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'getFormulationDuoTrioTestReport', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /products/{formulationId}/test/{testId}/triangle-report:
      *   get:
      *     tags:
      *       - ProductsController
      *     summary: Get Formulation Test Report
      *     parameters:
      *       - in: path
      *         name: formulationId
      *         schema:
      *         type: string
      *         required: true
      *         description:  formulation Id
      *       - in: path
      *         name: testId
      *         schema:
      *         type: string
      *         required: true
      *         description:  test Id
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Formulation Triangle Test Report Fetched Successfully.
      */

    public getFormulationTriangleTestReport(): any {
        return [
            authenticateJWT,
            this.productsValidation.getFormulationTest(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (request.cookies.token || request.headers.token) {
                            const authHeader = request.cookies.token || request.headers.token;
                            jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
                                request.headers.userId = user.id;
                                request.headers.userRole = user.roleIds;
                            });
                        }
                        const formulationId = +request.params.formulationId;
                        const testId = +request.params.testId;
                        productFormulationService.getFormulationTriangleTestReportByTestId(formulationId, testId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'getFormulationTriangleTestReport', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }

    /**
      * @swagger
      * /products/{formulationId}/test/{testId}/hedonic-report:
      *   get:
      *     tags:
      *       - ProductsController
      *     summary: Get Formulation Test Report
      *     parameters:
      *       - in: path
      *         name: formulationId
      *         schema:
      *         type: string
      *         required: true
      *         description:  formulation Id
      *       - in: path
      *         name: testId
      *         schema:
      *         type: string
      *         required: true
      *         description:  test Id
      *       - name: token
      *         in: header
      *         type: string
      *         required: false
      *         description: Token
      *     responses:
      *       200:
      *         description: Formulation Hedonic Test Report Fetched Successfully.
      */

    public getFormulationHedonicTestReport(): any {
        return [
            authenticateJWT,
            this.productsValidation.getFormulationTest(),
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {
                        if (request.cookies.token || request.headers.token) {
                            const authHeader = request.cookies.token || request.headers.token;
                            jwt.verify(authHeader, process.env.JWT_SECRET, (err, user) => {
                                request.headers.userId = user.id;
                                request.headers.userRole = user.roleIds;
                            });
                        }
                        const formulationId = +request.params.formulationId;
                        const testId = +request.params.testId;
                        productFormulationService.getFormulationHedonicTestReportByTestId(formulationId, testId, function (error: boolean, data: any, code: string) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    createLog(err, 'getFormulationHedonicTestReport', null, "ProductsController");
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
}

export default ProductsController;