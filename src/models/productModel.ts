import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import emailTemplate from "../helpers/template";
import responseCode from "../helpers/response";
import {createLog} from "./loggerModel"
import projectModel from "./projectModel";
import additiveReplacementModel from "./additiveReplacement";
import * as moment from 'moment';

class productModel {
  private product;
  private productPhoto;
  private productAdditives;
  private sharedProduct;
  private productAdditiveReplacements;
  private productReplacementLogs;
  private productReplacementLogsFiles;
  private productReplacementLogsTags;
  private users;
  private additives;
  private additivesFunctionalities;
  private additivesPlantReplacements;
  private additivesSynonyms;
  private plants;
  private plantsParts;
  private plantsFunctionalities;
  private plantsImages;
  private plantsPhysico;
  private plantsNutrional;
  private plantsOrganoleptic;
  private forms;
  private plantsExtraction;
  private functionalities;
  private foodCategory;
  private comment;
  private additiveReplacementGroup;
  private replacementGroupDetails;
  private productReplacementGroupLogs;
  private productReplacementGroupLogsFiles;
  private productReplacementGroupLogsTags;
  private productReplacementGroupAdditives;
  private productFormulation;
  private productFormulationDetails;
  private productformulationLogs;
  private productFormulationLogsFiles;
  private productFormulationLogsTags;
  private additiveReplacementTags;
  private productCategory ;

  private productTeamMembers;
  private teamMemberRoles;
  private productformulationkpi;


  constructor() {
    this.product = db.define(
      "user_product",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        product_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        product_category_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        food_category_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        completed_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        completed_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        label_image_path: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        is_test: {
          type: DataTypes.TINYINT,
          allowNull: true,
        },
      },
      {
        timestamps: false,
      }
    );
    this.productPhoto = db.define(
      "user_product_photo",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        photo_path: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        default_image: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productAdditives = db.define(
      "user_product_additives",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additive_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        additive_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.sharedProduct = db.define(
      "user_shared_products",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        shared_with: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productAdditiveReplacements = db.define(
      "user_product_additive_replacements",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additives_plant_replacement_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productReplacementLogs = db.define(
      "user_product_replacement_logs",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
        },
        user_product_additive_replacement_id: {
          type: DataTypes.INTEGER,
        },
        comment: {
          type: DataTypes.TEXT,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productReplacementLogsFiles = db.define(
      "user_product_replacement_log_files",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_replacement_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        file: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productReplacementLogsTags = db.define(
      "user_product_replacement_log_tags",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_replacement_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        tag: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.users = db.define(
      "users",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        first_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        last_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additives = db.define(
      "additives",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        functionality_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        product_category_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        food_category_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        public_id: {
          type: DataTypes.STRING,
        },
        enumber: {
          type: DataTypes.STRING,
        },
        prior_research_ids: {
          type: DataTypes.STRING,
        },
        max_level: {
          type: DataTypes.STRING,
        },
        remarks: {
          type: DataTypes.STRING,
        },
        comments: {
          type: DataTypes.STRING,
        },
        is_ultraprocessed: {
          type: DataTypes.INTEGER,
          defaultValue: 0
        },
        is_animal_based: {
          type: DataTypes.INTEGER,
          defaultValue: 0
        },         
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additivesFunctionalities = db.define(
      "additives_functionalities",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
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
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additivesPlantReplacements = db.define(
      "additives_plant_replacements",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
        },
        additive_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_functionality_id: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additivesSynonyms = db.define(
      "additives_synonyms",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        language_id: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plants = db.define(
      "plants",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        scientific_name: {
          type: DataTypes.STRING,
        },
        family: {
          type: DataTypes.STRING,
        },
        edible_use: {
          type: DataTypes.STRING,
        },
        edible_parts: {
          type: DataTypes.STRING,
        },
        remarks: {
          type: DataTypes.STRING,
        },
        comment: {
          type: DataTypes.STRING,
        },
        source_database: {
          type: DataTypes.NUMBER,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        geo_area: {
          type: DataTypes.STRING,
        },
        is_original: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsFunctionalities = db.define(
      "plants_functionalities",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_part_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        functionality_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        explanation: {
          type: DataTypes.STRING,
        },
        bio_active_compounds: {
          type: DataTypes.STRING,
        },
        edible_parts: {
          type: DataTypes.STRING,
        },
        source_link: {
          type: DataTypes.STRING,
        },
        source_id: {
          type: DataTypes.INTEGER,
        },
        source: {
          type: DataTypes.STRING,
        },
        comment: {
          type: DataTypes.STRING,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.forms = db.define(
      "forms",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsExtraction = db.define(
      "plants_extraction",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_part_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        form_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        preparation: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsParts = db.define(
      "plants_parts",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsImages = db.define(
      "plants_images",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        file_name: {
          type: DataTypes.STRING,
        },
        file_path: {
          type: DataTypes.STRING,
        },
        default: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsPhysico = db.define(
      "plants_physicochemical_properties",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        melting_freezing_point: {
          type: DataTypes.STRING,
        },
        boiling_point: {
          type: DataTypes.STRING,
        },
        pka: {
          type: DataTypes.INTEGER,
        },
        ph_maximum_concentration: {
          type: DataTypes.STRING,
        },
        ec: {
          type: DataTypes.STRING,
        },
        moisture: {
          type: DataTypes.INTEGER,
        },
        coefficent_of_expansion: {
          type: DataTypes.STRING,
        },
        porosity: {
          type: DataTypes.STRING,
        },
        density: {
          type: DataTypes.INTEGER,
        },
        flammability: {
          type: DataTypes.STRING,
        },
        thermal_stability: {
          type: DataTypes.STRING,
        },
        viscosity: {
          type: DataTypes.INTEGER,
        },
        gelification_emulsification: {
          type: DataTypes.STRING,
        },
        crystallization: {
          type: DataTypes.INTEGER,
        },
        adhesive_strength: {
          type: DataTypes.STRING,
        },
        cohesive_strength: {
          type: DataTypes.STRING,
        },
        leavening_power: {
          type: DataTypes.INTEGER,
        },
        mic_mlc_microbial: {
          type: DataTypes.STRING,
        },
        oxidation: {
          type: DataTypes.INTEGER,
        },
        compressive_strength: {
          type: DataTypes.STRING,
        },
        tensile_strength: {
          type: DataTypes.STRING,
        },
        shear_resistance: {
          type: DataTypes.INTEGER,
        },
        impact: {
          type: DataTypes.INTEGER,
        },
        others: {
          type: DataTypes.INTEGER,
        },
        antioxidant_acitivity: {
          type: DataTypes.INTEGER,
        },
        emulsion_stability: {
          type: DataTypes.INTEGER,
        },
        emulsion_ability: {
          type: DataTypes.INTEGER,
        },
        foam_ability: {
          type: DataTypes.INTEGER,
        },
        foam_capacity: {
          type: DataTypes.INTEGER,
        },
        water_holding_capacity: {
          type: DataTypes.INTEGER,
        },
        oil_holding_capacity: {
          type: DataTypes.INTEGER,
        },
        hlb: {
          type: DataTypes.NUMBER,
        },
        relative_sweetness: {
          type: DataTypes.DECIMAL,
        },
        glycemic_index: {
          type: DataTypes.DECIMAL,
        },
        zeta_potential: {
          type: DataTypes.DECIMAL,
        },
        least_gelation_concentration: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsNutrional = db.define(
      "plants_nutrional_properties",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        calories: {
          type: DataTypes.STRING,
        },
        proteins: {
          type: DataTypes.STRING,
        },
        net_carbohydrates: {
          type: DataTypes.INTEGER,
        },
        free_sugars: {
          type: DataTypes.STRING,
        },
        sodium: {
          type: DataTypes.STRING,
        },
        total_fats: {
          type: DataTypes.INTEGER,
        },
        saturated_fats: {
          type: DataTypes.STRING,
        },
        mono_insaturated_fats: {
          type: DataTypes.STRING,
        },
        poly_insaturated_fats: {
          type: DataTypes.INTEGER,
        },
        trans_fats: {
          type: DataTypes.STRING,
        },
        cholesterol: {
          type: DataTypes.STRING,
        },
        total_fiber: {
          type: DataTypes.INTEGER,
        },
        soluble_fiber: {
          type: DataTypes.STRING,
        },
        insoluble_fiber: {
          type: DataTypes.INTEGER,
        },
        vitamins: {
          type: DataTypes.STRING,
        },
        minerals: {
          type: DataTypes.STRING,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.plantsOrganoleptic = db.define(
      "plants_organoleptic_sensory_properties",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        form_shape_size: {
          type: DataTypes.STRING,
        },
        taste_purge_trap: {
          type: DataTypes.STRING,
        },
        juiciness: {
          type: DataTypes.INTEGER,
        },
        greasiness: {
          type: DataTypes.STRING,
        },
        texture: {
          type: DataTypes.STRING,
        },
        hardness: {
          type: DataTypes.STRING,
        },
        plasticity: {
          type: DataTypes.STRING,
        },
        elasticity: {
          type: DataTypes.STRING,
        },
        sound: {
          type: DataTypes.STRING,
        },
        smell: {
          type: DataTypes.INTEGER,
        },
        color_appearance: {
          type: DataTypes.STRING,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.functionalities = db.define(
      "functionalities",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.foodCategory = db.define(
      "food_categories",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.comment = db.define(
      "user_product_comments",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        comment: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.replacementGroupDetails = db.define(
      "user_product_replacements_groups_details",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additives_plant_replacement_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        group_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        percentage: {
          type: DataTypes.JSON,
          allowNull: false,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additiveReplacementGroup = db.define(
      "user_product_replacements_groups",
      {
        group_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        group_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        is_from_FA:{
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: 0,
        },
        orig_group_id:{
          type: DataTypes.INTEGER,
          allowNull: true,
        }
      },
      {
        timestamps: false,
        freezeTableName:true
      }
    );

    this.productReplacementGroupLogs = db.define(
      "user_product_replacement_group_logs",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
        },
        user_product_additive_replacement_group_id: {
          type: DataTypes.INTEGER,
        },
        comment: {
          type: DataTypes.TEXT,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        timestamps: false,
        freezeTableName :true
      }
    );

    this.productReplacementGroupLogsFiles = db.define(
      "user_product_replacement_group_log_files",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_replacement_group_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        file: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productReplacementGroupLogsTags = db.define(
      "user_product_replacement_group_log_tags",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_replacement_group_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        tag: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productReplacementGroupAdditives = db.define(
      "user_product_replacements_groups_additives",
      {
        group_id: {
          type: DataTypes.INTEGER,
        },
        additive_id: {
          type: DataTypes.INTEGER,
        }
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );

    this.productFormulation = db.define(
      "user_product_formulations",
      {
        formulation_id: {
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        formulation_name: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        prepared_by_user_id: {
          type: DataTypes.INTEGER,
          allowNull: true,          
        },
        conducted_by_user_id: {
          type: DataTypes.INTEGER,
          allowNull: true,          
        },
        approved_by_user_id: {
          type: DataTypes.INTEGER,
          allowNull: true,          
        },
        prepration_steps: {
          type: DataTypes.STRING,
          allowNull: true,          
        },
        formulation_result: {
          type: DataTypes.TINYINT,
          allowNull: true,          
        },
      },
      {
        timestamps: false,
        freezeTableName:true
      }
    );

    this.productformulationkpi = db.define("user_product_formulation_kpi", {
      id: {
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      user_product_formulation_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      user_product_kpi_lookup_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      user_product_kpi_lookup_value: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      user_product_kpi_lookup_result: {
        type: DataTypes.TINYINT,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    }, {
      timestamps: false,
      freezeTableName: true
    })


    this.productFormulationDetails = db.define(
      "user_product_formulation_details",
      {
        formulation_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additives_plant_replacement_id: {
          type: DataTypes.INTEGER,
        },
        replacement_group_id: {
          type: DataTypes.INTEGER,
        },
        user_product_additives_id: {
          type: DataTypes.INTEGER,
        },
        percentage: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additive_id: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );


    this.productformulationLogs = db.define(
      "user_product_formulation_logs",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
        },
        user_product_formulation_id: {
          type: DataTypes.INTEGER,
        },
        comment: {
          type: DataTypes.TEXT,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productFormulationLogsFiles = db.define(
      "user_product_formulation_log_files",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_formulation_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        file: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productFormulationLogsTags = db.define(
      "user_product_formulation_log_tags",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_formulation_log_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        tag: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
        freezeTableName:true
      }
    );

    this.additiveReplacementTags = db.define(
      "additives_replacements_tag",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additives_plant_replacement_id: {
          type: DataTypes.INTEGER,
        },
        additives_group_replacement_id: {
          type: DataTypes.INTEGER,
        },
        product_category: {
          type: DataTypes.INTEGER,
        },
        food_category: {
          type: DataTypes.INTEGER,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        created_by: {
          type: DataTypes.INTEGER,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
        },
      },
      {
        timestamps: false,
        freezeTableName: true,
      }
    );

    this.productCategory = db.define(
      "product_categories",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.productTeamMembers = db.define("user_product_team_members", {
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
            team_member_role_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			user_id: {
				type: DataTypes.INTEGER,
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
				timestamps: false
		});

        this.teamMemberRoles = db.define("team_member_roles", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			name: {
				type: DataTypes.STRING,
                allowNull: false,
			},
            status: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1,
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
  
    this.additiveReplacementTags.belongsTo(this.foodCategory, {
      as: "foodCategory",
      foreignKey: "food_category",
    });

    this.additiveReplacementTags.belongsTo(this.productCategory, {
      as: "productCategory",
      foreignKey: "product_category",
    });
  

    this.productFormulationDetails.removeAttribute('id');
    this.productReplacementGroupAdditives.removeAttribute('id');


    this.product.hasMany(this.productPhoto, {
      foreignKey: "user_product_id",
      as: "product_photos",
    });
    this.productPhoto.belongsTo(this.product, { foreignKey: "id" });

    this.product.hasMany(this.productAdditives, {
      foreignKey: "user_product_id",
      as: "product_additives",
    });
    this.productAdditives.belongsTo(this.product, { foreignKey: "id" });

    this.additives.hasMany(this.productAdditives, {
      as: "additive",
      foreignKey: "additive_id",
    });

		this.additivesSynonyms.belongsTo(this.additives, { as: 'additives', foreignKey: 'additive_id' });
    this.productAdditives.belongsTo(this.additives, {
      foreignKey: "additive_id",
    });

    this.additives.belongsTo(this.foodCategory, {
      foreignKey: "food_category_id",
    });

    this.additives.belongsTo(this.functionalities, {
      foreignKey: "functionality_id",
      as: "functionalities1"
    });

    this.productAdditives.belongsToMany(this.functionalities, {
      through: this.additivesFunctionalities,
      uniqueKey: "product_additive_functionalities",
      sourceKey: "additive_id",
      foreignKey: "additive_id",
      otherKey: "functionality_id",
    });

    this.product.belongsTo(this.users, {
      foreignKey: "user_id",
      as: "product_users",
    });

    this.sharedProduct.belongsTo(this.product, {
      foreignKey: "user_product_id",
      as: "userProducts",
    });
    this.sharedProduct.belongsTo(this.users, { foreignKey: "shared_with" });

    this.additivesPlantReplacements.belongsTo(this.productAdditives, {
      foreignKey: "additive_id",
      targetKey: "additive_id",
      as: "productAdditive",
    });

    this.additivesPlantReplacements.belongsTo(this.plantsExtraction, {
      foreignKey: "plant_extraction_id",
      as: "plantExtractions",
    });

    this.plants.hasMany(this.plantsExtraction, {as: "plantExtraction", foreignKey: "plant_id" });
    this.plantsExtraction.belongsTo(this.plants, {
      foreignKey: "plant_id",
      as: "plant",
    });

    this.additivesPlantReplacements.belongsTo(this.plantsFunctionalities, {
      foreignKey: "plant_functionality_id",
      as: "plantFunctionality",
    });
    this.plantsFunctionalities.belongsTo(this.functionalities, {
      foreignKey: "functionality_id",
      as: "functionality",
    });

    this.plantsParts.hasMany(this.plantsExtraction, {
      foreignKey: "plant_part_id",
    });
    this.plantsExtraction.belongsTo(this.plantsParts, {
      foreignKey: "plant_part_id",
      as: "plantParts",
    });

    this.plants.hasMany(this.plantsImages, {
      foreignKey: "plant_id",
      as: "plantImages",
    });
    this.plantsImages.belongsTo(this.plants, { foreignKey: "id" });

    this.forms.hasMany(this.plantsExtraction, { foreignKey: "id" });
    this.plantsExtraction.belongsTo(this.forms, {
      foreignKey: "form_id",
      as: "plantForms",
    });

    this.plantsExtraction.hasOne(this.plantsNutrional, {
      foreignKey: "plant_extraction_id",
      sourceKey: "id",
      as: "plantNutrionalProperties",
    });
    this.plantsNutrional.belongsTo(this.plantsExtraction, { foreignKey: "id" });

    this.plantsExtraction.hasOne(this.plantsPhysico, {
      foreignKey: "plant_extraction_id",
      sourceKey: "id",
      as: "plantPhysicochemicalProperties",
    });
    this.plantsPhysico.belongsTo(this.plantsExtraction, { foreignKey: "id" });

    this.plantsExtraction.hasOne(this.plantsOrganoleptic, {
      foreignKey: "plant_extraction_id",
      sourceKey: "id",
      as: "plantOrganolepticSensoryProperties",
    });
    this.plantsOrganoleptic.belongsTo(this.plantsExtraction, {
      foreignKey: "id",
    });

    this.additivesPlantReplacements.hasOne(this.productAdditiveReplacements, {
      foreignKey: "additives_plant_replacement_id",
      as: "productAdditiveReplacements",
    });
    this.productAdditiveReplacements.belongsTo(
      this.additivesPlantReplacements,
      { foreignKey: "additives_plant_replacement_id" }
    );

    this.productAdditiveReplacements.hasOne(this.productReplacementLogs, {
      foreignKey: "user_product_additive_replacement_id",
      as: "productReplacementLog",
    });
    this.productReplacementLogs.hasMany(this.productReplacementLogsFiles, {
      foreignKey: "user_product_replacement_log_id",
      as: "productReplacementLogsFiles",
    });
    this.productReplacementLogs.hasMany(this.productReplacementLogsTags, {
      foreignKey: "user_product_replacement_log_id",
      as: "productReplacementLogsTags",
    });

    this.product.hasOne(this.comment, {
      foreignKey: "user_product_id",
      as: "product_comment",
    });
    this.comment.belongsTo(this.product, { foreignKey: "id" });

    this.productReplacementGroupLogs.hasMany(this.productReplacementGroupLogsFiles, { foreignKey: "user_product_replacement_group_log_id", as: "productReplacementGroupLogsFiles", });
    this.productReplacementGroupLogs.hasMany(this.productReplacementGroupLogsTags, { foreignKey: "user_product_replacement_group_log_id", as: "productReplacementGroupLogsTags", });
  
    this.productFormulationDetails.hasOne(this.productFormulation, {as: 'productFormulation', foreignKey: 'formulation_id', sourceKey: 'formulation_id'});
    this.productFormulation.hasMany(this.productFormulationDetails, { as: 'productFormulationDetails', foreignKey: 'formulation_id', targetKey: 'formulation_id' });

    // this.productFormulationDetails.hasOne(this.productAdditives, {as: 'productAdditives', foreignKey: 'id', sourceKey: 'additive_id'});
    // this.productAdditives.belongsTo(this.productFormulationDetails, { as: 'productFormulationDetails1', foreignKey: 'additive_id', targetKey: 'additive_id' });

    this.productFormulationDetails.hasOne(this.additiveReplacementGroup, { as: 'additiveReplacementGroup', foreignKey: 'group_id', sourceKey: 'replacement_group_id' });
    this.additiveReplacementGroup.belongsTo(this.productFormulationDetails, {as: 'productFormulationGroupDetails1', foreignKey: 'group_id', targetKey: 'replacement_group_id'});

    this.replacementGroupDetails.hasOne(this.additiveReplacementGroup, { as: 'additiveReplacementGroup', foreignKey: 'group_id', sourceKey: 'group_id' });
    this.additiveReplacementGroup.hasMany(this.replacementGroupDetails, {as: 'replacementGroupDetails', foreignKey: 'group_id', targetKey: 'group_id'});
    

    this.productFormulationDetails.hasOne(this.additivesPlantReplacements, {as: 'additivesPlantReplacements1', foreignKey: "id", sourceKey: 'additives_plant_replacement_id'});
   // this.additivesPlantReplacements.belongsTo(this.productFormulationDetails, {as: 'productFormulationGroupDetails1', foreignKey: 'additives_plant_replacement_id', targetKey: 'additives_plant_replacement_id'});

   this.productFormulationDetails.belongsTo(this.productAdditives, {as: 'productAdditives', foreignKey: 'user_product_additives_id', targetKey: 'id'});
   //this.productAdditives.belongsTo(this.productFormulationDetails, { as: 'productFormulationDetails1', foreignKey: 'user_product_additives_id', targetKey: 'user_product_additives_id' });

   this.productFormulationDetails.hasOne(this.productformulationLogs, {as: 'productFormulationLogs', foreignKey: 'user_product_formulation_id', sourceKey: 'formulation_id' })

 
    this.productformulationLogs.hasMany(this.productFormulationLogsFiles, { foreignKey: "user_product_formulation_log_id", as: "productFormulationLogsFiles", });
    this.productformulationLogs.hasMany(this.productFormulationLogsTags, { foreignKey: "user_product_formulation_log_id", as: "productFormulationLogsTags", });
  
  }


  public async addProduct(product: any, callback: Function) {
    try {
      const findProduct = await this.product.findAll({
        where: {
          [Op.and]: [
            {
              product_name: product.product_name,
              user_id: product.user_id,
              status: 1,
            },
          ],
        },
      });
      if (findProduct.length === 0) {
        const productObj = await this.product.create({
          product_name: product.product_name,
          product_category_id: product.product_category_id,
          food_category_id: product.food_category_id,
          user_id: product.user_id,
          description: product.description,
          status: product.status,
        });
        return callback(false, productObj, "PRODUCT0001");
      } else {
        return callback(true, null, "PRODUCT0003");
      }
    } catch (error) {
      createLog(error, 'addProduct', product, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFileData(
    user_id: number,
    productId: number,
    files: Array<any>,
    callback: Function
  ) {
    try {
      let check = false;
      const findProduct = await this.product.findOne({
        where: { [Op.or]: [
          {user_id},
          {id: {
            [Op.in]:  Sequelize.literal(
              `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
            )
          },
        }
      ],
      [Op.and]: [{ id: productId, status: 1 }] },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        const filesData = await this.productPhoto.bulkCreate(files);
        return callback(false, filesData, "PRODUCT0008");
      }
    } catch (error) {
      createLog(error, 'saveFileData',  {"userId": user_id, "productId": productId, "files":files}, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteImageProduct(
    productId: number,
    imageIds: Array<number>,
    callback?: Function
  ) {
    try {
      const deleteWhereObj = {
        user_product_id: productId,
        status: 1,
      };
      if (imageIds.length) {
        deleteWhereObj["id"] = imageIds;
      }
      await this.productPhoto.update(
        { status: 0 },
        {
          where: deleteWhereObj,
        }
      );
      return callback && callback(false, null, "PRODUCT0019");
    } catch (error) {
      createLog(error, 'deleteImageProduct', { "imageIds": imageIds, "productId": productId }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async getProductsList(
    user_id: number,
    roleId: number[],
    keyword: string,
    isTest: boolean,
    page: number,
    size: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const isCharakaAdmin = roleId.includes(+process.env.USERS_ROLES_CHARAKA_ADMIN)
      const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      const offset =
        page > 1
          ? (page - 1) * limit
          : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
      const queryCheck = keyword
        ? {
            where: {
              [Op.or]: [
                ...(isCharakaAdmin ? [{
                  [Op.or]: [
                    {is_test: null},
                    {is_test: 0}
                  ]
                }] : [
                  ...(isTest === false ? [{
                    [Op.and]: [
                      {
                        [Op.or]: [
                          {user_id},
                    {id: {
                      [Op.in]:  Sequelize.literal(
                        `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                      )
                    },
                  }
                        ]
                      },
                      {[Op.or]: [
                        {is_test: null},
                      {is_test: 0}
                      ]}
                    ]
                  }]: [{user_id},
                    {id: {
                      [Op.in]:  Sequelize.literal(
                        `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                      )
                    },
                  }]),
                  ]),
              // ...(isTest === false ? [{
              //   is_test: {
              //     [Op.ne]: 1,
              //   }
              // }]: [])
            ],
              [Op.and]: [
                {
                  product_name: {
                    [Op.like]: `%${keyword}%`,
                  },
                  status: 1,
                },
              ],
            },
            include: [
              {
                model: this.productPhoto,
                as: "product_photos",
                where: { status: 1 },
                required: false,
              },
            ],
            distinct: true,
            order: [
              ["id", "DESC"],
              ["product_photos", "default_image", "DESC"],
            ],
            limit,
            offset,
          }
        : {
            where: {
              [Op.or]: [
                  ...(isCharakaAdmin ? [{
                    [Op.or]: [
                      {is_test: null},
                      {is_test: 0}
                    ]
                  }]  : 
                  
                  [
                    ...(isTest === false ? [{
                      [Op.and]: [
                        {
                          [Op.or]: [
                            {user_id},
                      {id: {
                        [Op.in]:  Sequelize.literal(
                          `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                        )
                      },
                    }
                          ]
                        },
                        {[Op.or]: [
                          {is_test: null},
                        {is_test: 0}
                        ]}
                      ]
                    }]: [{user_id},
                      {id: {
                        [Op.in]:  Sequelize.literal(
                          `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                        )
                      },
                    }]),
                    ]),
              ],
              status: 1,
            },
            include: [
              {
                model: this.productPhoto,
                as: "product_photos",
                where: { status: 1 },
                required: false,
              },
            ],
            distinct: true,
            order: [
              ["id", "DESC"],
              ["product_photos", "default_image", "DESC"],
            ],
            limit,
            offset,
          };
      let productsData = await this.product.findAndCountAll(queryCheck);
      productsData = JSON.parse(JSON.stringify(productsData));

      if (productsData === null) {
        check = true;
      }
      return callback(check, productsData, "PRODUCT0012");
    } catch (error) {
      createLog(error, 'getProductsList', { "userId" :user_id, "keyword": keyword}, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteProduct(
    user_id: number,
    productId: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const findProduct = await this.product.findOne({
        where: { [Op.or]: [
          {user_id},
          {id: {
            [Op.in]:  Sequelize.literal(
              `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
            )
          },

        }
      ], [Op.and]: [{ id: productId, status: 1 }] },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        await this.product.update(
          { status: 0 },
          {
            where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
          }
        );
        await this.deleteImageProduct(productId, []);
        return callback(check, null, "PRODUCT0015");
      }
    } catch (error) {
      createLog(error, 'deleteProduct', { "userId" :user_id, "productId": productId}, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async editProduct(product: any, callback: Function): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            {user_id: product.user_id},
            {id: {
              [Op.in]:  Sequelize.literal(
                `( SELECT user_product_id FROM user_product_team_members where user_id=${product.user_id})`
              )
            },

          }
        ],
          [Op.and]: [
            { id: product.productId, status: 1 },
          ],
        },
      });
      const findDuplicateProduct = await this.product .findOne({
        where: {
          [Op.and]: [
            {
              product_name: product.product_name,
              user_id: product.user_id,
              status: 1,
              id: {
                [Op.not]: product.productId,
              },
            },
          ],
        },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else if (findDuplicateProduct) {
        error = true;
        return callback(error, null, "PRODUCT0003");
      } else {
        let productObj: { [k: string]: any } = {
          updated_at: product.updatedAt,
          updated_by: product.updatedBy,
        };

        if (product.product_name) {
          productObj.product_name = product.product_name;
        }

        if (product.product_category_id) {
          productObj.product_category_id = product.product_category_id;
        }

        if (product.food_category_id) {
          productObj.food_category_id = product.food_category_id;
        }

        if (product.description) {
          productObj.description = product.description;
        }
        if (product.status) {
          productObj.status = product.status;
        }
        productObj.is_test = product.is_test

        await this.product.update(productObj, {
          where: {
            [Op.and]: [
              {
                id: product.productId,
                user_id: product.user_id,
                status: 1,
              },
            ],
          },
        });
        return callback(false, productObj, "PRODUCT0018");
      }
    } catch (error) {
      createLog(error, 'editProduct', product, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getproductDetail(productId: number,callback: Function ): Promise<any> {
    try {
      let check = false;
      let replacementData = await this.productAdditiveReplacements.findAll({
        where: {
          [Op.and]: [
            {
              user_product_id: productId,
              status: 1,
            },
          ],
        },
        attributes: [
          ["id", "user_product_additive_replacement_id"],
          "user_product_id",
          "additives_plant_replacement_id",
          "status",
        ],
        include: [
          {
            model: this.productReplacementLogs,
            as: "productReplacementLog",
            where: {
              user_product_id: productId,
              status: 1,
            },
            attributes: ["id"],
            required: false,
          },
          {
            model: this.additivesPlantReplacements,
            attributes: [
              "id",
              "plant_extraction_id",
              "additive_id",
              "plant_functionality_id",
              [Sequelize.literal("''"), "additive_name"],
            ],
            required: true,
            include: [
              {
                model: this.plantsFunctionalities,
                as: "plantFunctionality",
                attributes: ["id", "functionality_id"],
                required: false,
                include: [
                  {
                    model: this.functionalities,
                    as: "functionality",
                    attributes: [
                      ["id", "functionality_id"],
                      ["name", "functionality_name"],
                      ["description", "functionality_desc"],
                      ["status", "functionality_status"],
                    ],
                    required: false,
                  },
                ],
              },
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "form_id",
                  "preparation",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: false,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [
                      ["id", "plant_id"],
                      ["name", "plant_name"],
                    ],
                    required: false,
                    include: [
                      {
                        model: this.plantsImages,
                        as: "plantImages",
                        attributes: [
                          "id",
                          "plant_id",
                          "file_name",
                          "file_path",
                          "default",
                          "status",
                          "created_at",
                          "updated_at",
                        ],
                        where: {
                          status: 1,
                        },
                        required: false,
                      },
                    ],
                  },
                  {
                    model: this.plantsParts,
                    as: "plantParts",
                    attributes: [["name", "plants_part_name"]],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.forms,
                    as: "plantForms",
                    attributes: ["id", "name", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      });

      let productData = await this.product.findOne({
        where: {
          id: productId,
          status: 1,
        },
        include: [
          {
            model: this.productAdditives,
            as: "product_additives",
            required: false,
            where: {
              status: 1,
            },
            include: [
              {
                model: this.additives,
                as: "additive",
                attributes: [
                  "id",
                  "name",
                  "functionality_id",
                  "product_category_id",
                  "food_category_id",
                  "public_id",
                  "enumber",
                  "prior_research_ids",
                  "max_level",
                  "is_ultraprocessed",
                  "utraprocessed_reason",
                  "is_animal_based",
                  "remarks",
                  "comments",
                ],
                include: [
                  {
                    model: this.foodCategory,
                    as: "food_category",
                    attributes: ["id", "name", "description", "status"],
                    required: false,
                  },
                ],
              },
              {
                model: this.functionalities,
                as: "functionalities",
                attributes: ["id", "name", "description", "status"],
                required: false,
              },
            ],
          },
          {
            model: this.productPhoto,
            as: "product_photos",
            required: false,
            where: {
              status: 1,
            },
          },
          {
            model: this.comment,
            as: "product_comment",
            required: false,
            where: {
              user_product_id: productId,
            },
          },
        ],
      });

      check = !productData;
      productData = JSON.parse(JSON.stringify(productData));

      let dataSet: { [k: string]: any } = {}
      dataSet = []

      if (productData.product_additives) {
        productData.product_additives.forEach(data => {
          if ((data.additive &&  data.additive.enumber == '') ||  !data.additive ) {

            let foodCategoryName = data.additive && data.additive.food_category ? data.additive.food_category.name : "N/A";
            let functionalityName = data.additive && data.functionalities.length > 0 ?  data.functionalities[0].name : "N/A"
            let obj = {
              value: data.id,
              label:  (data.additive_name + ' ' + (!data.additive_id? '':'[' + foodCategoryName + ']' + ' ' + '[' + functionalityName + ']')),
              additive_id: data.additive_id? data.additive_id:null
            }
            dataSet.push(obj)
        }
        })
      }
      replacementData = JSON.parse(JSON.stringify(replacementData));
      replacementData && replacementData.forEach((data) => {
        let additiveIndex = productData.product_additives && productData.product_additives.findIndex(object => {
          return object.additive_id == data.additives_plant_replacement.additive_id
        })
        if (additiveIndex && additiveIndex > -1) {
          data.additives_plant_replacement.additive_name = productData.product_additives[additiveIndex].additive_name ? productData.product_additives[additiveIndex].additive_name : "";
        } 
      });

      productData["productAdditivePicklist"] = dataSet
      productData["replacementData"] = replacementData;
    
      return callback(
        check,
        productData,
        !check ? "PRODUCT0020" : "PRODUCT0007"
      );
    } catch (error) {
      createLog(error, 'getproductDetail', { "product": productId }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public checkIfProductExistsToUser(userId: number, productId: number): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        let whereQuery;
        const sharedProducts = await this.sharedProduct.findAll({
          attributes: ["user_product_id"],
          where: {
            shared_with: userId,
            status: 1,
          },
        });
        if (sharedProducts && sharedProducts.length) {
          let sharedProductId = sharedProducts.map((product) => {
            return product.user_product_id;
          });
          whereQuery = {
            [Op.and]: [
              {
                id: productId,
                [Op.or]: {
                  user_id: userId,
                  id: {
                    [Op.in]: sharedProductId,
                  },
                },
                status: 1,
              },
            ],
          };
        } else {
          whereQuery = {
            id: productId,
            [Op.or]: [
              {user_id: userId},
              {id: {
                [Op.in]:  Sequelize.literal(
                  `( SELECT user_product_id FROM user_product_team_members where user_id=${userId})`
                )
              },

            }
          ],
            status: 1,
          };
        }

        let productData = await this.product.findOne({
          attributes: ["id", "product_name"],
          where: {...whereQuery, },
        });
        if (!productData) reject("Product Not found");
        resolve(productData);
      } catch (error) {
        createLog(error, 'checkIfProductExistsToUser', { "userId": userId, "product": productId }, "productsModel");
        reject(error);
      }
    });
  }

  public async findProductAdditivesByProductId(
    productId: number
  ): Promise<any> {
    return await this.productAdditives.findAll({
      where: {
        [Op.and]: [
          {
            user_product_id: productId,
            status: 1,
          },
        ],
      },
    });
  }

  private async findBulkProductAdditivesUsingArray(
    productId: number,
    additivesArray: string[]
  ): Promise<any> {
    return await this.productAdditives.findAll({
      where: {
        [Op.and]: [
          {
            user_product_id: productId,
            additive_name: {
              [Op.in]: additivesArray,
            },
            status: 1,
          },
        ],
      },
      include: [
        {
          model: this.additives,
          as: "additive",
          attributes: [
            "id",
            "name",
            "functionality_id",
            "product_category_id",
            "food_category_id",
            "public_id",
            "enumber",
            "prior_research_ids",
            "max_level",
            "is_ultraprocessed",
            "is_animal_based",
            "remarks",
            "comments",
          ],
          include: [
            {
              model: this.foodCategory,
              as: "food_category",
              attributes: ["id", "name", "description", "status"],
              required: false,
            },
          ],
        },
        {
          model: this.functionalities,
          as: "functionalities",
          attributes: ["id", "name", "description", "status"],
          required: false,
        },
      ],
      order: [["id", "DESC"]],
    });
  }

  private async productLabelImagePathUpdate(
    productId: number,
    label_image_path: string
  ): Promise<any> {
    return await this.product.update(
      { label_image_path },
      {
        where: {
          [Op.and]: [
            {
              id: productId,
              status: 1,
            },
          ],
        },
      }
    );
  }

  private async updatePreviousProductAdditivesStatus(
    productId: number
  ): Promise<any> {
    return await this.productAdditives.update(
      { status: 0 },
      {
        where: {
          [Op.and]: [
            {
              user_product_id: productId,
              status: 1,
            },
          ],
        },
      }
    );
  }
  private async updateExistedProductAdditivesNamesStatus(
    productId: number,
    ingredients: string[]
  ): Promise<any> {
    return await this.productAdditives.update(
      { status: 1 },
      {
        where: {
          [Op.and]: [
            {
              user_product_id: productId,
              additive_name: {
                [Op.in]: ingredients,
              },
              status: 0,
            },
          ],
        },
      }
    );
  }

  public async searchAndAddBulkProductAdditives(user_id: number, productId: number, appName: string, flagName: string, label_image: any[], ingredients: string[], addIngredient: string, callback: Function): Promise<any> {
    try {
      let error = false;
      let ingredientsSpace = ingredients.map(str => str.replace(/\s+/g, ''));

      const findProduct = await this.product.findOne({
        where: {
          [Op.and]: [
            {
              id: productId,
              user_id,
              status: 1,
            },
          ],
        },
        attributes: ["id", "product_category_id", "food_category_id"],
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        if (label_image.length > 0 && addIngredient === "false") {
          await this.productLabelImagePathUpdate(
            productId,
            label_image[0].label_image_path
          );
        } else if (addIngredient === "false") {
          await this.productLabelImagePathUpdate(productId, "");
        }

        if (addIngredient === "false") {
          const FindExistingProductAdditivesByProductId =
            await this.findProductAdditivesByProductId(productId);
          if (FindExistingProductAdditivesByProductId.length > 0) {
            await this.updatePreviousProductAdditivesStatus(productId);
          }
        }
        await this.updateExistedProductAdditivesNamesStatus(
          productId,
          ingredients
        );
        const SearchedProductAdditives =
          await this.findBulkProductAdditivesUsingArray(productId, ingredients);
        let whereCondition;
        let whereSynonymsCondition;
        projectModel.getProjectSetting (appName, flagName, async (error: boolean, projectSetting: any, code: string) => {
          if (flagName && projectSetting[0].flag_value === 1) {

              whereCondition = {
                [Op.or]: [
                  {
                    name: { [Op.in]: ingredients, },
                  },{
                    name: { [Op.in]: ingredientsSpace, },
                  },
                  {
                    [Op.and]: [
                      {
                        [Op.or]: [
                          { is_ultraprocessed: 1, },
                          { is_animal_based: 1 },
                        ]
                      },
                      { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                  {
                    enumber: { [Op.in]: ingredients, },
                  },
                ],
              };
              whereSynonymsCondition = {
                [Op.or]: [
                  {
                    name: { [Op.in]: ingredients, },
                  },{
                    name: { [Op.in]: ingredientsSpace, },
                  },
                  {
                    [Op.and]: [{
                      [Op.or]: [
                        { '$additives.is_ultraprocessed$': 1, },
                        { '$additives.is_animal_based$': 1 },
                      ]
                    },
                    { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                ],
              };
            }
            if (!flagName || projectSetting[0].flag_value == 0) {

              whereCondition = {
                [Op.or]: [
                  {
                    [Op.and]: [
                      { product_category_id: findProduct.product_category_id, },
                      { food_category_id: findProduct.food_category_id },
                      { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                  {
                    [Op.and]: [
                      { product_category_id: findProduct.product_category_id, },
                      { food_category_id: findProduct.food_category_id },
                      { name: { [Op.in]: ingredientsSpace, }, },
                    ]
                  },
                  {
                    [Op.and]: [
                      {
                        [Op.or]: [
                          { is_ultraprocessed: 1, },
                          { is_animal_based: 1 },
                        ]
                      },
                      { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                  {
                    [Op.and]: [
                      { product_category_id: findProduct.product_category_id, },
                      { food_category_id: findProduct.food_category_id },
                      { enumber: { [Op.in]: ingredients, }, },
                    ]
                  },
                ],
              };
            
              whereSynonymsCondition = {
                [Op.or]: [
                  {
                    [Op.and]: [
                      { '$additives.product_category_id$': findProduct.product_category_id, },
                      { '$additives.food_category_id$': findProduct.food_category_id },
                      { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                  {
                    [Op.and]: [
                      { '$additives.product_category_id$': findProduct.product_category_id, },
                      { '$additives.food_category_id$': findProduct.food_category_id },
                      { name: { [Op.in]: ingredientsSpace, }, },
                    ]
                  },
                  {
                    [Op.and]: [{
                      [Op.or]:[
                        {'$additives.is_ultraprocessed$': 1, },
                        {'$additives.is_animal_based$': 1 },
                      ]
                    },
                    { name: { [Op.in]: ingredients, }, },
                    ]
                  },
                ],
              }
            }
            const SearchedAdditives = await this.additives.findAll({
            where: whereCondition,
            attributes: ["id", "name", "enumber"],
            logging: message => {
              console.log(message);
            }
          });
          const SearchedSynonyms = await this.additivesSynonyms.findAll({
            include: [{
              model: this.additives,
              as: 'additives',
              attributes: [],
              required: true
            }],
            where: whereSynonymsCondition,
            attributes: ["id", "name", "additive_id"],
          });
          let CheckNotSearchedAdditives: string[] = ingredients.filter(
            (req: string) =>
              !SearchedProductAdditives.some(
                (res: any) =>
                  req.toLowerCase() === res.additive_name.toLowerCase()
              )
          );
          if (CheckNotSearchedAdditives.length > 0) {
            let lowerCaseNames = CheckNotSearchedAdditives.map((obj: any) =>
              obj.toLowerCase()
            );
            let filterExistedNames = SearchedAdditives.map((obj: any) =>
              obj.name.toLowerCase());

            filterExistedNames.push(...SearchedAdditives.map((obj: any) =>
              obj.enumber && obj.enumber.toLowerCase()));

            let filterExistedSynonymNames = SearchedSynonyms.map((obj: any) =>
              obj.name.toLowerCase()
            );
            let filterNotExistedNames = lowerCaseNames
              .filter(
                (value: any) =>
                  !filterExistedNames.includes(value) &&
                  !filterExistedSynonymNames.includes(value)
              )
              .map((additive_name: any) => additive_name);
            let FilterExistSynonymInDatabase = SearchedSynonyms.filter(
              (obj: any) => lowerCaseNames.includes(obj.name.toLowerCase())
            ).map((obj: any) => ({
              user_product_id: productId,
              additive_name: obj.name,
              additive_id: obj.additive_id,
              status: 1,
            }));
            let FilterExistInDatabse = SearchedAdditives.filter((obj: any) =>
              lowerCaseNames.includes(obj.name.toLowerCase()) ||
              (obj.enumber && lowerCaseNames.includes(obj.enumber.toLowerCase())
              )
            ).map((obj: any) => ({
              user_product_id: productId,
              additive_name: obj.name,
              additive_id: obj.id,
              status: 1,
            }));
            let FilterNotExistInDatabse = CheckNotSearchedAdditives.filter(
              (value: any) =>
                !filterExistedNames.includes(value.toLowerCase()) &&
                !filterExistedSynonymNames.includes(value.toLowerCase())
            ).map((additive_name: any) => ({
              user_product_id: productId,
              additive_name,
              additive_id: null,
              status: 1,
            }));
            let InsertBulkNotSearchedProductAdditives: any = [
              ...FilterExistInDatabse,
              ...FilterExistSynonymInDatabase,
              ...FilterNotExistInDatabse,
            ];
            const newUserProductAdditives = await this.productAdditives.bulkCreate(
              InsertBulkNotSearchedProductAdditives
            );
            const userProductAdditiveIds = newUserProductAdditives.filter(dd => dd.additive_id).map(obj => obj.additive_id);
            let getAdditiveReplacementData = [];
            if(userProductAdditiveIds.length){
              userProductAdditiveIds.forEach(async (obj: number) => {
                const requestBody = {body: {}}
                getAdditiveReplacementData = await additiveReplacementModel.getAdditiveReplacementGroupDetails(obj, requestBody, function (error: boolean, code: string, data: any) {
                  if (error) {
                      return [];
                  } else {
                      return data.rowList || [];
                  }
              });
              if(getAdditiveReplacementData.length){
                getAdditiveReplacementData.forEach(async (obj) => {
                  await this.createReplacementGroupFromFA(productId, user_id, obj.data);
                })
              }
            })
          }
            const SearchedProductAdditivesFromAdditives =
              await this.findBulkProductAdditivesUsingArray(productId, [
                ...filterExistedNames,
                ...filterExistedSynonymNames,
              ]);
            const NotSearchedProductAdditives =
              await this.findBulkProductAdditivesUsingArray(
                productId,
                filterNotExistedNames
              );
            const searchedProductAdditives: any =
              SearchedProductAdditives.length > 0
                ? [
                  ...SearchedProductAdditives,
                  ...SearchedProductAdditivesFromAdditives,
                ]
                : SearchedProductAdditivesFromAdditives;
            return callback(
              false,
              {
                SearchedProductAdditives: searchedProductAdditives,
                NotSearchedProductAdditives,
              },
              "PRODUCT0021"
            );
          } else {
            return callback(
              false,
              { SearchedProductAdditives, NotSearchedProductAdditives: [] },
              "PRODUCT0021"
            );
          }
        });
      }
        
    } catch (error) {
        console.log(error)
        createLog(error, 'searchAndAddBulkProductAdditives', {
          "userId": user_id, "productId": productId,
          "label_image": label_image,
          "ingredients": ingredients,
          "addIngredient": addIngredient
        }, "productsModel");

        return callback(true, null, "GEN0004");
    }
  }

  public async editProductAdditive(
    user_id: number,
    appName,
    flagName,
    productAdditive: any,
    callback: Function
  ): Promise<any> {
    try {
      await this.deleteProductAdditive(
        user_id,
        productAdditive.user_product_id,
        productAdditive.id
      );
      await this.searchAndAddBulkProductAdditives(
        user_id,
        productAdditive.user_product_id,
        appName,
        flagName,
        [],
        [productAdditive.additive_name],
        "true",
        function (error: boolean, data: any, code: string) {
          if (error) {
            return callback(true, null, "GEN0004");
          } else {
            return callback(false, data, "PRODUCT0022");
          }
        }
      );
    } catch (error) {
      createLog(error, 'editProductAdditive', {
        "userId": user_id, "productAdditive": productAdditive,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteProductAdditive(
    user_id: number,
    productId: number,
    productAdditiveId: number,
    callback?: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.and]: [
            {
              id: productId,
              user_id,
              status: 1,
            },
          ],
        },
      });
      const findProductAdditive = await this.productAdditives.findOne({
        where: {
          [Op.and]: [
            { id: productAdditiveId, user_product_id: productId, status: 1 },
          ],
        },
      });

      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else if (!findProductAdditive) {
        error = !findProductAdditive;
        return callback(error, null, "PRODUCT0038");
      } else {
        await this.productAdditives.destroy(         
          {
            where: { [Op.and]: [{ id: productAdditiveId,user_product_id: productId}] },
          }
        );
        return callback && callback(false, null, "PRODUCT0023");
      }
    } catch (error) {
      createLog(error, 'deleteProductAdditive', {
        "userId": user_id, "productAdditiveId": productAdditiveId, "productId": productId
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateDefaultImage(
    user_id: number,
    productId: number,
    imageId: number,
    callback: Function
  ) {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.and]: [
            {
              id: productId,
              user_id,
              status: 1,
            },
          ],
        },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        await this.productPhoto.update(
          { default_image: false },
          {
            where: {
              [Op.and]: [
                {
                  id: {
                    [Op.not]: imageId,
                  },
                  user_product_id: productId,
                  status: 1,
                },
              ],
            },
          }
        );
        await this.productPhoto.update(
          { default_image: true },
          {
            where: {
              [Op.and]: [
                {
                  id: imageId,
                  user_product_id: productId,
                  status: 1,
                },
              ],
            },
          }
        );
        return callback(false, null, "PRODUCT0024");
      }
    } catch (error) {
      createLog(error, 'deleteProductAdditive', {
        "userId": user_id, "imageId": imageId, "productId": productId,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateStatusForCompleteProduct(
    productId: number,
    user_id: number,
    callback: Function
  ) {
    try {
      const presentDateTime = new Date();
      let error = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.and]: [
            {
              id: productId,
              user_id,
              status: 1,
            },
          ],
        },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, "PRODUCT0007");
      } else {
        await this.product.update(
          { completed_at: presentDateTime, completed_by: user_id },
          {
            where: {
              [Op.and]: [
                {
                  id: productId,
                  user_id,
                  status: 1,
                },
              ],
            },
          }
        );
        return callback(false, "PRODUCT0025");
      }
    } catch (error) {
      createLog(error, 'updateStatusForCompleteProduct', {
        "userId": user_id, "productId": productId,
      }, "productsModel");
      return callback(true, "GEN0004");
    }
  }

  public async addShareProduct(
    user_id: number,
    productId: number,
    encryptedProductId: string,
    emailsArray: string[],
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        const SharedWith = await this.sharedProduct.findAll({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                status: 1,
              },
            ],
          },
        });
        const UserData = await this.users.findAll({
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.ne]: user_id,
                },
                email: {
                  [Op.in]: emailsArray,
                },
                status: 1,
              },
            ],
          },
        });
        const loggedInUserData = await this.users.findOne({
          where: { id: user_id, status: 1 },
        });
        const FilterEmailNotExistInDatabse: string[] = emailsArray.filter(
          (req: string) =>
            !UserData.some(
              (res: any) => req.toLowerCase() === res.email.toLowerCase()
            )
        );
        const filterExistedUserId = SharedWith.map(
          (obj: any) => obj.shared_with
        );
        const filterExistedEmails = UserData.filter((obj: any) =>
          filterExistedUserId.includes(obj.id)
        ).map((obj: any) => obj.email);
        const FilterEmailSharedWith = UserData.filter(
          (obj: any) => !filterExistedUserId.includes(obj.id)
        ).map((obj: any) => obj);
        const FilterEmailsExistInDatabse = UserData.filter(
          (obj: any) => !filterExistedUserId.includes(obj.id)
        ).map((obj: any) => ({
          user_product_id: productId,
          shared_with: obj.id,
          status: 1,
        }));
        let userName: string =
          loggedInUserData.first_name + " " + loggedInUserData.last_name;
        let emailSharedWithInRes = FilterEmailSharedWith.map(
          (obj: any) => obj.email
        );
        let templateKeys: { [key: string]: any } = {
          SENDERNAME: userName,
          SHAREDPRODUCTLINK: `${
            process.env.FE_APP_NAME +
            process.env.FE_PRODUCT_DETAIL_URL +
            encryptedProductId
          }`,
        };

        let subjectKeys: { [key: string]: any } = {};

        if (FilterEmailsExistInDatabse.length > 0) {
          FilterEmailSharedWith.map((to: any) => {
            templateKeys["NAME"] = to.first_name + " " + to.last_name;
            emailTemplate.sendEmailTemplate(
              process.env.CREATE_SHARED_USER_EMAIL_TEMPLATE_ID,
              to.email,
              subjectKeys,
              templateKeys,
              (err) => {}
            );
          });
          await this.sharedProduct.bulkCreate(FilterEmailsExistInDatabse);
          return callback(
            false,
            {
              EmailSharedWith: emailSharedWithInRes,
              EmailAlreadySharedWith: filterExistedEmails,
              EmailNotExisted: FilterEmailNotExistInDatabse,
            },
            "PRODUCT0027"
          );
        } else {
          return callback(
            false,
            {
              EmailSharedWith: emailSharedWithInRes,
              EmailAlreadySharedWith: filterExistedEmails,
              EmailNotExisted: FilterEmailNotExistInDatabse,
            },
            "PRODUCT0027"
          );
        }
      }
    } catch (error) {
      createLog(error, 'addShareProduct', {
        "userId": user_id, "productId": productId, "encryptedProductId": encryptedProductId,
        "emailsArray": emailsArray
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getSharedProductsList(
    user_id: number,
    keyword: string,
    page: number,
    size: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      const offset =
        page > 1
          ? (page - 1) * limit
          : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
      const queryCheck = {
        where: {
          [Op.and]: [
            {
              shared_with: user_id,
              status: 1,
            },
          ],
        },
        include: [
          {
            model: this.product,
            as: "userProducts",
            where: {
              status: 1,
              ...(keyword
                ? { product_name: { [Op.like]: `%${keyword}%` } }
                : {}),
            },
            required: true,
            include: [
              {
                model: this.users,
                as: "product_users",
                where: {
                  status: 1,
                },
                required: true,
                attributes: [
                  ["id", "id"],
                  ["email", "email"],
                  ["first_name", "first_name"],
                  ["last_name", "last_name"],
                  "status",
                ],
              },
              {
                model: this.productPhoto,
                as: "product_photos",
                required: false,
                where: {
                  status: 1,
                },
              },
            ],
          },
        ],
        distinct: true,
        order: [
          ["id", "DESC"],
          ["userProducts", "product_photos", "default_image", "DESC"],
        ],
        limit,
        offset,
      };
      let sharedProductsData = await this.sharedProduct.findAndCountAll(
        queryCheck
      );
      sharedProductsData = JSON.parse(JSON.stringify(sharedProductsData));
      if (sharedProductsData === null) {
        check = true;
      }
      return callback(check, sharedProductsData, "PRODUCT0028");
    } catch (error) {
      createLog(error, 'getSharedProductsList', {
        "userId": user_id, "keyword": keyword
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getEmailsProductAlreadyShareWithList(
    user_id: number,
    productId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        let ProductAlreadySharedWithEmailsData =
          await this.sharedProduct.findAll({
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  status: 1,
                },
              ],
            },
            include: {
              model: this.users,
              where: { status: 1 },
              required: false,
            },
            order: [["id", "DESC"]],
          });
        ProductAlreadySharedWithEmailsData = JSON.parse(
          JSON.stringify(ProductAlreadySharedWithEmailsData)
        );

        return callback(
          false,
          ProductAlreadySharedWithEmailsData,
          "PRODUCT0029"
        );
      }
    } catch (error) {
      createLog(error, 'getEmailsProductAlreadyShareWithList', {
        "userId": user_id, "productId": productId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async RevokeEmailWithUserIdProductAlreadyShareWith(
    userId: number,
    productId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.sharedProduct.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              { shared_with: userId, user_product_id: productId, status: 1 },
            ],
          },
        }
      );
      return callback(false, {}, "PRODUCT0030");
    } catch (error) {
      createLog(error, 'RevokeEmailWithUserIdProductAlreadyShareWith', {
        "userId": userId, "productId": productId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async SearchProductReplacements(
    user_id: number,
    productId: number,
    additivesId: number[],
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let allFunctionalityArr = []
      let allPlantPartsArr = []
      let allFormsArr = []
      let allProductAdditiveArr = []
      let allProductAdditiveReplacementArr = []
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        
        const FindAdditivesPlantsReplacements =
          await this.additivesPlantReplacements.findAndCountAll({
            where: { additive_id: { [Op.in]: additivesId } },
            attributes: ["id", "additive_id","plant_functionality_id"],
            include: [
              {
                model: this.plantsExtraction,
                attributes: ["id", "plant_id","plant_part_id","form_id","status"],
                as: "plantExtractions",
                where: {
                  status: 1,
                },
                required: true,
              },
            ],
            distinct: true,
            order: [
              ["plant_extraction_id", "DESC"],
            ],
          }).catch(err => console.log(err))

          const allPlantParts = await this.plantsParts.findAll({
            attributes: ["id","name"],
            where: {status:1}
          })
          const allForms = await this.forms.findAll({
            attributes: ["id","name"],
            where: {status:1}
          })
          const allFunctionality = await this.functionalities.findAll({
            attributes:  ["id","name"],
          }).catch(err => console.log(err))
          const productAdditive = await this.productAdditives.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additive_name",
              "additive_id",
              "status",
            ],
            required: true,
            include: [
              {
                model: this.additives,
                attributes: ["id", "name","functionality_id"],
                required: true,
              },
            ],
          })

          const productAdditiveReplacements = await this.productAdditiveReplacements.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additives_plant_replacement_id",
              "status",
            ],
          })
          
          allPlantPartsArr = JSON.parse(JSON.stringify(allPlantParts))
          allFormsArr = JSON.parse(JSON.stringify(allForms))
          allProductAdditiveArr= JSON.parse(JSON.stringify(productAdditive))
          allProductAdditiveReplacementArr=JSON.parse(JSON.stringify(productAdditiveReplacements))

          let dataArr = []
          let functionalityIds = []
          let plantIds = []
          let FindAdditivesPlantsReplacements2 = []
          let allPlantsArr = []
          let allPlantphysicoArr = []
          let allplantsOrganolepticArr = []
          if (FindAdditivesPlantsReplacements) {
            FindAdditivesPlantsReplacements.rows.forEach( data => {
              dataArr =  JSON.parse(JSON.stringify(data))
              plantIds.push(dataArr["plantExtractions"]["plant_id"])
              functionalityIds.push(dataArr["plant_functionality_id"])
            })
         

          const allPlants = await this.plants.findAll({
            attributes: [
              ["id", "plant_id"],
              ["name", "plant_name"],
              ["geo_area", "geo_area"],
            ],
            include: [
              {
                model: this.plantsImages,
                as: "plantImages",
                attributes: [
                  "id",
                  "plant_id",
                  "file_name",
                  "file_path",
                  "default",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: false,
              },
            ],
            where: { id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err)) 
          const allPlantphysico = await this.plantsPhysico.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err))
          
          const allplantsOrganoleptic = await this.plantsOrganoleptic.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err));
          allFunctionalityArr = JSON.parse(JSON.stringify(allFunctionality))
          allPlantsArr = JSON.parse(JSON.stringify(allPlants))
          allPlantphysicoArr = JSON.parse(JSON.stringify(allPlantphysico))
          allplantsOrganolepticArr = JSON.parse(JSON.stringify(allplantsOrganoleptic))
          FindAdditivesPlantsReplacements.rows.forEach( data => {
            dataArr =  JSON.parse(JSON.stringify(data))
            if(dataArr["additive_id"] && allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])){
              dataArr["productAdditive"] = allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])
            }
            if(dataArr["id"] && allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])){
              dataArr["productAdditiveReplacements"] = allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])
            }
            if(dataArr["productAdditive"] && dataArr["productAdditive"]["additive"] && dataArr["productAdditive"]["additive"]["functionality_id"]  && allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"])){
              dataArr["functionality_name"] = allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"]).name
            }
            if(dataArr["plantExtractions"]["form_id"]){
              dataArr["plants_form_name"] = allFormsArr.find(e => e.id === dataArr["plantExtractions"]["form_id"]).name
            }
            if(dataArr["plantExtractions"]["plant_part_id"]){
              dataArr["plant_part_name"] = allPlantPartsArr.find(e => e.id === dataArr["plantExtractions"]["plant_part_id"]).name
            }
            
            if(dataArr["plantExtractions"]["plant_id"]){
              dataArr["plant"] = allPlantsArr.find(e => e.plant_id === dataArr["plantExtractions"]["plant_id"])

              if(allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])){
                dataArr["plantPhysicochemicalProperties"] = allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
              if(allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["plant_id"])){
                dataArr["plantOrganolepticSensoryProperties"] = allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
            }
            FindAdditivesPlantsReplacements2.push(dataArr);
          })
        }
        return callback(false, {count: FindAdditivesPlantsReplacements2.length, rows: FindAdditivesPlantsReplacements2}, "PRODUCT0032");
      }
    } catch (error) {
      createLog(error, 'SearchProductReplacements', {
        "userId": user_id, "productId": productId, "additivesId": additivesId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async AddProductReplacementToList(
    user_id: number,
    productId: number,
    additivePlantReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let productAdditiveReplacementData: any, data: any;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      const findAdditivePlantReplacement =
        await this.additivesPlantReplacements.findOne({
          where: { id: additivePlantReplacementId },
        });
      const findDuplicateResult =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                additives_plant_replacement_id: additivePlantReplacementId,
                status: 1,
              },
            ],
          },
        });
      if (!findProduct) {
        error = !findProduct;
      } else if (!findAdditivePlantReplacement) {
        error = !findAdditivePlantReplacement;
      } else if (findDuplicateResult) {
        await this.productAdditiveReplacements.update(
          { status: 1 },
          {
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  additives_plant_replacement_id: additivePlantReplacementId,
                  status: 0,
                },
              ],
            },
          }
        );
        productAdditiveReplacementData =
          await this.productAdditiveReplacements.findOne({
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  additives_plant_replacement_id: additivePlantReplacementId,
                  status: 1,
                },
              ],
            },
          });
      } else {
        productAdditiveReplacementData =
          await this.productAdditiveReplacements.create({
            user_product_id: productId,
            additives_plant_replacement_id: additivePlantReplacementId,
          });
      }
      if (productAdditiveReplacementData) {
        data = {
          id: productAdditiveReplacementData.id,
          user_product_id: productAdditiveReplacementData.user_product_id,
          additives_plant_replacement_id:
            productAdditiveReplacementData.additives_plant_replacement_id,
          status: productAdditiveReplacementData.status,
        };
      }
      return callback(
        error,
        data,
        !findProduct && !findAdditivePlantReplacement
          ? "PRODUCT0005"
          : !findProduct
          ? "PRODUCT0007"
          : !findAdditivePlantReplacement
          ? "PRODUCT0004"
          : findDuplicateResult
          ? "PRODUCT0006"
          : "PRODUCT0033"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementToList', {
        "userId": user_id, "productId": productId, "additivePlantReplacementId": additivePlantReplacementId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getPopularProductsList(
    productIds: Array<number>,
    callback: Function
  ) {
    try {
      let popularProductsData = await this.product.findAll({
        where: {
          id: productIds,
          status: 1,
        },
        include: [
          {
            model: this.productPhoto,
            as: "product_photos",
            required: false,
            where: {
              status: 1,
            },
          },
        ],
        order: [
          ["id", "DESC"],
          ["product_photos", "default_image", "DESC"],
        ],
      });
      popularProductsData = JSON.parse(JSON.stringify(popularProductsData));
      return callback(false, popularProductsData, "PRODUCT0031");
    } catch (error) {
      createLog(error, 'getPopularProductsList', { "productIds": productIds }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteProductReplacement(
    user_id: number,
    productId: number,
    productReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      const findProductAdditiveReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: productReplacementId,
                user_product_id: productId,
                status: 1,
              },
            ],
          },
        });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else if (!findProductAdditiveReplacement) {
        error = !findProductAdditiveReplacement;
        return callback(error, null, "PRODUCT0037");
      } else {
        const deleteWhereObj = {
          user_product_id: productId,
          id: productReplacementId,
          status: 1,
        };
        await this.productAdditiveReplacements.update(
          { status: 0 },
          {
            where: deleteWhereObj,
          }
        );
        return callback(false, null, "PRODUCT0034");
      }
    } catch (error) {
      createLog(error, 'deleteProductReplacement', { "userId": user_id, "productId": productId, "productReplacementId":productReplacementId }, "productsModel");

      return callback(true, null, "GEN0004");
    }
  }

  public async AddProductReplacementLog(replacementLogData: any, callback: Function): Promise<any> {
    try {
      let error = false;
      let productReplacementLogObj: any = {};
      const findProductAdditivesReplacement = 
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.productAdditiveReplacementId,
                user_product_id: replacementLogData.productId,
                status: 1,
              },
            ],
          },
        });
      const findProductReplacementLog =
        await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: replacementLogData.productId,
                user_product_additive_replacement_id:
                  replacementLogData.productAdditiveReplacementId,
                status: replacementLogData.status,
              },
            ],
          },
        });
      if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else if (findProductReplacementLog) {
        error = true;
      } else {
        productReplacementLogObj = await this.productReplacementLogs.create({
          user_product_id: replacementLogData.productId,
          user_product_additive_replacement_id:
            replacementLogData.productAdditiveReplacementId,
          comment: replacementLogData.comment,
          status: replacementLogData.status,
        });
      }
      return callback(
        error,
        productReplacementLogObj,
        !findProductAdditivesReplacement
          ? "PRODUCT0037"
          : findProductReplacementLog
          ? "PRODUCT0006"
          : "PRODUCT0036"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementLog', { "replacementLogData": replacementLogData }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveDataForFilesAndTags(
    replacementLogId: number,
    files: Array<any>,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductReplacement(files);
        await this.saveTagsForProductReplacement(
          replacementLogId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0) {
          await this.saveTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0036");
        }
      }
    } catch (error) {
      createLog(error, 'saveDataForFilesAndTags', {
        "replacementLogId": replacementLogId, "files": files,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForProductReplacement(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductReplacement', {
        "files": files,
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async saveTagsForProductReplacement(
    replacementLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      const findLogTag = await this.productReplacementLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_log_id: replacementLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_log_id: replacementLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveTagsForProductReplacement', {
        "replacementLogId": replacementLogId, "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getProductReplacementLogDetail(
    productId: number,
    productAdditiveReplacementId: number,
    productReplacementLogId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let getProductReplacementData: any;
      const findProductAdditivesReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: productAdditiveReplacementId,
                user_product_id: productId,
                status: 1,
              },
            ],
          },
        });
      if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else {
        getProductReplacementData = await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: productReplacementLogId,
                user_product_id: productId,
                user_product_additive_replacement_id:
                  productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
          include: [
            {
              model: this.productReplacementLogsFiles,
              as: "productReplacementLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productReplacementLogsTags,
              as: "productReplacementLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        });
        if (!getProductReplacementData) {
          error = !getProductReplacementData;
        }
      }
      return callback(
        error,
        getProductReplacementData,
        !getProductReplacementData
          ? "PRODUCT0035"
          : !findProductAdditivesReplacement
          ? "PRODUCT0037"
          : "PRODUCT0039"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementLogDetail', {
        "productId": productId,
        "productAdditiveReplacementId": productAdditiveReplacementId,
        "productReplacementLogId": productReplacementLogId,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateProductReplacementLog(
    replacementLogData: any,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let updateProductReplacementLogObj: any = {};
      const findProductReplacementLog =
        await this.productReplacementLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.id,
                user_product_id: replacementLogData.productId,
                user_product_additive_replacement_id:
                  replacementLogData.productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
        });
      const findProductAdditivesReplacement =
        await this.productAdditiveReplacements.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementLogData.productAdditiveReplacementId,
                user_product_id: replacementLogData.productId,
                status: 1,
              },
            ],
          },
        });
      if (!findProductReplacementLog) {
        error = !findProductReplacementLog;
      } else if (!findProductAdditivesReplacement) {
        error = !findProductAdditivesReplacement;
      } else {
        let productreplacementLogDataObj: { [k: string]: any } = {};

        if (replacementLogData.comment) {
          productreplacementLogDataObj.comment = replacementLogData.comment;
        }
        updateProductReplacementLogObj =
          await this.productReplacementLogs.update(
            productreplacementLogDataObj,
            {
              where: {
                [Op.and]: [
                  {
                    id: replacementLogData.id,
                    user_product_id: replacementLogData.productId,
                    user_product_additive_replacement_id:
                      replacementLogData.productAdditiveReplacementId,
                    status: 1,
                  },
                ],
              },
            }
          );
      }
      return callback(
        error,
        updateProductReplacementLogObj,
        !findProductReplacementLog
          ? "PRODUCT0035"
          : !findProductAdditivesReplacement
          ? "PRODUCT0037"
          : "PRODUCT0040"
      );
    } catch (error) {
      createLog(error, 'updateProductReplacementLog', {
        "replacementLogData": replacementLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateDataForFilesAndTags(
    replacementLogId: number,
    files: Array<any>,
    tags: string[],
    fileIds: number[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductReplacement(files);
        await this.deleteProductReplacementFilesOnUpdate(
          replacementLogId,
          fileIds
        );
        await this.updateTagsForProductReplacement(
          replacementLogId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            fileIds
          );
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            fileIds
          );
          await this.updateFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            fileIds
          );
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductReplacement(files);
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductReplacement(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length > 0) {
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementLogId && tags.length === 0) {
          await this.updateTagsForProductReplacement(
            replacementLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (fileIds.length > 0) {
          await this.deleteProductReplacementFilesOnUpdate(
            replacementLogId,
            fileIds,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0040");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForFilesAndTags', {
        "replacementLogId": replacementLogId,
        "files": files,
        "tags": tags,
        "fileIds": fileIds
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForProductReplacement(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductReplacement', { "files": files, }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateTagsForProductReplacement(
    replacementLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_replacement_log_id: replacementLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productReplacementLogsTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_replacement_log_id: replacementLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productReplacementLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_log_id: replacementLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_log_id: replacementLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'updateTagsForProductReplacement', { "replacementLogId": replacementLogId, "tags":tags }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  public async deleteProductReplacementFilesOnUpdate(
    replacementLogId: number,
    fileIds: number[],
    callback?: Function
  ): Promise<any> {
    try {
      await this.productReplacementLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_replacement_log_id: replacementLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0040");
    } catch (error) {
      createLog(error, 'deleteProductReplacementFilesOnUpdate', { "replacementLogId": replacementLogId, "fileIds":fileIds }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async getProductReplacementDetail(
    user_id: number,
    productId: number,
    additivePlantReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let productAdditivePlantReplacementDetail: any;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      const findAdditivePlantReplacement =
        await this.additivesPlantReplacements.findOne({
          where: { id: additivePlantReplacementId },
        });
      if (!findProduct) {
        error = !findProduct;
      } else if (!findAdditivePlantReplacement) {
        error = !findAdditivePlantReplacement;
      } else {
        productAdditivePlantReplacementDetail =
          await this.additivesPlantReplacements.findOne({
            where: { id: additivePlantReplacementId },
            attributes: [
              "id",
              "additive_id",
              "plant_extraction_id",
              "plant_functionality_id",
            ],
            include: [
              {
                model: this.plantsFunctionalities,
                as: "plantFunctionality",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "functionality_id",
                  "plant_sub_part",
                  "source",
                  "source_link",
                  "edible_parts",
                  ["comment", "additionalInfo"],
                  ["bio_active_compounds", "bioActiveCompounds"],
                  ["explanation", "functionalityJustification"],
                  "status",
                ],
                required: false,
                include: [
                  {
                    model: this.functionalities,
                    as: "functionality",
                    attributes: [
                      ["id", "functionality_id"],
                      ["name", "functionality_name"],
                      ["description", "functionality_desc"],
                      ["status", "functionality_status"],
                    ],
                    required: false,
                  },
                ],
              },
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "form_id",
                  "preparation",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: true,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [
                      ["id", "plant_id"],
                      ["name", "plant_name"],
                      ["scientific_name", "plant_scientific_name"],
                      ["family", "plant_family_name"],
                      ["species", "plant_species_name"],
                      ["genus", "plant_genus_name"],
                    ],
                    required: true,
                    include: [
                      {
                        model: this.plantsImages,
                        as: "plantImages",
                        attributes: [
                          "id",
                          "plant_id",
                          "file_name",
                          "file_path",
                          "default",
                          "status",
                          "created_at",
                          "updated_at",
                        ],
                        where: {
                          status: 1,
                        },
                        required: false,
                      },
                    ],
                  },
                  {
                    model: this.plantsParts,
                    as: "plantParts",
                    attributes: [["name", "plants_part_name"]],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.forms,
                    as: "plantForms",
                    attributes: ["id", "name", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.plantsNutrional,
                    as: "plantNutrionalProperties",
                    attributes: [
                      "calories",
                      "proteins",
                      "net_carbohydrates",
                      "free_sugars",
                      "sodium",
                      "total_fats",
                      "saturated_fats",
                      "mono_insaturated_fats",
                      "poly_insaturated_fats",
                      "trans_fats",
                      "cholesterol",
                      "total_fiber",
                      "soluble_fiber",
                      "insoluble_fiber",
                      "vitamins",
                      "minerals",
                    ],
                    required: false,
                  },
                  {
                    model: this.plantsPhysico,
                    as: "plantPhysicochemicalProperties",
                    attributes: [
                      "melting_freezing_point",
                      "boiling_point",
                      "pka",
                      "ph_maximum_concentration",
                      "ec",
                      "moisture",
                      "coefficent_of_expansion",
                      "porosity",
                      "density",
                      "flammability",
                      "thermal_stability",
                      "viscosity",
                      "gelification_emulsification",
                      "crystallization",
                      "adhesive_strength",
                      "cohesive_strength",
                      "leavening_power",
                      "mic_mlc_microbial",
                      "oxidation",
                      "compressive_strength",
                      "tensile_strength",
                      "shear_resistance",
                      "impact",
                      "others",
                    ],
                    required: false,
                  },
                  {
                    model: this.plantsOrganoleptic,
                    as: "plantOrganolepticSensoryProperties",
                    attributes: [
                      "form_shape_size",
                      "taste_purge_trap",
                      "juiciness",
                      "greasiness",
                      "texture",
                      "hardness",
                      "plasticity",
                      "elasticity",
                      "smell",
                      "sound",
                      "color_appearance",
                    ],
                    required: false,
                  },
                ],
              },
            ],
          });
      }

      return callback(
        error,
        productAdditivePlantReplacementDetail
          ? productAdditivePlantReplacementDetail
          : null,
        !findProduct && !findAdditivePlantReplacement
          ? "PRODUCT0005"
          : !findProduct
          ? "PRODUCT0007"
          : !findAdditivePlantReplacement
          ? "PRODUCT0004"
          : "PRODUCT0041"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementDetail', {
        "userId": user_id,
        "productId": productId,
        "additivePlantReplacementId": additivePlantReplacementId
      }, "productsModel");

      return callback(true, null, "GEN0004");
    }
  }

  public async saveComment(commentObj, callback: Function): Promise<any> {
    try {
      const findProduct = await this.comment.findOne({
        where: {
          user_product_id: commentObj.user_product_id,
        },
      });
      if (!findProduct) {
        const commentData = await this.comment.create(commentObj);
        return callback(false, commentData, "PRODUCT0042");
      } else {
        const commentData = await this.comment.update(
          {
            comment: commentObj.comment,
          },
          {
            where: {
              user_product_id: commentObj.user_product_id,
            },
          }
        );
        if (commentData.includes(1)) {
          return callback(false, commentObj, "PRODUCT0042");
        } else {
          return callback(true, null, "PRODUCT0043");
        }
      }
    } catch (error) {
      createLog(error, 'saveComment', commentObj, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getUniqueReplacementLogTags(callback: Function): Promise<any> {
    try {
      const uniqueTags = await this.productReplacementLogsTags.findAll({
        where: { status: 1 },
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],
      });
      const tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
              return data.tag;
            })
          : [];
      return callback(false, tags, "PRODUCT0044");
    } catch (error) {
      createLog(error, 'getUniqueReplacementLogTags', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async createReplacementGroup(productId, userId, data, callback: Function): Promise<any> {
    try {
      //let error = true;

      if (!data.groupName) return callback(true, "PRODUCT0049", null);

      if (!productId) return callback(true, 'PRODUCT0005', null);

      let groupNameValidate = await this.additiveReplacementGroup.findAll({
        attributes: ["group_id"],
        where: {
          group_name: data.groupName,
          product_id: productId
        },
      }).catch(err => console.log(err));

      groupNameValidate = JSON.parse(JSON.stringify(groupNameValidate));

      if (groupNameValidate.length > 0) return callback(true, "PRODUCT0046", null);

      let replacementGroupArray = [];
      let replacementGroupDetailsData;
      let additiveReplacementGroupLog = null;

      if (data.groupData && typeof data.groupData === "object") {

        let additiveReplacementGroup = await this.additiveReplacementGroup.create(
          {
            product_id: productId,
            group_name: data.groupName,
            created_by: userId,
            updated_by: userId,
            is_from_FA : 0
          }
        ).catch(err => console.log(err))

        if (!additiveReplacementGroup) return callback(true, "PRODUCT0047", null);

        additiveReplacementGroupLog = await this.productReplacementGroupLogs.create(
          {
            user_product_id: productId,
            user_product_additive_replacement_group_id: additiveReplacementGroup.group_id,
            comment: data.comment,
            created_by: userId,
            updated_by: userId
          }
        ).catch(err => console.log(err))

        //if (!additiveReplacementGroupLog) return callback(true, "PRODUCT0088", null);

        Object.entries(data.groupData).forEach(([key, value]: any) => {
          let obj: { [k: string]: any } = {};
          obj = {
            group_id: additiveReplacementGroup.group_id,
            additives_plant_replacement_id: key,
            percentage: value.percent,
          };

          replacementGroupArray.push(obj);
        });

        replacementGroupDetailsData = await this.replacementGroupDetails.bulkCreate(replacementGroupArray);
               
        this.updateProductReplacementGroupAdditives(additiveReplacementGroup.group_id, data, function (err, data) {
          if (err) return callback(true, 'PRODUCT0052', null)
        })
      } else {
        return callback(true, "PRODUCT0050", null);
      }

      if (replacementGroupDetailsData.length > 0){
        return callback(false, "PRODUCT0045", {
          groupData: replacementGroupDetailsData,
          comment: additiveReplacementGroupLog?.comment,
        });
      }
        
    } catch (error) {
      createLog(error, 'createReplacementGroup', { "productId": productId, "data": data }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }


  public async updateReplacementGroup(groupId, userId, productId,  data, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!groupId) return callback(true, 'PRODUCT0005', null);

      let additiveReplacementGroup = await this.additiveReplacementGroup.findAll({
        attributes:["group_name"],
        where: {
          product_id: productId,
          group_id: groupId
        }
      }).catch(err => console.log(err))

      additiveReplacementGroup = JSON.parse(JSON.stringify(additiveReplacementGroup));

      if (additiveReplacementGroup.length == 0 ) return callback(true, 'PRODUCT0053', null);

      let replacementGroupDetails = await this.replacementGroupDetails.findAll({
        where: {
          group_id: groupId
        }
      }).catch(err => console.log(err))

      if (!replacementGroupDetails) return callback(true, 'PRODUCT0005', null);

      let checkIfGroupNameExists =  await this.additiveReplacementGroup.findAll({
        attributes:["group_name"],
        where: {
          group_name: data.groupName,
          product_id: productId,
          group_id: {
            [Op.ne]: groupId
          }
        },
      }).catch(err=> console.log(err))

      if (checkIfGroupNameExists.length > 0) return callback(true, "PRODUCT0046", null);

      let updateGroupName = await this.additiveReplacementGroup.update({
        group_name: data.groupName,
        updated_by: userId,
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      },
        {
          where: {
            product_id: productId,
            group_id: groupId,
          }
        }).catch(err => console.log(err))

      if (!updateGroupName) return callback(true, 'PRODUCT0052', null);

      let deleteExistingGroupDetails = await this.replacementGroupDetails.destroy({
        where: {
          group_id: groupId
        }
      });

      if (!deleteExistingGroupDetails) return callback(true, 'PRODUCT0052', null);

      let replacementGroupArray = [];

      if (data.groupData && typeof data.groupData === "object") {
        Object.entries(data.groupData).forEach(([key, value]: any) => {
          let obj: { [k: string]: any } = {};
          obj = {
            group_id: groupId,
            additives_plant_replacement_id: key,
            percentage: value.percent,
          };

          replacementGroupArray.push(obj);
        });

        let updatingGroupDetails = await this.replacementGroupDetails.bulkCreate(replacementGroupArray);



        let updatingGroupLogs = await this.productReplacementGroupLogs.update({
            comment: data.comment,
            created_by: userId,
            updated_by: userId
          },{
            where: {
              [Op.and]: [
                {
                  user_product_id: productId,
                  user_product_additive_replacement_group_id: groupId,
                  status:1
                },
              ],
            },
          }
          
        );

        updatingGroupLogs = await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_additive_replacement_group_id: groupId,
                status:1
              },
            ],
          },
        });
        this.updateProductReplacementGroupAdditives(groupId, data, function (err, data) {
          if (err) return callback(true, 'PRODUCT0052', null)
        })
        if (!updatingGroupDetails) return callback(true, 'PRODUCT0052', null);
        
        return callback(false, 'PRODUCT0051', {groupData : updatingGroupDetails,
        comment:  updatingGroupLogs?updatingGroupLogs.comment:null});

      } else {
        return callback(true, "PRODUCT0050", null);
      }

    } catch (error) {
      console.log(error)
      createLog(error, 'updateReplacementGroup', { "productId": productId, "data": data, "groupId":groupId}, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  public async deletePlantAdditiveReplacementGroup(groupId, productId, callback: Function): Promise<any> {
    try {
      
      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!groupId) return callback(true, 'PRODUCT0005', null);

      let  additiveReplacementGroup = await this.additiveReplacementGroup.findAll({
        attributes:["group_id"],
        where: {
          [Op.and]: {
            group_id: groupId,
            product_id: productId
          }
        }
      });

      if (!additiveReplacementGroup) return callback(true, 'PRODUCT0053', null);

      await this.replacementGroupDetails.destroy({
        where: {
          group_id: groupId
        }
      });

      
      await this.additiveReplacementGroup.destroy({
        where: {
          [Op.and]: {
            group_id: groupId,
            product_id: productId
          }
        }
      });

      await this.productReplacementGroupAdditives.destroy({
        where: {
          group_id: groupId,
        }
      });

      return callback(false, 'PRODUCT0054', 'Successfull');


    } catch (error) {
      createLog(error, 'deletePlantAdditiveReplacementGroup', { "productId": productId, "groupId":groupId}, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }

  public async getReplacementGroupsForProduct(productId, callback: Function): Promise<any> {
    try {

      let [replacementGroupList, metaData] = await db.query(
        "Select rg.group_id as groupId, rg.group_name as groupName, rg.is_from_FA as is_from_FA, p.name, rgd.additives_plant_replacement_id as additivesPlantReplacementId, rgd.percentage, rgl.comment from user_product_replacements_groups as rg join user_product_replacements_groups_details as rgd on rgd.group_id = rg.group_id join additives_plant_replacements apr on apr.id = rgd.additives_plant_replacement_id join plants_extractions as pe on pe.id = apr.plant_extraction_id join plants as p on p.id = pe.plant_id  left join user_product_replacement_group_logs as rgl on rgl.user_product_additive_replacement_group_id = rg.group_id  where product_id = " +
        productId + " order by rg.group_id ASC "
      );

      replacementGroupList = JSON.parse(JSON.stringify(replacementGroupList));

      let replacementGroupListOutput = [];
      let replacementGroupAdditiveIds = [];
      let replacementGroupAdditive;

      if (replacementGroupList.length > 0) {
        replacementGroupList.forEach((data: any) => {
          replacementGroupAdditiveIds.push(data.groupId)
        })

        replacementGroupAdditive = await this.productReplacementGroupAdditives.findAll({
          attributes: [
            ["group_id", "groupId"],
            ["additive_id", "additiveId"]
          ],
          where: {
            group_id: {
              [Op.in]: _.uniq(replacementGroupAdditiveIds)
            }
          },
        });

    }
    

      if (replacementGroupList.length > 0) {
        replacementGroupList.forEach((data: any) => {

          let index = replacementGroupListOutput.length > 0 && replacementGroupListOutput.findIndex(object => {
            return object.groupId == data.groupId;
          })

          if (Number.isInteger(index) && index !== -1) {
            replacementGroupListOutput[index].replacement += ", " + `${data.name}` + ` ${data.percentage}` + "%"
            replacementGroupListOutput[index].groupData.push(data);

          }
          else {
            let obj: { [k: string]: any } = {};
            let groupData = [data];
            replacementGroupAdditive = JSON.parse(JSON.stringify(replacementGroupAdditive));
            obj = {
              groupName: data.groupName,
              groupId: data.groupId,
              replacement: `${data.name} ` + `${data.percentage} ` + "%",
              groupData: groupData,
              comment: data.comment,
              is_from_FA : data.is_from_FA,
              additives: replacementGroupAdditive.map(obj => {
                if (obj.groupId == data.groupId) {
                  return obj.additiveId
                }
              }).filter((item => !!item))
            }

            replacementGroupListOutput.push(obj);
          }

        })
      }

      return callback(false, 'PRODUCT0041', replacementGroupListOutput);

    } catch (error) {
      createLog(error, 'getReplacementGroupsForProduct', { "productId": productId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }


  public async AddProductReplacementGroupLog(replacementGroupLogData: any, userId :number, callback: Function): Promise<any> {
    try {
      let error = false;
      let productReplacementGroupLogObj: any = {};
      
      const productReplacementGroup = await this.additiveReplacementGroup.findOne({
        attributes: ["group_id"],
        where: {
          group_id: replacementGroupLogData.productReplacementGroupId,
          product_id: replacementGroupLogData.productId,
        },
      }).catch(err => console.log(err));

      const productReplacementGroupLog =
        await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: replacementGroupLogData.productId,
                user_product_additive_replacement_group_id: replacementGroupLogData.productReplacementGroupId,
                status: replacementGroupLogData.status,
              },
            ],
          },
        });
      if (!productReplacementGroup) {
        error = !productReplacementGroup;
      } else if (productReplacementGroupLog) {
        error = true;
      } else {
        productReplacementGroupLogObj = await this.productReplacementGroupLogs.create({
          user_product_id: replacementGroupLogData.productId,
          user_product_additive_replacement_group_id: replacementGroupLogData.productReplacementGroupId,
          comment: replacementGroupLogData.comment,
          status: replacementGroupLogData.status,
          created_by: userId,
          updated_by: userId
        });
      }
      return callback(
        error,
        productReplacementGroupLogObj,
        !productReplacementGroup
          ? "PRODUCT0062"
          : productReplacementGroupLog
          ? "PRODUCT0006"
          : "PRODUCT0061"
      );
    } catch (error) {
      createLog(error, 'AddProductReplacementGroupLog', {
        "replacementGroupLogData": replacementGroupLogData
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveDataForReplacementGroupFilesAndTags(replacementGroupLogId: number, files: Array<any>, tags: string[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductReplacementGroup(files);
        await this.saveTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.saveTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0036");
        }
      }
    } catch (error) {
      createLog(error, 'saveDataForReplacementGroupFilesAndTags', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForProductReplacementGroup(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductReplacementGroup', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async saveTagsForProductReplacementGroup(replacementGroupLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      const findLogTag = await this.productReplacementGroupLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_group_log_id: replacementGroupLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_group_log_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementGroupLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0036");
    } catch (error) {
      createLog(error, 'saveTagsForProductReplacementGroup', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getProductReplacementGroupLogDetail(productId: number, productAdditiveReplacementGroupId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let getProductReplacementGroupData: any;

      const productReplacementGroup =
        await this.additiveReplacementGroup.findOne({
          attributes: ["group_id"],
          where: {
            [Op.and]: [
              {
                group_id: productAdditiveReplacementGroupId,
                product_id: productId,
              },
            ],
          },
        }).catch(err=> console.log(err))

     if (!productReplacementGroup) {
        error = !productReplacementGroup;
      } else {

        getProductReplacementGroupData = await this.productReplacementGroupLogs.findOne({
          attributes: [
            "id",
            ["user_product_id", "userProductId"],
            ["user_product_additive_replacement_group_id", "userProductReplacementGroupId"],
            "comment",
            "status",
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
          ], 
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_additive_replacement_group_id:
                productAdditiveReplacementGroupId,
                status: 1,
              },
            ],
          },
          include: [
            {
              model: this.productReplacementGroupLogsFiles,
              as: "productReplacementGroupLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productReplacementGroupLogsTags,
              as: "productReplacementGroupLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        }).catch(err=> console.log(err))

      }
      return callback(
        error,
        getProductReplacementGroupData,
        !productReplacementGroup
          ? "PRODUCT0053"
          : "PRODUCT0057"
      );
    } catch (error) {
      createLog(error, 'getProductReplacementGroupLogDetail', {
        "productId": productId,
        "productAdditiveReplacementGroupId": productAdditiveReplacementGroupId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async updateProductReplacementGroupLog(replacementGroupLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let updateProductReplacementGroupLogObj: any = {};

      const findProductReplacementGroupLog =
        await this.productReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.id,
                user_product_id: replacementGroupLogData.productId,
                user_product_additive_replacement_group_id:
                replacementGroupLogData.productAdditiveReplacementId,
                status: 1,
              },
            ],
          },
        });

      const findPlantAdditivesReplacementGroup =
        await this.additiveReplacementGroup.findOne({
          attributes: ["group_id"],
          where: {
            [Op.and]: [
              {
                group_id: replacementGroupLogData.productAdditiveReplacementId,
                product_id: replacementGroupLogData.productId,
              },
            ],
          },
        }).catch(err => console.log(err))
      if (!findProductReplacementGroupLog) {
        error = !findProductReplacementGroupLog;
      } else if (!findPlantAdditivesReplacementGroup) {
        error = !findPlantAdditivesReplacementGroup;
      } else {
        let productreplacementGroupLogDataObj: { [k: string]: any } = {};

        if (replacementGroupLogData.comment) {
          productreplacementGroupLogDataObj.comment = replacementGroupLogData.comment;
        }
        updateProductReplacementGroupLogObj =
          await this.productReplacementGroupLogs.update({
            productreplacementGroupLogDataObj,
            updated_by: userId,
            updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
          },
            
            {
              where: {
                [Op.and]: [
                  {
                    id: replacementGroupLogData.id,
                    user_product_id: replacementGroupLogData.productId,
                    user_product_additive_replacement_group_id:
                    replacementGroupLogData.productAdditiveReplacementId,
                    status: 1,
                  },
                ],
              },
            }
          );
      }
      return callback(
        error,
        updateProductReplacementGroupLogObj,
        !findProductReplacementGroupLog
          ? "PRODUCT0035"
          : !findPlantAdditivesReplacementGroup
          ? "PRODUCT0059"
          : "PRODUCT0058"
      );
    } catch (error) {
      createLog(error, 'updateProductReplacementGroupLog', {
        "replacementGroupLogData": replacementGroupLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateDataForReplacementGroupFilesAndTags(replacementGroupLogId: number, files: Array<any>, tags: string[], fileIds: number[],callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductReplacementGroup(files);
        await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
        await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId,tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId,fileIds);
          await this.updateFilesDataForProductReplacementGroup(files, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId,fileIds);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId,tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files);
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags,function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductReplacementGroup(files,function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length === 0) {
          await this.updateTagsForProductReplacementGroup(replacementGroupLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (fileIds.length > 0) {
          await this.deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId, fileIds, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0058");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForReplacementGroupFilesAndTags', {
        "replacementGroupLogId": replacementGroupLogId,
        "fileIds": fileIds,
        "tags": tags,
        "files": files
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForProductReplacementGroup(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductReplacementGroup', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async deleteProductReplacementGroupFilesOnUpdate(replacementGroupLogId: number, fileIds: number[], callback?: Function): Promise<any> {
    try {
      await this.productReplacementGroupLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'deleteProductReplacementGroupFilesOnUpdate', {
        "replacementGroupLogId": replacementGroupLogId,
        "fileIds": fileIds
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }
  public async updateTagsForProductReplacementGroup(replacementGroupLogId: number, tags: string[], callback: Function ): Promise<any> {
    try {
      await this.productReplacementGroupLogsTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productReplacementGroupLogsTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_replacement_group_log_id: replacementGroupLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productReplacementGroupLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_replacement_group_log_id: replacementGroupLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_replacement_group_log_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productReplacementGroupLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(error, 'updateTagsForProductReplacementGroup', {
        "replacementGroupLogId": replacementGroupLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  

  public async updateProductReplacementGroupAdditives(groupId, data, callback: Function): Promise<any> {
    try {


      let replacementGroupAdditiveData = await this.productReplacementGroupAdditives.findAll({
        where: {
          group_id: groupId
        }
      });
      if (replacementGroupAdditiveData.length>0) {
        await this.productReplacementGroupAdditives.destroy({
          where: {
            group_id: groupId
          }
        })
      }
      console.log(JSON.parse(JSON.stringify(data)))
      let additiveGroupIdObj = []
      data.additives && data.additives.forEach((data: any) => {
        let obj = {
          group_id: groupId,
          additive_id: data.value
        }
        additiveGroupIdObj.push(obj)
      });

      let productReplacementGroup;
      if (additiveGroupIdObj.length>0) {
        productReplacementGroup = await this.productReplacementGroupAdditives.bulkCreate(additiveGroupIdObj).catch(err => console.log(err))
      } else {
        return callback(false, null);
      }

      if (!productReplacementGroup) return callback(true, null);

      return callback(false, productReplacementGroup);

    } catch (error) {
      createLog(error, 'updateProductReplacementGroupAdditives', {
        "groupId": groupId,
        "data": data
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async searchPlantsReplacementSuggestions(
		user_id: number,
    productId: number,
    additivesId: number[],
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        const FindAdditivesPlantsReplacements =
          await this.additivesPlantReplacements.findAll({
            where: { additive_id: { [Op.in]: additivesId } },
            attributes: ["id", "additive_id", "plant_functionality_id"],
            distinct: true,
          }).catch(err => console.log(err));

          let notIncludedAdditivesPlantsReplacementsId = []
          let functionalityIds = []
          let allFunctionalityArr = []
          let allPlantPartsArr = []
          let allFormsArr = []
          let allProductAdditiveArr = []
          let allProductAdditiveReplacementArr = []

          if (FindAdditivesPlantsReplacements) {
            FindAdditivesPlantsReplacements.forEach(data => {
              notIncludedAdditivesPlantsReplacementsId.push(data.id)
              functionalityIds.push(data.plant_functionality_id)
            })
         
          
          
			let [FindAdditivesPlantsReplacementsSuggestions, metaData] = await db.query(
                "select additives.id as additive_id,additives.functionality_id,plants_extractions.id as plants_extractions_id, plants_extractions.plant_id,plants_extractions.plant_part_id,form_id"
                + " from additives"
                + "   join plants_functionalities on plants_functionalities.functionality_id= additives.functionality_id"
                + "   join plants_extractions on plants_extractions.plant_id = plants_functionalities.plant_id "
                + "      and plants_extractions.id NOT IN (select plant_extraction_id from additives_plant_replacements where additive_id=additives.id)"
                + " where  additives.id IN (" +additivesId +")"
                + "limit 5;"

			);
      FindAdditivesPlantsReplacementsSuggestions = JSON.parse(JSON.stringify(FindAdditivesPlantsReplacementsSuggestions));
          
          const allPlantParts = await this.plantsParts.findAll({
            attributes: ["id","name"],
            where: {status:1}
          })
          const allForms = await this.forms.findAll({
            attributes: ["id","name"],
            where: {status:1}
          }) 
          const allFunctionality = await this.functionalities.findAll({
            attributes: ["id","name"],
          })       
          const productAdditive = await this.productAdditives.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additive_name",
              "additive_id",
              "status",
            ],
            required: true,
            include: [
              {
                model: this.additives,
                attributes: ["id", "name"],
                required: true,
              },
            ],
          })

          const productAdditiveReplacements = await this.productAdditiveReplacements.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additives_plant_replacement_id",
              "status",
            ],
          })
          
          allPlantPartsArr = JSON.parse(JSON.stringify(allPlantParts))
          allFormsArr = JSON.parse(JSON.stringify(allForms))
          allProductAdditiveArr= JSON.parse(JSON.stringify(productAdditive))
          allProductAdditiveReplacementArr=JSON.parse(JSON.stringify(productAdditiveReplacements))

          let newDataArr = []
          let plantIds = []
          let FindAdditivesPlantsReplacements2 = []
          let allPlantsArr = []
          let allPlantphysicoArr = []
          let allplantsOrganolepticArr = []

          if(FindAdditivesPlantsReplacementsSuggestions){
            console.log(FindAdditivesPlantsReplacementsSuggestions)
            FindAdditivesPlantsReplacementsSuggestions.forEach( data => {
              plantIds.push(data["plant_id"])
            })         

          const allPlants = await this.plants.findAll({
            attributes: [
              ["id", "plant_id"],
              ["name", "plant_name"],
              ["geo_area", "geo_area"],
            ],
            include: [
              {
                model: this.plantsImages,
                as: "plantImages",
                attributes: [
                  "id",
                  "plant_id",
                  "file_name",
                  "file_path",
                  "default",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: false,
              },
            ],
            where: { id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err)) 
          const allPlantphysico = await this.plantsPhysico.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err))
          
          const allplantsOrganoleptic = await this.plantsOrganoleptic.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err));
          allFunctionalityArr = JSON.parse(JSON.stringify(allFunctionality))
          allPlantsArr = JSON.parse(JSON.stringify(allPlants))
          allPlantphysicoArr = JSON.parse(JSON.stringify(allPlantphysico))
          allplantsOrganolepticArr = JSON.parse(JSON.stringify(allplantsOrganoleptic))
          FindAdditivesPlantsReplacementsSuggestions.forEach( data => {
            newDataArr =  JSON.parse(JSON.stringify(data))
            if(newDataArr["additive_id"] && allProductAdditiveArr.find(e => e.additive_id === newDataArr["additive_id"])){
              newDataArr["productAdditive"] = allProductAdditiveArr.find(e => e.additive_id === newDataArr["additive_id"])
            }
            if(newDataArr["id"] && allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === newDataArr["id"])){
              newDataArr["productAdditiveReplacements"] = allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === newDataArr["id"])
            }           
            if(newDataArr["functionality_id"] && allFunctionalityArr.find(e => e.id === newDataArr["functionality_id"])){
              newDataArr["functionality_name"] = allFunctionalityArr.find(e => e.id === newDataArr["functionality_id"]).name
            }
            if(newDataArr["form_id"]){
              newDataArr["plants_form_name"] = allFormsArr.find(e => e.id === newDataArr["form_id"]).name
            }
            if(newDataArr["plant_part_id"]){
              newDataArr["plant_part_name"] = allPlantPartsArr.find(e => e.id === newDataArr["plant_part_id"]).name
            }
            
            if(newDataArr["plant_id"]){
              newDataArr["plant"] = allPlantsArr.find(e => e.plant_id === newDataArr["plant_id"])
              if(allPlantphysicoArr.find(e => e.plant_id === newDataArr["plant_id"])){
                newDataArr["plantPhysicochemicalProperties"] = allPlantphysicoArr.find(e => e.plant_id === newDataArr["plant_id"])
              }
              if(allplantsOrganolepticArr.find(e => e.plant_id === newDataArr["plant_id"])){
                newDataArr["plantOrganolepticSensoryProperties"] = allplantsOrganolepticArr.find(e => e.plant_id === newDataArr["plant_id"])
              }
            }
            FindAdditivesPlantsReplacements2.push(newDataArr);
          })
        }
        return callback(false, {count: FindAdditivesPlantsReplacements2.length, rows: FindAdditivesPlantsReplacements2}, "PRODUCT0032");
      }
      }
    } catch (error) {
      createLog(error, 'SearchProductReplacements', {
        "userId": user_id, "productId": productId, "additivesId": additivesId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
	}

  public async createFormulation(productId, userId:number, data, callback: Function): Promise<any> {
    try {

      let error = true;

      if (!data.formulationName) return callback(true, "PRODUCT0072", null);

      if (!productId) return callback(true, 'PRODUCT0005', null);

      let productFormulationLogObj = null;

      let formulationNameValidate = await this.productFormulation.findAll({
        where: {
          formulation_name: data.formulationName,
          product_id: productId
        },
      }).catch(err=> console.log(err))

      if (formulationNameValidate.length > 0) return callback(true, "PRODUCT0063", null);

      let productFormulationArray = [];
      let formulationDetailsData, productFormulationKPI;
 
      if (data.formulationData && typeof data.formulationData === "object") {

        let additiveReplacementGroup = await this.productFormulation.create(
          {
            product_id: productId,
            formulation_name: data.formulationName,
            prepared_by_user_id: data.preparedByUserId,
            conducted_by_user_id: data.conductedByUserId,
            prepration_steps: data.preparationSteps,
            approved_by_user_id: data.approvedByUserId,
            formulation_result: data.formulationResult,
            created_by: userId,
            updated_by: userId
          }
      ).catch(err => console.log(err))

      if (!additiveReplacementGroup) return callback(true, "PRODUCT0064", null);

      productFormulationLogObj = await this.productformulationLogs.create({
        user_product_id: productId,
        user_product_formulation_id: additiveReplacementGroup.formulation_id,
        comment: data.comment,
        created_by: userId,
        updated_by: userId,
      }).catch(err => console.log(err))
      const kpisSelected = data.formulationKPIData.map(val => {
        return {user_product_kpi_lookup_id: val, user_product_formulation_id: additiveReplacementGroup.formulation_id, created_by: userId,
          updated_by: userId}
      })
      productFormulationKPI = await this.productformulationkpi.bulkCreate(kpisSelected).catch(err => console.log(err))


        Object.entries(data.formulationData).forEach(([key, value]: any) => {
      
          Object.entries(value).length > 0 && Object.entries(value).forEach(([objKey, objValue]: any) => {
            let obj: { [k: string]: any } = {};

            if (key == "groupIds" && objKey != null) {
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: objKey ? parseInt(objKey) : 0,
                additives_plant_replacement_id: 0,
                user_product_additives_id : 0,
                percentage: objValue.percent,
              };
            } 
            if (key == "additivePlantReplacementIds" && objKey != null) {
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id: 0,
                additives_plant_replacement_id: objKey ? parseInt(objKey) : 0,
                user_product_additives_id: 0,
                percentage: objValue.percent,
              };
            }
            if (key == "userProductadditiveIds" && objKey != null) {
              obj = {
                formulation_id: additiveReplacementGroup.formulation_id,
                replacement_group_id:  0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                percentage: objValue.percent,
              };
            }
            productFormulationArray.push(obj);
          })
        });

        if (productFormulationArray.length == 0) return callback(true, 'PRODUCT0077', null) 

        formulationDetailsData = await this.productFormulationDetails.bulkCreate(productFormulationArray).catch(err => console.log(err))

      } else {
        return callback(true, "PRODUCT0077", null);
      }

      if (formulationDetailsData.length > 0)
        return callback(false, "PRODUCT0066", {formulationDetailsData, comment : productFormulationLogObj.comment});

      return callback(error, "GEN0004", null);
     
    } catch (error) {
      console.log(error)
      createLog(error, 'createFormulation', { "productId": productId, "data": data }, "productsModel");
      return callback(true, "GEN0004", "null");
    }
  }


  public async updateProductFormulation(formulationId, userId:number, productId,  data, callback: Function): Promise<any> {
    try {
      let error = false;

      console.log(formulationId, productId);
      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!formulationId) return callback(true, 'PRODUCT0069', null);

      let productFormulation = await this.productFormulation.findAll({
        where: {
          product_id: productId,
          formulation_id: formulationId
        }
      }).catch(err => console.log(err))

      productFormulation = JSON.parse(JSON.stringify(productFormulation));

      if (!productFormulation.length) return callback(true, 'PRODUCT0005', null);

      let checkIfFormuationNameExists = await this.productFormulation.findAll({
        where: {
          formulation_name: data.formulationName,
          product_id : productId,
          formulation_id: { [Op.ne]: formulationId }
        },
      }).catch(err => console.log(err))

      if (!checkIfFormuationNameExists) return callback(true, "PRODUCT0063", null);

      let updateFormulationName = await this.productFormulation.update({
        formulation_name: data.formulationName,
        prepared_by_user_id: data.preparedByUserId,
        conducted_by_user_id: data.conductedByUserId,
        prepration_steps: data.preparationSteps,
        approved_by_user_id: data.approvedByUserId,
        formulation_result: data.formulationResult,
        updated_by: userId,
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      },
        {
          where: {
            product_id: productId,
            formulation_id: formulationId,
          }
        }).catch(err => console.log(err))

      if (!updateFormulationName) return callback(true, 'PRODUCT0067', null);

      let updateProductFormulationLogObj: any = {}, productFormulationKPI;
      const kpisUpdate = data.formulationKPIData.map(val => {
        return db.query(
          
          `
          UPDATE user_product_formulation_kpi SET user_product_kpi_lookup_id=${val.user_product_kpi_lookup_id},user_product_kpi_lookup_value='${val.user_product_kpi_lookup_value}',user_product_kpi_lookup_result=${val.user_product_kpi_lookup_result},updated_by=${userId},updated_at='${new Date().toISOString().replace('T', ' ').substring(0, 19)}' WHERE (id = ${val.id})
          `)
          
          
          // {user_product_kpi_lookup_id: val.user_product_kpi_lookup_id, user_product_kpi_lookup_value: val.user_product_kpi_lookup_value, user_product_kpi_lookup_result: val.user_product_kpi_lookup_result, updated_by: userId,
          // updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)},
          // {
          //   where: {
          //     [Op.and]: [
          //       {
          //         id: val.id
          //       },
          //     ],
          //   }
          // })
        })
      productFormulationKPI = await Promise.all(kpisUpdate).catch(err => console.log(err))
      
        let productFormulationLogDataObj: { [k: string]: any } = {};

        if (data.comment) {
          productFormulationLogDataObj.comment = data.comment;
        }

          const findProductFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: productId,
                user_product_formulation_id:formulationId,
                status: 1,
              },
            ],
          },
        });

      if (findProductFormulationLog) {
        updateProductFormulationLogObj =
          await this.productformulationLogs.update(
            productFormulationLogDataObj,
            {
              where: {
                [Op.and]: [
                  {
                    user_product_id: productId,
                    user_product_formulation_id: formulationId,
                    status: 1,
                  },
                ],
              },
            }
          );
      }
      else {
        updateProductFormulationLogObj =
        await this.productformulationLogs.create({
          user_product_id: productId,
          user_product_formulation_id: formulationId,
          comment: data.comment,
          status: 1,
          created_by: userId,
          updated_by: userId,
        }).catch(err => console.log(err))
      }

      

      await this.productFormulationDetails.destroy({
        where: {
          formulation_id: formulationId
        }
      }).catch(err => console.log(err))

      let productFormuationArray = [];

      if (data.formulationData && typeof data.formulationData === "object") {
        Object.entries(data.formulationData).forEach(([key, value]: any) => {
      
          Object.entries(value).length > 0 && Object.entries(value).forEach(([objKey, objValue]: any) => {
            let obj: { [k: string]: any } = {};

            if (key == "groupIds" && objKey != null) {
              obj = {
                formulation_id: formulationId,
                replacement_group_id: objKey ? parseInt(objKey) : 0,
                additives_plant_replacement_id:  0,
                user_product_additives_id:  0,
                percentage: objValue.percent,
              };
            } 
            if (key == "additivePlantReplacementIds" && objKey != null) {
              obj = {
                formulation_id: formulationId,
                replacement_group_id: 0,
                additives_plant_replacement_id: objKey ? parseInt(objKey) : 0,
                user_product_additives_id: 0,
                percentage: objValue.percent,
              };
            }
            if (key == "userProductadditiveIds" && objKey != null) {
              obj = {
                formulation_id: formulationId,
                replacement_group_id:  0,
                additives_plant_replacement_id: 0,
                user_product_additives_id: objKey ? parseInt(objKey) : 0,
                percentage: objValue.percent,
              };
            }
            productFormuationArray.push(obj);
          })
        });


        let updatingFormulationDetails = await this.productFormulationDetails.bulkCreate(productFormuationArray);

        if (!updatingFormulationDetails) return callback(true, 'PRODUCT0052', null);
        return callback(false, 'PRODUCT0068', {updatingFormulationDetails, comment: updateProductFormulationLogObj.comment});

      } else {
        return callback(true, "PRODUCT0077", null);
      }

    } catch (error) {
      createLog(error, 'updateProductFormulation', { "productId": productId, "data": data, "groupId":formulationId}, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  public async deleteProductFormulations(formulationId, productId, callback: Function): Promise<any> {
    try {
      
      if (!productId) return callback(true, 'PRODUCT0005', null);

      if (!formulationId) return callback(true, 'PRODUCT0069', null);

      let  formulationeGroup = await this.productFormulation.findAll({
        where: {
          [Op.and]: {
            formulation_id: formulationId,
            product_id: productId
          }
        }
      });

      if (!formulationeGroup) return callback(true, 'PRODUCT0069', null);

      let formulationGroupDetails = await this.productFormulationDetails.findAll({
        where: {
          formulation_id: formulationId
        }
      })

      if (!formulationGroupDetails) return callback(true, 'PRODUCT0069', null);

      await this.productFormulationDetails.destroy({
        where: {
          formulation_id: formulationId
        }
      }).catch(err => console.log(err));

      console.log(formulationId, productId);
      await this.productformulationLogs.destroy({
        where: {
          user_product_formulation_id: formulationId,
          user_product_id: productId
        }
      }).catch(err => console.log(err));

      this.productFormulationLogsFiles.destroy({
        where: {
          user_product_formulation_log_id: formulationId
        }
      }).catch(err => console.log(err))
      
      this.productFormulationLogsTags.destroy({
        where: {
          user_product_formulation_log_id: formulationId
        }
      }).catch(err => console.log(err))

      await this.productFormulation.destroy({
        where: {
          [Op.and]: {
            formulation_id: formulationId,
            product_id: productId
          }
        }
      }).catch(err =>  console.log(err))

      return callback(false, 'PRODUCT0085', 'Successfull');


    } catch (error) {
      createLog(error, 'deleteProductFormulation', { "productId": productId, "formulationId": formulationId }, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }


  public async getProductFormulationDetailById(id: number, callback: Function): Promise<any> {
    try {
        let check = false;
        const productKPIData = await this.productFormulation.findOne({
            where: { formulation_id: id },
        });

        let [kpis]: any = await db.query(
          `SELECT up.id, up.user_product_formulation_id, up.user_product_kpi_lookup_id, up.user_product_kpi_lookup_value, up.created_at, up.user_product_kpi_lookup_result, up.updated_at, up.updated_by, up.created_by, u.name, u.is_quantify FROM user_product_formulation_kpi up JOIN user_product_kpi_lookup u ON up.user_product_kpi_lookup_id = u.id where up.user_product_formulation_id = ${id} `
        ).catch(err =>  console.log(err))
        //   let productKPIData = JSON.parse(JSON.stringify(results));
        if (productKPIData === null) {
            check = true;
        }
        return callback(check, {formulationDataForProduct: productKPIData, kpis}, "PRODUCT0094")

    } catch (error) {
        return callback(true, error, "GEN0004")
    }
}

  

  public async getFormulationForProduct(productId, callback: Function): Promise<any> {
    try {

      let productFormulationList = await this.productFormulationDetails.findAll({
        attributes: [
          ["formulation_id", "formulationId"],
          [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
          [Sequelize.col("productFormulation.prepared_by_user_id"), "preparedByUserId"],
          [Sequelize.col("productFormulation.conducted_by_user_id"), "conductedByUserId"],
          [Sequelize.col("productFormulation.prepration_steps"), "preparationSteps"],
          [Sequelize.col("productFormulation.approved_by_user_id"), "approvedByUserId"],
          [Sequelize.col("productFormulation.formulation_result"), "formulationResult"],
          [Sequelize.col("productFormulationLogs.comment"),
          "comment"],
          ["additive_id", "additiveId"],
          [Sequelize.col("productAdditives.additive_name"), "additiveName"],
          [Sequelize.col("additivesPlantReplacements1.id"), "additivePlantReplacementId"],
          [Sequelize.col("additivesPlantReplacements1.plantExtractions.plant.name"), "plantReplacementName"],
          [Sequelize.col("additiveReplacementGroup.group_id"), "groupId"],
          [Sequelize.col("additiveReplacementGroup.group_name"), "replacementGroupName"],
          "percentage",
          [Sequelize.col("productAdditives.additive.food_category.name"), "additiveFoodCategoryName"],
          [Sequelize.col("productAdditives.additive.functionalities1.name"), "additiveFunctionalityName"]
        ],
        include: [
          {
            model: this.productFormulation,
            attributes: [],
            as: "productFormulation",
            required: false,
          },
          {
            model: this.productformulationLogs,
            attributes: [],
            as: "productFormulationLogs",
            required: false,
          },
          {
            model: this.productAdditives,
            attributes: ["id","additive_name"],
            as: "productAdditives",
            required: false,
            include: [
              {
                  model: this.additives,
                  as: "additive",
                  attributes: [],
                  required: false,
                  include: [
                    {
                      model: this.foodCategory,
                      as: "food_category",
                      attributes: ["name"],
                      required: false,
                    },
                    {
                      model: this.functionalities,
                      as: "functionalities1",
                      attributes: ["name"],
                      required: false,
                    },
                  ]     
                },
              ]
            
          },
          {
            model: this.additivesPlantReplacements,
            as: "additivesPlantReplacements1",
            attributes: [] ,
            required: false,
            include: [
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [],
                required: false,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [],
                    required: false,
                  },
                ]
              },
            ]
          },
          {
            model: this.additiveReplacementGroup,
            as: "additiveReplacementGroup",
            attributes: [],
            required: false,
          },
        ],
        where: {
          "$productFormulation.product_id$" : productId
        },
        
        order: [
          [Sequelize.literal("productFormulation.created_at"), "ASC"]
        ],
        
      }).catch(err =>  console.log(err))
      productFormulationList = JSON.parse(JSON.stringify(productFormulationList));
      // console.log(productFormulationList)
      // const kpis = await this.productformulationkpi.findAll({
      //   where: {
      //     'user_product_formulation_id': {
      //       [Op.in]: productFormulationList.map(val => val.formulationId)
      //     }
      //   }
      // })
      let [kpis]: any = await db.query(
        `SELECT up.id, up.user_product_formulation_id, up.user_product_kpi_lookup_id, up.user_product_kpi_lookup_value, up.created_at, up.user_product_kpi_lookup_result, up.updated_at, up.updated_by, up.created_by, u.name, u.is_quantify FROM user_product_formulation_kpi up JOIN user_product_kpi_lookup u ON up.user_product_kpi_lookup_id = u.id ${productFormulationList.length ? `where up.user_product_formulation_id IN (${productFormulationList.map(val => val.formulationId)})` : ''} `
      ).catch(err =>  console.log(err))
      
      let productFormulationOutput = []

      if (productFormulationList.length > 0) {
        productFormulationList.forEach((data: any) => {

          let index = productFormulationOutput.length > 0 && productFormulationOutput.findIndex(object => {
            return object.formulationId == data.formulationId;
          })
           let name=''
           if(data.plantReplacementName){
            name = data.plantReplacementName;
           }else{
             if(data.additiveName)
              {
                name =  data.additiveName  ;

                if(data.additiveFoodCategoryName!=null){
                  name += '[' + data.additiveFoodCategoryName+ ']';
                }
                if(data.additiveFunctionalityName!=null){
                  name += '[' + data.additiveFunctionalityName+ ']';
                }
              }else{
                name =  data.replacementGroupName;
              } 
           } 
          if (Number.isInteger(index) && index > -1) {
           if (data.plantReplacementName || data.additiveName || data.replacementGroupName) {

            productFormulationOutput[index].replacement += ", " + `${name}` + ` ${data.percentage}` + "%"
           } 
           productFormulationOutput[index].isReplacementGroupExist = data.replacementGroupName ? true : productFormulationOutput[index].isReplacementGroupExist;
           productFormulationOutput[index].isReplacementExist = data.plantReplacementName ? true : productFormulationOutput[index].isReplacementExist;
           productFormulationOutput[index].isNonReplacedAdditiveExist = data.additiveName ? true : productFormulationOutput[index].isNonReplacedAdditiveExist;

           productFormulationOutput[index].formulationData.push(data);
          }
         else {
            let obj: {[k: string]: any } = {};
            let groupData = [data];
            //let name = data.plantReplacementName ? data.plantReplacementName : data.additiveName ? data.additiveName + ' [' + data.additiveFoodCategoryName+ ']' + ' [' + data.additiveFunctionalityName+ ']': data.replacementGroupName;

            obj = {
              formulationName: data.formulationName,
              formulationId: data.formulationId ,
              isReplacementGroupExist: !!data.replacementGroupName,
              isReplacementExist: !!data.plantReplacementName,
              isNonReplacedAdditiveExist: !!data.additiveName,
              replacement:  name + " " + data.percentage+ "%",
              comment : data.comment,
              kpiData: kpis.filter(kp => {
                return kp.user_product_formulation_id === data.formulationId}),
              formulationData: groupData,
            }
            productFormulationOutput.push(obj);
          }
        })  
      }

      return callback(false, 'PRODUCT0071', productFormulationOutput);

    } catch (error) {
      console.log(error)
      createLog(error, 'getFormulationForProduct', { "productId": productId }, "productsModel");
      return callback(true, 'GEN0004', null);
    }
  }

  public async AddProductFormulationLog(formulationData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let productFormulationLogObj: any = {};
      
      const productFormulation = await this.productFormulation.findOne({
        where: {
          formulation_id: formulationData.formulationId,
          product_id: formulationData.productId,
        },
      }).catch(err => console.log(err));

      const productFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                user_product_id: formulationData.productId,
                user_product_formulation_id: formulationData.formulationId,
                status: formulationData.status,
              },
            ],
          },
        }).catch(err => console.log(err))

      if (!productFormulation) {
        error = !productFormulation;
      } else if (productFormulationLog) {
        error = true;
      } else {

        productFormulationLogObj = await this.productformulationLogs.create({
          user_product_id: formulationData.productId,
          user_product_formulation_id: formulationData.formulationId,
          comment: formulationData.comment,
          status: formulationData.status,
          created_by: userId,
          updated_by: userId,
        }).catch(err => console.log(err))
      }

      return callback(
        error,
        productFormulationLogObj,
        !productFormulation
          ? "PRODUCT0062"
          : productFormulationLog
          ? "PRODUCT0006"
          : "PRODUCT0061"
      );
    } catch (error) {
      console.log(error);
      createLog(error, 'AddProductFormulationLog', { "formulationData": formulationData}, "productsModel");

      return callback(true, 'GEN0004', "null");
    }
  }

  public async saveDataForFormulationFilesAndTags(formulationLogId: number, files: Array<any>, tags: string[], callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForProductFormulation(files);
        await this.saveTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForProductFormulation(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (formulationLogId && tags.length > 0) {
          await this.saveTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0036");
        }
      }
    } catch (error) {
      createLog(error, 'saveDataForFormulationFilesAndTags', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForProductFormulation(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0080");
    } catch (error) {
      createLog(error, 'saveFilesDataForProductFormulation', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async saveTagsForProductFormulation(formulationLogId: number, tags: string[], callback: Function): Promise<any> {
    try {
      const findLogTag = await this.productFormulationLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_formulation_log_id: formulationLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_formulation_log_id: formulationLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productFormulationLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0080");
    } catch (error) {
      createLog(error, 'saveTagsForProductFormulation', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getProductFormulationLogDetails(productId: number, formulationId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let getProductFormulationData: any;

      const productFormulation =
        await this.productFormulation.findOne({
          where: {
            [Op.and]: [
              {
                formulation_id: formulationId,
                product_id: productId,
              },
            ],
          },
        }).catch(err=> console.log(err))

     if (!productFormulation) {
        error = !productFormulation;
      } else {
        getProductFormulationData = await this.productformulationLogs.findOne({
          attributes: [
            "id",
            ["user_product_id", "userProductId"],
            ["user_product_formulation_id", "userProductFormulationId"],
            "comment",
            "status",
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
          ],
          where: {
            user_product_id: productId,
            user_product_formulation_id: formulationId,
            status: 1,
          },
          include: [
            {
              model: this.productFormulationLogsFiles,
              as: "productFormulationLogsFiles",
              where: { status: 1 },
              required: false,
            },
            {
              model: this.productFormulationLogsTags,
              as: "productFormulationLogsTags",
              where: { status: 1 },
              required: false,
            },
          ],
        }).catch(err=> console.log(err))
      console.log(getProductFormulationData);
      }

      return callback(
        error,
        getProductFormulationData,
        !productFormulation
          ? "PRODUCT0078"
          : "PRODUCT0079"
      );
    } catch (error) {
      createLog(error, 'getProductFormulationLogDetails', {
        "productId": productId,
        "formulationId": formulationId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateProductFormulationLogs(formulationLogData: any, userId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let updateProductFormulationLogObj: any = {};

      const findProductFormulationLog =
        await this.productformulationLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: formulationLogData.id,
                user_product_id: formulationLogData.productId,
                user_product_formulation_id:
                formulationLogData.formulationId,
                status: 1,
              },
            ],
          },
        });

        const findProductFormulation =
        await this.productFormulation.findOne({
          where: {
            [Op.and]: [
              {
                formulation_id: formulationLogData.formulationId,
                product_id: formulationLogData.productId,
              },
            ],
          },
        }).catch(err => console.log(err))
      if (!findProductFormulationLog) {
        error = !findProductFormulationLog;
      } else if (!findProductFormulation) {
        error = !findProductFormulation;
      } else {
        let productFormulationLogDataObj: { [k: string]: any } = {};

        if (formulationLogData.comment) {
          productFormulationLogDataObj.comment = formulationLogData.comment;
        }
        updateProductFormulationLogObj =
          await this.productformulationLogs.update(
            productFormulationLogDataObj,
            {
              where: {
                [Op.and]: [
                  {
                    id: formulationLogData.id,
                    user_product_id: formulationLogData.productId,
                    user_product_formulation_id:
                      formulationLogData.formulationId,
                    status: 1,
                    updated_by: userId,
                    updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
                  },
                ],
              },
            }
          );
      }
      return callback(
        error,
        updateProductFormulationLogObj,
        !findProductFormulationLog
          ? "PRODUCT0081"
          : !findProductFormulation
          ? "PRODUCT0069"
          : "PRODUCT0082"
      );
    } catch (error) {
      createLog(error, 'updateProductFormulationLogs', {
        "formulationLogData": formulationLogData,
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async updateDataForFormulationFilesAndTags(formulationLogId: number, files: Array<any>, tags: string[], fileIds: number[],callback: Function): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForProductFormulation(files);
        await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
        await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds);
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.updateTagsForProductFormulation(formulationLogId,tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId,fileIds);
          await this.updateFilesDataForProductFormulation(files, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (formulationLogId && tags.length > 0 && fileIds.length > 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId,fileIds);
          await this.updateTagsForProductFormulation(formulationLogId,tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForProductFormulation(files);
          await this.updateTagsForProductFormulation(formulationLogId, tags,function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForProductFormulation(files,function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (formulationLogId && tags.length > 0) {
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (formulationLogId && tags.length === 0) {
          await this.updateTagsForProductFormulation(formulationLogId, tags, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (fileIds.length > 0) {
          await this.deleteProductFormulationFilesOnUpdate(formulationLogId, fileIds, function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0082");
        }
      }
    } catch (error) {
      createLog(error, 'updateDataForFormulationFilesAndTags', {
        "formulationGroupLogId": formulationLogId,
        "fileIds": fileIds,
        "tags": tags,
        "files": files
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForProductFormulation(files: Array<any>, callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'updateFilesDataForProductFormulation', {
        "files": files
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async deleteProductFormulationFilesOnUpdate(formulationLogId: number, fileIds: number[], callback?: Function): Promise<any> {
    try {
      await this.productFormulationLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                user_product_formulation_log_id: formulationLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'deleteProductFormulationFilesOnUpdate', {
        "formulationLogId": formulationLogId,
        "fileIds": fileIds
      }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateTagsForProductFormulation(formulationLogId: number, tags: string[], callback: Function ): Promise<any> {
    try {
      await this.productFormulationLogsTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                user_product_formulation_log_id: formulationLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.productFormulationLogsTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                user_product_formulation_log_id: formulationLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.productFormulationLogsTags.findAll({
        where: {
          [Op.and]: [
            {
              user_product_formulation_log_id: formulationLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        user_product_formulation_log_id: formulationLogId,
        tag: tagName,
        status: 1,
      }));
      await this.productFormulationLogsTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0082");
    } catch (error) {
      createLog(error, 'updateTagsForProductFormulation', {
        "formulationLogId": formulationLogId,
        "tags": tags
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getUniqueReplacementGroupLogTags(callback: Function): Promise<any> {
    try {
      const uniqueTags = await this.productReplacementGroupLogsTags.findAll({
        where: { status: 1 },
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],
      });
      const tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
              return data.tag;
            })
          : [];
      return callback(false, tags, "PRODUCT0083");
    } catch (error) {
      createLog(error, 'getUniqueReplacementLogTags', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getUniqueFormulationLogTags(callback: Function): Promise<any> {
    try {
      const uniqueTags = await this.productFormulationLogsTags.findAll({
        where: { status: 1 },
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],
      });
      const tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
              return data.tag;
            })
          : [];
      return callback(false, tags, "PRODUCT0084");
    } catch (error) {
      createLog(error, 'getUniqueReplacementLogTags', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async addFeedbackForProductIngredient(email: string, product: any, ingredientName: string, comment: string, callback: Function): Promise<any>{
    try {
      const loggedInUserData = await this.users.findOne({
        where: { email, status: 1 },
      });

      if(loggedInUserData){
        let userName: string =
            loggedInUserData.first_name + " " + loggedInUserData.last_name;
        let templateKeys: { [key: string]: any } = {
            SENDERNAME: userName,
            INGREDIENTNAME: ingredientName,
            PRODUCTNAME: product.product_name,
            FEEDBACK: comment
          };
          let subjectKeys: { [key: string]: any } = {
            INGREDIENTNAME: ingredientName,
          };
              emailTemplate.sendEmailTemplate(
                process.env.FEEDBACK_USER_EMAIL_TEMPLATE_ID,
                email,
                subjectKeys,
                templateKeys,
                (err) => {}
              );
        return callback(false, null, "PRODUCT0087");
      } else {
        return callback(true, null, "VAL0004");
      }
    } catch (error) {
      createLog(error, 'addFeedbackForProductIngredient', null, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async SearchProductReplacementsWithTags(
    user_id: number,
    productId: number,
    additivesId: number[],
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let allFunctionalityArr = []
      let allPlantPartsArr = []
      let allFormsArr = []
      let allProductAdditiveArr = []
      let allProductAdditiveReplacementArr = []
      let additiveReplacementTagsArr = []
      const findProduct = await this.product.findOne({
        where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else {
        
        const FindAdditivesPlantsReplacements =
          await this.additivesPlantReplacements.findAndCountAll({
            where: { additive_id: { [Op.in]: additivesId } },
            attributes: ["id", "additive_id","plant_functionality_id"],
            include: [
              {
                model: this.plantsExtraction,
                attributes: ["id", "plant_id","plant_part_id","form_id","status"],
                as: "plantExtractions",
                where: {
                  status: 1,
                },
                required: true,
              },
            ],
            distinct: true,
            order: [
              ["plant_extraction_id", "DESC"],
            ],
          }).catch(err => console.log(err))

          const allPlantParts = await this.plantsParts.findAll({
            attributes: ["id","name"],
            where: {status:1}
          })
          const allForms = await this.forms.findAll({
            attributes: ["id","name"],
            where: {status:1}
          })
          const allFunctionality = await this.functionalities.findAll({
            attributes:  ["id","name"],
          }).catch(err => console.log(err))
          const productAdditive = await this.productAdditives.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additive_name",
              "additive_id",
              "status",
            ],
            required: true,
            include: [
              {
                model: this.additives,
                attributes: ["id", "name","functionality_id"],
                required: true,
              },
            ],
          })

          const productAdditiveReplacements = await this.productAdditiveReplacements.findAll({
            where: {
              [Op.and]: [{ user_product_id: productId, status: 1 }],
            },
            attributes: [
              "id",
              "user_product_id",
              "additives_plant_replacement_id",
              "status",
            ],
          })
          let additiveReplacementTags = await this.additiveReplacementTags.findAll({
            where: {
              additive_id: { [Op.in]: additivesId },
            },
            include: [
              {
                model: this.productCategory,
                as: "productCategory",
                attributes: ["id", "name", "status"],
                required: false,
              },
              {
                model: this.foodCategory,
                as: "foodCategory",
                attributes: ["id", "name", "status"],
                required: false,
              },
            ],
          });


          allPlantPartsArr = JSON.parse(JSON.stringify(allPlantParts))
          allFormsArr = JSON.parse(JSON.stringify(allForms))
          allProductAdditiveArr= JSON.parse(JSON.stringify(productAdditive))
          allProductAdditiveReplacementArr=JSON.parse(JSON.stringify(productAdditiveReplacements))
          additiveReplacementTagsArr= JSON.parse(JSON.stringify(additiveReplacementTags))

          let dataArr = []
          let functionalityIds = []
          let plantIds = []
          let FindAdditivesPlantsReplacements2 = []
          let allPlantsArr = []
          let allPlantphysicoArr = []
          let allplantsOrganolepticArr = []
          if (FindAdditivesPlantsReplacements) {
            FindAdditivesPlantsReplacements.rows.forEach( data => {
              dataArr =  JSON.parse(JSON.stringify(data))
              plantIds.push(dataArr["plantExtractions"]["plant_id"])
              functionalityIds.push(dataArr["plant_functionality_id"])
            })
         

          const allPlants = await this.plants.findAll({
            attributes: [
              ["id", "plant_id"],
              ["name", "plant_name"],
              ["geo_area", "geo_area"],
            ],
            include: [
              {
                model: this.plantsImages,
                as: "plantImages",
                attributes: [
                  "id",
                  "plant_id",
                  "file_name",
                  "file_path",
                  "default",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: false,
              },
            ],
            where: { id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err)) 
          const allPlantphysico = await this.plantsPhysico.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err))
          
          const allplantsOrganoleptic = await this.plantsOrganoleptic.findAll({
            where: { plant_id : {[Op.in]:plantIds}}
          }).catch(err => console.log(err));
          allFunctionalityArr = JSON.parse(JSON.stringify(allFunctionality))
          allPlantsArr = JSON.parse(JSON.stringify(allPlants))
          allPlantphysicoArr = JSON.parse(JSON.stringify(allPlantphysico))
          allplantsOrganolepticArr = JSON.parse(JSON.stringify(allplantsOrganoleptic))
          FindAdditivesPlantsReplacements.rows.forEach( data => {
            dataArr =  JSON.parse(JSON.stringify(data))
            if(dataArr["additive_id"] && allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])){
              dataArr["productAdditive"] = allProductAdditiveArr.find(e => e.additive_id === dataArr["additive_id"])
            }
            if(dataArr["id"] && allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])){
              dataArr["productAdditiveReplacements"] = allProductAdditiveReplacementArr.find(e => e.additives_plant_replacement_id === dataArr["id"])
            }
            if(dataArr["productAdditive"] && dataArr["productAdditive"]["additive"] && dataArr["productAdditive"]["additive"]["functionality_id"]  && allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"])){
              dataArr["functionality_name"] = allFunctionalityArr.find(e => e.id === dataArr["productAdditive"]["additive"]["functionality_id"]).name
            }
            if(dataArr["plantExtractions"]["form_id"]){
              dataArr["plants_form_name"] = allFormsArr.find(e => e.id === dataArr["plantExtractions"]["form_id"]).name
            }
            if(dataArr["plantExtractions"]["plant_part_id"]){
              dataArr["plant_part_name"] = allPlantPartsArr.find(e => e.id === dataArr["plantExtractions"]["plant_part_id"]).name
            }
            if(dataArr["additive_id"]){
              dataArr["additiveReplacementTags"] = additiveReplacementTagsArr.filter(e => e.additive_id === dataArr["additive_id"] && e.additives_plant_replacement_id === dataArr["id"]);
            } else {
              dataArr["additiveReplacementTags"] = [];
            }
            
            if(dataArr["plantExtractions"]["plant_id"]){
              dataArr["plant"] = allPlantsArr.find(e => e.plant_id === dataArr["plantExtractions"]["plant_id"])

              if(allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])){
                dataArr["plantPhysicochemicalProperties"] = allPlantphysicoArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
              if(allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["plant_id"])){
                dataArr["plantOrganolepticSensoryProperties"] = allplantsOrganolepticArr.find(e => e.plant_extraction_id === dataArr["plantExtractions"]["id"])
              }
            }
            FindAdditivesPlantsReplacements2.push(dataArr);
          })
        }
        return callback(false, {count: FindAdditivesPlantsReplacements2.length, rows: FindAdditivesPlantsReplacements2}, "PRODUCT0032");
      }
    } catch (error) {
      createLog(error, 'SearchProductReplacements', {
        "userId": user_id, "productId": productId, "additivesId": additivesId
      }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getProductIdsFromAdditiveIds(additive_id: number): Promise<any> {
    try {
      const userProductIds = await this.productAdditives.findAll({
        where: {
          [Op.and]: [
            {
              additive_id,
              status: 1,
            },
          ],
        },
        distinct: true,
      });
      let mapUserProductIds = userProductIds.length && userProductIds.map((obj) => obj.user_product_id)
      return mapUserProductIds;
    } catch (error) {
      return null;
    }
  }

  public async createReplacementGroupFromFA(product_id:number, userId:number, existedGroupReplacementFromFa: any): Promise<any> {
    try {
      if (!existedGroupReplacementFromFa.group.value) return null;
          
          if (!product_id) return null;
    
          let groupNameValidate = await this.additiveReplacementGroup.findAll({
            attributes: ["group_id"],
            where: {
              group_name: existedGroupReplacementFromFa.group.label,
              product_id
            },
          }).catch(err => console.log(err));
    
          groupNameValidate = JSON.parse(JSON.stringify(groupNameValidate));
    
          if (groupNameValidate.length > 0) return null;

        let additiveReplacementGroup = await this.additiveReplacementGroup.create(
          {
            product_id,
            group_name: existedGroupReplacementFromFa.group.label,
            is_from_FA: 1,
            created_by: userId,
            updated_by: userId
          }
        ).catch(err => console.log(err))

        if (!additiveReplacementGroup) return null;
      if(existedGroupReplacementFromFa.groupData.length){
        let replacementGroupArray = [];
        let replacementGroupDetailsData;
        existedGroupReplacementFromFa.groupData.forEach(async (data) => {
          let obj: { [k: string]: any } = {};
          obj = {
            group_id: additiveReplacementGroup.group_id,
            additives_plant_replacement_id: data.additivesPlantReplacementId,
            percentage: data.percentage,
          };

          replacementGroupArray.push(obj);
        })
        replacementGroupDetailsData = await this.replacementGroupDetails.bulkCreate(replacementGroupArray);
        if (replacementGroupDetailsData.length > 0){
          return {
            groupData: replacementGroupDetailsData,
          };
        }
      }
    } catch (error) {
      createLog(error, 'createReplacementGroup', { "productId": product_id, "data": existedGroupReplacementFromFa }, "productsModel");
      return null;
    }
  }
  public async createDuplicateReplacementGroup(productId, groupIds:number[], userId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      const additiveReplacementGroups = await this.additiveReplacementGroup.findAll({
        where: {
          [Op.and]: [
            {
              group_id: { [Op.in]: groupIds },
              product_id: productId,
            },
          ],
        },
        include: [
          {
            model: this.replacementGroupDetails,
            as: "replacementGroupDetails",
            required: false,
          },
        ],
      });
      const duplicateReplacementGroupArray = [];
      for (let i = 0; i < additiveReplacementGroups.length; i++) {
        const additiveReplacementGroup = JSON.parse(JSON.stringify(additiveReplacementGroups[i]));
        additiveReplacementGroup.created_by = userId;
        additiveReplacementGroup.updated_by = userId;
        additiveReplacementGroup.created_at = moment(new Date()). format("YYYY-MM-DD HH:mm:ss");
        additiveReplacementGroup.updated_at = moment(new Date()). format("YYYY-MM-DD HH:mm:ss");
        additiveReplacementGroup.group_name = `duplicateOf${additiveReplacementGroup.group_name}`;
        additiveReplacementGroup.is_from_FA = 0;
        additiveReplacementGroup.orig_group_id = additiveReplacementGroup.group_id;
        delete additiveReplacementGroup.group_id;
        let newAdditiveReplacementGroup = await this.additiveReplacementGroup.create(additiveReplacementGroup);
        const replacementGroupDetails = additiveReplacementGroup.replacementGroupDetails.map((replacementGroupDetail)=> {
          delete replacementGroupDetail.id;
          replacementGroupDetail.group_id = newAdditiveReplacementGroup.group_id;
          return replacementGroupDetail;
          
        });
        const newReplacementGroupDetails = await this.replacementGroupDetails.bulkCreate(replacementGroupDetails);
        duplicateReplacementGroupArray.push({
          ...JSON.parse(JSON.stringify(newAdditiveReplacementGroup)),
          replacementGroupDetails: newReplacementGroupDetails
        })
      }
      if (!duplicateReplacementGroupArray.length) return callback(true, 'PRODUCT0091', null);
      if (duplicateReplacementGroupArray.length > 0){
        return callback(false, "PRODUCT0089", {
          groupData: duplicateReplacementGroupArray,
        });
      }
    } catch (error) {
      return callback(true, "GEN0004", "null");
    }
  }

  public async createDuplicateFormulation(productId, formulationIds: number[], userId, callback: Function): Promise<any> {
    try {

      if (!productId) return callback(true, 'PRODUCT0005', null);

      const productFormulations = await this.productFormulation.findAll({
        where: {
          [Op.and]: [
            {
              formulation_id: { [Op.in]: formulationIds },
              product_id: productId,
            },
          ],
        },
        include: [
          {
            model: this.productFormulationDetails,
            as: "productFormulationDetails",
            required: false,
          },
        ],
      });
      const duplicateFormulationArray = [];
      for (let i = 0; i < productFormulations.length; i++) {
        const productFormulation = JSON.parse(JSON.stringify(productFormulations[i]));
        delete productFormulation.formulation_id;
        productFormulation.created_by = userId;
        productFormulation.updated_by = userId;
        productFormulation.created_at = moment(new Date()). format("YYYY-MM-DD HH:mm:ss");
        productFormulation.updated_at = moment(new Date()). format("YYYY-MM-DD HH:mm:ss");
        productFormulation.formulation_name = `duplicateOf${productFormulation.formulation_name}`;
        let newProductFormulation = await this.productFormulation.create(productFormulation);
        const productFormulationDetails = productFormulation.productFormulationDetails.map((productFormulationDetail)=> {
          delete productFormulationDetail.id;
          productFormulationDetail.formulation_id = newProductFormulation.formulation_id;
          return productFormulationDetail;
        });
        const newProductFormulationDetails = await this.productFormulationDetails.bulkCreate(productFormulationDetails);
        duplicateFormulationArray.push({
          ...JSON.parse(JSON.stringify(newProductFormulation)),
          productFormulationDetails: newProductFormulationDetails
        })
      }
      if (!duplicateFormulationArray.length) return callback(true, 'PRODUCT0092', null);
      if (duplicateFormulationArray.length > 0){
        return callback(false, "PRODUCT0090", {
          formulationData: duplicateFormulationArray,
        });
      }
    } catch (error) {
      return callback(true, "GEN0004", "null");
    }
  }

  public async getProductTeamMembers(id: number | null, callback: Function): Promise<any> {
		try {
			let check = false;
      const [results] = await db.query(
          `SELECT up.id, up.user_product_id, up.team_member_role_id, up.user_id, up.created_at, up.updated_at, up.updated_by, up.created_by, u.first_name, u.last_name FROM user_product_team_members up JOIN users u ON up.user_id = u.id ${id ? `where up.user_product_id = ${id}` : ''}`
        );
      let productTeamMembersData = JSON.parse(JSON.stringify(results));
			if (productTeamMembersData === null) {
				check = true;
			}
			return callback(check, productTeamMembersData, "PRODUCT0094")

		} catch (error) {
			return callback(true, error, "GEN0004")
		}
	}

	public async getTeamMemberRoles(callback: Function): Promise<any> {
		try {
			let check = false;

			let productTeamMemberRolesData = await this.teamMemberRoles.findAll();
			productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));

			if (productTeamMemberRolesData === null) {
				check = true;
			}
			return callback(check, productTeamMemberRolesData, "PRODUCT0093")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}
    public async addTeamMembersToProduct(teamMembersData: Array<any>, callback: Function): Promise<any> {
		try {
			let check = false;
			let productTeamMemberRolesData = await this.productTeamMembers.bulkCreate(teamMembersData)
			productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));
			if (productTeamMemberRolesData === null) {
				check = true;
			}
			return callback(check, productTeamMemberRolesData, "PRODUCT0095")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}

    public async editTeamMembersOfProduct(teamMembersData: any, id: number, callback: Function): Promise<any> {
		try {
			let check = false;
      const dataPromise = teamMembersData.map(val => {
        return this.productTeamMembers.update({
          team_member_role_id: parseInt(val.team_member_role_id),
          user_id: parseInt(val.user_id),
          updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        }, {
          where: {id: val.id}
        })
      })
      let productTeamMemberRolesData = await Promise.all(dataPromise);
			productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));
			if (productTeamMemberRolesData === null) {
				check = true;
			}
			return callback(check, productTeamMemberRolesData, "PRODUCT0096")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}

    public async deleteTeamMember(
        id: number,
        callback: Function
      ): Promise<any> {
        try {
          let check = false;
          const teamMember = await this.productTeamMembers.findOne({
            where: { id },
          });
          if (!teamMember) {
            check = !teamMember;
            return callback(check, null, "PRODUCT0100");
          }
          const teamMembers = await this.productTeamMembers.findAll({
            where: { user_product_id: teamMember.user_product_id },
          });
          const deleted = await this.productTeamMembers.destroy(
            {where: {id: id, 
              [Op.or]: [
                {user_id: {[Op.in]: Sequelize.literal(
                  `(SELECT user_id FROM user_products where id=${teamMember.user_product_id})`
                )}},
                {user_id: {
                  [Op.in]:  teamMembers.map(val => val.user_id)
                },
              }
            ],
            }}
            );
          return callback(check, null, "PRODUCT0097");
        } catch (error) {
          return callback(true, null, "GEN0004");
        }
      }

      public async deleteTeamMemberByProductId(
        id: number,
        callback: Function
      ): Promise<any> {
        try {
          let check = false;
          await this.productTeamMembers.destroy({
            where: { user_product_id: id },
          });
          return callback(check, null, "PRODUCT0099");
        } catch (error) {
          return callback(true, null, "GEN0004");
        }
      }
}



export default new productModel();
