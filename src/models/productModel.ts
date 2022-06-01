import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
class productModel {
    private product;
    private productPhoto;
    private productAdditives;
    private additives;
    private additivesFunctionalities;
    private functionalities;

    constructor() {
        this.product = db.define("user_product", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            product_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            product_category_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            description: {
                type: DataTypes.STRING,
                allowNull: false
            },
            status: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            deleted_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });
        this.productPhoto = db.define("user_product_photo", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            photo_path: {
                type: DataTypes.STRING,
                allowNull: false
            },
            default_image: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false
            },
            deleted_at: {
                type: DataTypes.DATE
            },
        }, {
            timestamps: false
        });

        this.productAdditives = db.define("user_product_additives", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            additive_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            additive_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            updated_at: {
                type: DataTypes.DATE
            },
            deleted_at: {
                type: DataTypes.DATE
            },
        }, {
            timestamps: false
        });

        this.additives = db.define("additives", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            number: {
                type: DataTypes.STRING,
                allowNull: false
            },
            max_level: {
                type: DataTypes.STRING,
            },
            status: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: DataTypes.DATE
            },
            updated_by: {
                type: DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });

        this.additivesFunctionalities = db.define("additives_functionalities", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            additive_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            functionality_id: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
                allowNull: false,
            },
            additive_sub_part: {
                type: DataTypes.STRING,
            },
            status: {
                type: DataTypes.INTEGER,
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            updated_by: {
                type: DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });

        this.functionalities = db.define("functionalities", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            description: {
                type: DataTypes.STRING,
            },
            status: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: DataTypes.DATE
            },
            updated_by: {
                type: DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });

        this.product.hasMany(this.productPhoto, { foreignKey: 'user_product_id', as: 'product_photos' });
        this.productPhoto.belongsTo(this.product, { foreignKey: 'id' });

        this.product.hasMany(this.productAdditives, { foreignKey: 'user_product_id', as: 'product_additives' });
        this.productAdditives.belongsTo(this.product, { foreignKey: 'id' });

        this.additives.hasMany(this.productAdditives, { as: 'additive', foreignKey: 'additive_id' });
        this.productAdditives.belongsTo(this.additives, { foreignKey: 'additive_id' });

        this.productAdditives.belongsToMany(this.functionalities, {
            through: this.additivesFunctionalities,
            uniqueKey: 'product_additive_functionalities',
            sourceKey: "additive_id",
            foreignKey: 'additive_id',
            otherKey: 'functionality_id',
        });
    }

    public async addProduct(product: any, callback: Function) {
        try {
            const productObj = await this.product.create({
                product_name: product.product_name,
                product_category_id: product.product_category_id,
                user_id: product.user_id,
                description: product.description,
                status: product.status
            });
            return callback(null, productObj);
        } catch (error) {
            return callback("PRODUCT0002", null);
        }
    }

    public async saveFileData(files: Array<any>, callback: Function) {
        try {
            const filesData = await this.productPhoto.bulkCreate(files);
            return callback(null, filesData);
        } catch (error) {
            return callback("PRODUCT0010", null);
        }
    }

    public async deleteImageProduct(productId: number, imageIds: Array<number>, callback: Function) {
        try {
            const presentDateTime = new Date();
            const deleteImageResult = await this.productPhoto.update({ deleted_at: presentDateTime }, {
                where: {
                    id: imageIds,
                    user_product_id: productId,
                    deleted_at: {
                        [Op.is]: null
                    }
                }
            });
            return callback(null, deleteImageResult);
        } catch (error) {
            return callback("PRODUCT0009", null);
        }
    };


    public async getProductsList(user_id: number, keyword: string, page: number, size: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
            const offset = page > 1 ? (page - 1) * limit : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
            const queryCheck = keyword ? {
                where: {
                    [Op.and]: [{
                        user_id,
                        product_name: {
                            [Op.like]: `%${keyword}%`
                        },
                        deleted_at: {
                            [Op.is]: null
                        }
                    }]
                },
                include: [{
                    model: this.productPhoto,
                    as: 'product_photos',
                    required: false,
                    all: true
                }],
                distinct: true,
                limit, offset
            } : {
                where: {
                    [Op.and]: [{
                        user_id,
                        deleted_at: {
                            [Op.is]: null
                        }
                    }]
                },
                include: [{
                    model: this.productPhoto,
                    as: "product_photos",
                    required: false,
                    all: true
                }],
                distinct: true,
                limit, offset
            };
            let productsData = await this.product.findAndCountAll(queryCheck);
            productsData = JSON.parse(JSON.stringify(productsData));

            if (productsData === null) {
                check = true;
            }
            return callback(check, productsData, "PRODUCT0012")

        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async deleteProduct(user_id: number, productId: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const presentDateTime = new Date();
            const id = await this.product.findByPk(productId);

            if (id === null) {
                check = true;
                return callback(check, null, "GEN0009");
            } else {
                const deleteProduct = await this.product.update({ deleted_at: presentDateTime }, {
                    where: { id: productId, user_id }
                });
                check = !deleteProduct?.includes(1);
                const deleteProductImage = await this.deleteImageProduct(productId, [], callback);
                if (deleteProductImage) {
                    return callback(check, deleteProductImage, "PRODUCT0013");
                }
                return callback(check, {}, !check ? "PRODUCT0015" : "PRODUCT0007");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async editProduct(product: any, callback: Function): Promise<any> {
        try {
            let error = false;

            let productObj: { [k: string]: any } = {
                updated_at: product.updatedAt,
                updated_by: product.updatedBy
            }

            if (product.product_name) {
                productObj.product_name = product.product_name;
            }

            if (product.product_category_id) {
                productObj.product_category_id = product.product_category_id;
            }

            if (product.description) {
                productObj.description = product.description;
            }
            if (product.status) {
                productObj.status = product.status;
            }

            const updateProduct = await this.product.update(productObj, {
                where: {
                    id: product.productId,
                    user_id: product.user_id
                }
            });
            error = !updateProduct?.includes(1);
            return callback(error, product.productId, !error ? "PRODUCT0018" : "PRODUCT0007");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async getproductDetail(user_id: number, productId: number, callback: Function): Promise<any> {
        try {
            let check = false;

            let productData = await this.product.findOne({
                where: { id: productId, user_id },
                include: [
                    {
                        model: this.productAdditives,
                        as: 'product_additives',
                        required: false,
                        where: {
                            deleted_at: {
                                [Op.is]: null
                            }
                        },
                        include: [
                            {
                                model: this.additives,
                                as: 'additive'
                            },
                            {
                                model: this.functionalities,
                                as: 'functionalities'
                            }
                        ]
                    },
                    {
                        model: this.productPhoto,
                        as: "product_photos"
                    }
                ]
            });
            check = !productData;
            productData = JSON.parse(JSON.stringify(productData));

            return callback(check, productData, !check ? "PRODUCT0020" : "PRODUCT0007");
        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    private async findBulkProductAdditivesUsingArray(productId: number, additivesArray: string[]): Promise<any> {
        return await this.productAdditives.findAll({
            where: {
                [Op.and]: [{
                    user_product_id: productId,
                    additive_name: {
                        [Op.in]: additivesArray
                    },
                    deleted_at: {
                        [Op.is]: null
                    }
                }]
            },
            include: [
                {
                    model: this.additives,
                    as: 'additive'
                },
                {
                    model: this.functionalities,
                    as: 'functionalities'
                }
            ]
        });
    }

    public async searchAndAddBulkProductAdditives(productId: number, additivesArray: string[], callback: Function): Promise<any> {
        try {
            const SearchedProductAdditives = await this.findBulkProductAdditivesUsingArray(productId, additivesArray);
            const SearchedAdditives = await this.additives.findAll({
                where: {
                    name: {
                        [Op.in]: additivesArray
                    }
                }
            });

            let CheckNotSearchedAdditives: string[] = additivesArray.filter((req: string) => !SearchedProductAdditives.some((res: any) => (req.toLowerCase() === res.dataValues.additive_name.toLowerCase())));

            if (CheckNotSearchedAdditives.length > 0) {
                let lowerCaseNames = CheckNotSearchedAdditives.map((obj: any) => obj.toLowerCase());
                let filterExistedNames = SearchedAdditives.map((obj: any) => obj.dataValues.name.toLowerCase())
                let FilterExistInDatabse = SearchedAdditives.filter((obj: any) => lowerCaseNames.includes(obj.dataValues.name.toLowerCase())).map((obj: any) => ({
                    user_product_id: productId,
                    additive_name: obj.dataValues.name,
                    additive_id: obj.dataValues.id,
                    deleted_at: null
                }));
                let FilterNotExistInDatabse = lowerCaseNames.filter((value: any) => !filterExistedNames.includes(value)).map((additive_name: any) => ({
                    user_product_id: productId,
                    additive_name,
                    additive_id: null,
                    deleted_at: null
                }));

                let InsertBulkNotSearchedProductAdditives: any = [...FilterExistInDatabse, ...FilterNotExistInDatabse];

                await this.productAdditives.bulkCreate(InsertBulkNotSearchedProductAdditives);
                const NotSearchedProductAdditives = await this.findBulkProductAdditivesUsingArray(productId, CheckNotSearchedAdditives);
                return callback(false, { SearchedProductAdditives, NotSearchedProductAdditives }, "PRODUCT0021")
            } else {
                return callback(false, { SearchedProductAdditives, NotSearchedProductAdditives: [] }, "PRODUCT0021");
            }
        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async editProductAdditive(productAdditive: any, callback: Function): Promise<any> {
        try {
            await this.deleteProductAdditive(productAdditive.user_product_id, productAdditive.id);
            await this.searchAndAddBulkProductAdditives(productAdditive.user_product_id, [productAdditive.additive_name], function (error: boolean, data: any, code: string) {
                if (error) {
                    return callback(true, null, "GEN0004");
                } else {
                    return callback(false, data, "PRODUCT0022");
                }
            });
        } catch (e) {
            return callback(true, null, "GEN0004")
        }
    }

    public async deleteProductAdditive(productId: number, productAdditiveId: number, callback?: Function): Promise<any> {
        try {
            let check = false;
            const presentDateTime = new Date();
            const id = await this.productAdditives.findOne({ where: { [Op.and]: [{ id: productAdditiveId, user_product_id: productId }] } });

            if (id === null) {
                check = true;
                return callback && callback(check, null, "GEN0009");
            } else {
                await this.productAdditives.update({ deleted_at: presentDateTime }, {
                    where: { 'id': productAdditiveId }
                });
                return callback && callback(check, {}, "PRODUCT0023");
            }
        } catch (error) {
            return callback && callback(true, null, "GEN0004");
        }
    }

    public async updateDefaultImage(productId: number, imageId: number, callback: Function) {
        try {
            const removeDefaultImageResult = await this.productPhoto.update({ default_image: false }, {
                where: {
                    id: {
                        [Op.not]: imageId
                    },
                    user_product_id: productId,
                }
            });
            const defaultImageResult = await this.productPhoto.update({ default_image: true }, {
                where: {
                    id: imageId,
                    user_product_id: productId,
                }
            });
            return callback(null, defaultImageResult);
        } catch (error) {
            return callback("PRODUCT0009", null);
        }
    };

   public async updateStatusForCompleteProduct(productId: number, callback: Function) {
        try {
            const updateStatus = await this.product.update({ status: 3}, {
                where: {
                    id: productId,
                }
            });
            return callback(null, updateStatus);
        } catch (error) {
            return callback("PRODUCT0009", null);
        }
    };

}


export default new productModel();
