import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class productKPI {

    private productKpiLookup;
    private productKpi;

    constructor() {
        this.productKpiLookup = db.define("user_product_kpi_lookup", {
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
            is_quantify: {
                type: DataTypes.TINYINT,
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
            timestamps: false,
            freezeTableName: true
        });


        this.productKpi = db.define("user_product_kpi", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            user_product_kpi_lookup_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            kpi_level: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            kpi_value: {
                type: DataTypes.STRING,
                allowNull: false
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
            timestamps: false,
            freezeTableName: true
        });

        this.productKpi.hasOne(this.productKpiLookup, {
            foreignKey: "id",
            sourceKey: "user_product_kpi_lookup_id",
            as: "productKPIDetails",
        });
        this.productKpiLookup.belongsTo(this.productKpi, { foreignKey: "id" });
    }

    public async getProductKPIListing(callback: Function): Promise<any> {
        try {
            let check = false;

            let productKPIListingData = await this.productKpiLookup.findAll();
            productKPIListingData = JSON.parse(JSON.stringify(productKPIListingData));

            if (productKPIListingData === null) {
                check = true;
            }
            return callback(check, productKPIListingData, "PRODUCT0101")

        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async getProductKPI(id: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const productKPIData = await this.productKpi.findAll({
                include: [{
                    model: this.productKpiLookup,
                    as: 'productKPIDetails',
                    required: true,
                    attributes: ["name", "id", 'is_quantify'],
                }],
                where: { user_product_id: id },
            });
            //   let productKPIData = JSON.parse(JSON.stringify(results));
            if (productKPIData === null) {
                check = true;
            }
            return callback(check, productKPIData, "PRODUCT0094")

        } catch (error) {
            return callback(true, error, "GEN0004")
        }
    }

    public async addProductKPI(kpiData: any, callback: Function): Promise<any> {
        try {
            let check = false;
            let productKPIData = await this.productKpi.bulkCreate(kpiData);
            productKPIData = JSON.parse(JSON.stringify(productKPIData));
            if (productKPIData === null) {
                check = true;
            }
            return callback(check, productKPIData, "PRODUCT0095")

        } catch (error) {
            console.log(error)
            return callback(true, null, "GEN0004")
        }
    }

    public async editProductKPI(kpiData: any, id: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const productKPIExists = await this.productKpi.findOne({
                where: { id },
            });
            if (!productKPIExists) {
                check = !productKPIExists;
                return callback(check, null, "PRODUCT0100");
            }
            let productKPIUpdate = await this.productKpi.update(kpiData, {
                where: {
                    id: id,
                }
            })
            productKPIUpdate = JSON.parse(JSON.stringify(productKPIUpdate));
            if (productKPIUpdate === null) {
                check = true;
            }
            return callback(check, productKPIUpdate, "PRODUCT0096")

        } catch (error) {

            return callback(true, null, "GEN0004")
        }
    }


}



export default new productKPI();
