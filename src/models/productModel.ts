const sequelize_1 = require("sequelize");
const databaseConfig_1 = require("../helpers/databaseConfig");
class productModel {
    private product;
    private productPhoto;

    constructor() {
        this.product = databaseConfig_1.default.define("user_product", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            product_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            product_category_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            description:{
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
        }, {
            timestamps: false
        });
        this.productPhoto = databaseConfig_1.default.define("user_product_photo", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            photo_path: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            deleted_at: {
                type: sequelize_1.DataTypes.DATE
            },
        },{
            timestamps: false
        });
        this.product.hasMany(this.productPhoto,{foreignKey: 'user_product_id'});
		this.productPhoto.belongsTo(this.product,{foreignKey: 'user_product_id'});
    }

    public async addProduct(product: any, callback: Function): Promise<any>{
        this.product.create({
            product_name: product.product_name,
            product_category_id: product.product_category_id,
            user_id: product.user_id,
            description: product.description,
            status: product.status
        }).then(function(productObj){
            callback( null, productObj);
        }).catch(function(error){
            callback(error, null)
        });
    }

    public async addProductPhoto(productPhoto: any, callback: Function): Promise<any>{
        this.productPhoto.create({
            user_product_id: productPhoto.user_product_id,
            photo_path: productPhoto.photo_path
        }).then(function(productPhotoObj){
            callback( null, productPhotoObj);
        }).catch(function(error){
            callback(error, null)
        });
    }

    public async getProductsList(callback: Function): Promise<any> {
        try {
            let check = false;
            let productsData = await this.product.findAll();

            productsData = JSON.parse(JSON.stringify(productsData));

            if (productsData === null) {
                check = true;
            }
            return callback(check, productsData, "PRODUCT0012")

        } catch (error) {

            return callback(true, null, "GEN0004")
        }
    }
}

export default new productModel();
