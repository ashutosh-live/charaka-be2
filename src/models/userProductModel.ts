const sequelize_1 = require("sequelize");
const databaseConfig_1 = require("../../dist/helpers/databaseConfig");
class UserProductModel {
    private userProduct;
    constructor() {
        this.userProduct = databaseConfig_1.default.define("user_product", {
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
    }

    public async addUserProduct(userProduct: any, callback: Function): Promise<any>{
        this.userProduct.create({
            product_name: userProduct.product_name,
            product_category_id: userProduct.product_category_id,
            user_id: userProduct.user_id,
            description: userProduct.description,
            status: userProduct.status
        }).then(function(userProductObj){
            callback( null, userProductObj);
        }).catch(function(error){
            callback(error, null)
        });
    }
}
export default new UserProductModel();