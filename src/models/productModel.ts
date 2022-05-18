import { DataTypes, Op,Sequelize } from 'sequelize';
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
            description:{
                type: DataTypes.STRING,
                allowNull: false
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
            updated_at: {
                type:DataTypes.DATE
            },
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
        },{
            timestamps: false
        });
        this.product.hasMany(this.productPhoto,{foreignKey: 'user_product_id'});
		this.productPhoto.belongsTo(this.product,{foreignKey: 'user_product_id'});
    }

    public async addProduct(product: any){
        return await this.product.create({
                product_name: product.product_name,
                product_category_id: product.product_category_id,
                user_id: product.user_id,
                description: product.description,
                status: product.status
        });
    }

	public async saveFileData(files) {
		return await this.productPhoto.bulkCreate(files);
	}

	public async deleteImageProduct(imageId: number){
		await this.productPhoto.update({status:2},{
			where:{'id':imageId}
		});
	}
}

export default new productModel();
