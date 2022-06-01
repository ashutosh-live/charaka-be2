import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
class productModel {
    private product;
    private productPhoto;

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
            default_image : {
                type: DataTypes.BOOLEAN,
                defaultValue : false,
                allowNull: false
            },
            deleted_at: {
                type: DataTypes.DATE
            },
        }, {
            timestamps: false
        });
        this.product.hasMany(this.productPhoto, { foreignKey: 'id' });
        this.productPhoto.belongsTo(this.product, { foreignKey: 'user_product_id' });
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


    public async getProductsList(keyword: string, page: number, size: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
            const offset = page > 1 ? (page - 1) * limit : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
            const queryCheck = keyword ? {
                where: {
                    [Op.and]: [{
                        product_name: {
                            [Op.like]: `%${keyword}%`
                        },
                        deleted_at: {
                            [Op.is]: null
                        }
                    }]
                },
                limit, offset
            } : {
                where: {
                    deleted_at: {
                        [Op.is]: null
                    }
                }, limit, offset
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

    public async deleteProduct(productId: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const presentDateTime = new Date();
            const id = await this.product.findByPk(productId);

            if (id === null) {
                check = true;
                return callback(check, null, "GEN0009");
            } else {
                await this.product.update({ deleted_at: presentDateTime }, {
                    where: { 'id': productId }
                });
                const deleteProductImage = await this.deleteImageProduct(productId, [], function(err:any, data: any){});
                if (deleteProductImage) {
                    return callback(check, deleteProductImage, "PRODUCT0013");
                }
                return callback(check, {}, "PRODUCT0015");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }
    
    public async editProduct(product:any, callback: Function): Promise<any> {
        try {
            let error = false;
            
            let productObj: { [k: string]: any } = {
                updated_at:product.updatedAt,
                updated_by:product.updatedBy
            }

            if(product.product_name){
                productObj.product_name = product.product_name;
            }

            if(product.product_category_id){
                productObj.product_category_id =product.product_category_id; 
            }

            if(product.description){
                productObj.description = product.description; 
            }
            if(product.status){
                productObj.status = product.status; 
            }
            
            await this.product.update(productObj, {
                where: {
                    id: product.productId,
                }
            });

            
            return callback(error,product.productId);

        } catch (error) {
            console.log(error);

            return callback(true, error)
        }
    }

    public async getproductDetail(productId: number, callback: Function): Promise<any> {
		try {
			let check = false;
			
			let productData = await this.product.findOne({
				where: { id: productId }
			});

			productData = JSON.parse(JSON.stringify(productData));
			
			if (productData === null) {
				check = true;
			}
            else{
                const getProductPhotosQuery = {
                    where: {
                        [Op.and]: [{
                            user_product_id: productId,
                            deleted_at: {
                                [Op.is]: null
                            }
                        }]
                    }
                };
                let productPhotosData = await this.productPhoto.findAll(getProductPhotosQuery);
                productPhotosData = JSON.parse(JSON.stringify(productPhotosData));
                productData["product_photos"] = productPhotosData;
            }
            return callback(check, productData, productData ? "PRODUCT0020" : "PRODUCT0007")

            
		} catch (error) {
			console.log(error);
			
			return callback(true, null,"GEN0004")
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
