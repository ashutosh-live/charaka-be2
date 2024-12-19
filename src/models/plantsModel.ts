import { Request, Response } from "express";
import { DataTypes, INTEGER, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import {
  AddPlant,
  UpdatePlant,
  AddFunctionalities,
  UpdateFunctionalities,
  updatePlantExtraction,
  addPlantExtraction,
  PlantProductCat,
  PlantFoodCat,
  addLabSample,
  updateLabSampleValidation,
  updateLabSample,
  addLabSampleValidation,
} from "../interface/plant";
import { addPlantRegions } from "../interface/region";
import foodCategoryModel from "./foodCategoryModel";
import * as moment from "moment";
import * as _ from "lodash";
import plantsModel from "./plantsModel";
import responseCode from "../helpers/response";
import { createLog } from "./loggerModel";
import productModel from "./productModel";

import { PLANT_PROPERTY, PLANT_PROPERTY_SOURCE_LINK } from "../helpers/plantMapping";
import { IS_ACTIVE, IS_INACTIVE, CREDIT, DEBIT } from "../helpers/constant";

class Plants {
  private plants;
  private users;
  private plantsTasks;
  private researchStages;
  private plantsRegions;
  public plantsParts;
  private plantsFunctionalities;
  private status;
  public plantsImages;
  private plantsPhysico;
  private plantsNutrional;
  private plantsOrganoleptic;
  private plantsCat;
  private plantsFoodCategories;
  private plantsToxicity;
  private plantsSustainability;
  private plantsAyurveda;
  private usersProfiles;
  private functionalities;
  private source;
  public forms;
  public subParts;
  private plantsExtraction;
  private plantsPartsForms;
  private usersRoles;
  private plantsActivityLog;
  private plantsPartsSubParts;
  public labSamplesValidation;
  private suppliers;
  private additives;
  public labSamples;
  public plantExtractionSample;
  private geographical;
  public productFormulation;
  public productFormulationDetails;
  private plantPreparationSourceLink;
  private labSamplesValidationInventory;

  constructor() {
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
          defaultValue: 0,
        },
        is_original: {
          type: DataTypes.INTEGER,
          allowNull: true,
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

    this.plantsTasks = db.define(
      "plants_tasks",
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
        assigned_to: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        assigned_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        research_stage_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        comment: {
          type: DataTypes.STRING,
        },
        due_date: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        completed_at: {
          type: DataTypes.DATE,
        },
        status: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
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

    this.plantsActivityLog = db.define(
      "plants_activity_logs",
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
        user_id: {
          type: DataTypes.INTEGER,
        },
        activity_log: {
          type: DataTypes.JSON,
        },
        ip: {
          type: DataTypes.STRING,
        },
        user_agent: {
          type: DataTypes.STRING,
        },
        header_request: {
          type: DataTypes.JSON,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        timestamps: false,
      }
    );

    this.researchStages = db.define(
      "research_stages",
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
          defaultValue: 0,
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

    this.plantsRegions = db.define(
      "plants_regions",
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
        region_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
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
          defaultValue: 0,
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
        functionality_sheet: {
          type: DataTypes.STRING,
        },
        functionality_sheet_path: {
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

    this.status = db.define(
      "statuses",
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

    this.subParts = db.define(
      "plants_sub_parts",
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
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        /*created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },*/
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        /*updated_by: {
        type: DataTypes.INTEGER,
      },*/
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
        plant_sub_part_id: {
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
        },
        source_link : {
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

    this.source = db.define(
      "source",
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
        description: {
          type: DataTypes.STRING,
        },
        status: {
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
        freezeTableName: true,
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
          type: DataTypes.NUMBER,
        },
        glycemic_index: {
          type: DataTypes.NUMBER,
        },
        zeta_potential: {
          type: DataTypes.DECIMAL,
        },
        least_gelation_concentration: {
          type: DataTypes.INTEGER,
        },
        chelating_activity: {
          type: DataTypes.NUMBER,
        },
        swelling_capacity: {
          type: DataTypes.NUMBER,
        },
        titrable_acidity: {
          type: DataTypes.NUMBER,
        },
        water_activity: {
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
        sourceLink: {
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

    this.usersRoles = db.define(
      "users_roles",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
        },
        role_id: {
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

    this.plantsToxicity = db.define(
      "plants_toxicologies",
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
        toxicity: {
          type: DataTypes.TINYINT,
        },
        health_related_concern: {
          type: DataTypes.STRING,
        },
        explanation: {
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

    this.plantsSustainability = db.define(
      "plants_sustainabilities",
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
        zone_availability: {
          type: DataTypes.STRING,
        },
        land_consumption: {
          type: DataTypes.STRING,
        },
        water_consumption: {
          type: DataTypes.STRING,
        },
        energy_consumption: {
          type: DataTypes.STRING,
        },
        time_consumption: {
          type: DataTypes.STRING,
        },
        carbon_footprint: {
          type: DataTypes.STRING,
        },
        social_concerns: {
          type: DataTypes.BOOLEAN,
        },
        social_concerns_explanation: {
          type: DataTypes.STRING,
        },
        Sources_of_info: {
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

    this.plantsAyurveda = db.define(
      "plants_ayurvedas",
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
        rasa: {
          type: DataTypes.STRING,
        },
        guna: {
          type: DataTypes.STRING,
        },
        dosha: {
          type: DataTypes.STRING,
        },
        panchabuta: {
          type: DataTypes.STRING,
        },
        temperature: {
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

    this.plantsCat = db.define(
      "plants_product_categories",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_id: {
          type: DataTypes.INTEGER,
        },
        product_category_id: {
          type: DataTypes.INTEGER,
        },
        status: {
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

    this.plantsFoodCategories = db.define(
      "plants_food_categories",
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
        food_category_id: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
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

    this.plantsPartsForms = db.define(
      "plants_parts_forms",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_part_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        form_id: {
          type: DataTypes.INTEGER,
        },
        plant_sub_part_id: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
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

    this.plantsPartsSubParts = db.define(
      "plants_parts_subparts",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_part_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_sub_part_id: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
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

    this.users = db.define(
      "users",
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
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
          defaultValue: 0,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.BIGINT.UNSIGNED,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.BIGINT.UNSIGNED,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
      },
      {
        timestamps: false,
      }
    );

    this.usersProfiles = db.define(
      "users_profiles",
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
        profile_image: {
          type: DataTypes.STRING,
        },
        avatar: {
          type: DataTypes.STRING,
        },
        phone: {
          type: DataTypes.INTEGER,
        },
        address: {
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
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    /*
    >>>>>
    plants_extractions_lab_validations and suppliers
    >>>>
    */

    this.labSamples = db.define(
      "lab_samples",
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
          allowNull: true,
        },
        plant_sub_part_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        form_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        preparation: {
          type: DataTypes.STRING,
        },
        /*supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },*/
        sample_no: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        geographical_area_id: {
          type: DataTypes.INTEGER,
        },
        sample_sheet: {
          type: DataTypes.STRING,
        },
        sample_sheet_path: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        avg_price: {
          type: DataTypes.NUMBER,
        },        
        created_by: {
          type: DataTypes.BIGINT.UNSIGNED,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.BIGINT.UNSIGNED,
        },
      },
      {
        timestamps: false,
      }
    );

    this.labSamplesValidation = db.define(
      "lab_samples_validations",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        observation_inputs: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        ph: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        ohc: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        dsg: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        whc: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        bd: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        fc: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        fs: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        lgc: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        ec: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        es: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        moisture: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        analysis_status: {
          type: DataTypes.INTEGER,
        },
        disposal_status: {
          type: DataTypes.INTEGER,
        },
        total_quantity: {
          type: DataTypes.FLOAT,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.BIGINT.UNSIGNED,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.BIGINT.UNSIGNED,
        },
      },
      {
        timestamps: false,
      }
    );

    this.suppliers = db.define(
      "suppliers",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        supplier_name: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        supplier_address: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        supplier_category: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        status: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.labSamplesValidationInventory = db.define(
      "lab_samples_inventory",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        lab_sample_id  : {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        price: {
          type: DataTypes.NUMBER,
        },
        price_unit: {
          type: DataTypes.STRING,
        },
        quantity: {
          type: DataTypes.NUMBER,
        },
        quantity_unit: {
          type: DataTypes.STRING,
        },
        order_date: {
          type: DataTypes.NUMBER,
        },
        file_path: {
          type: DataTypes.STRING,
        },
        inventory_flag: {
          type: DataTypes.ENUM(CREDIT, DEBIT),
        },
        sample_original_document: {
          type: DataTypes.STRING,
        },
        stock_quantity: {
          type: DataTypes.NUMBER,
        },
        description: {
          type: DataTypes.TEXT,
        },
        formulation_id: {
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
        freezeTableName: true
      }
    );

    this.suppliers.hasOne(this.labSamples, { foreignKey: "supplier_id" });
    this.labSamples.belongsTo(this.suppliers, { foreignKey: "supplier_id" });

    this.labSamples.hasOne(this.labSamplesValidation, {
      foreignKey: "lab_sample_id",
    });
    this.labSamplesValidation.belongsTo(this.labSamples, {
      foreignKey: "lab_sample_id",
    });
    this.labSamples.hasOne(this.plants, {
      as: "plants",
      foreignKey: "id",
      sourceKey: "plant_id",
    });
    this.plants.belongsTo(this.labSamples, {
      as: "labSamples",
      foreignKey: "id",
      targetKey: "plant_id",
    });

    this.labSamples.hasOne(this.forms, {
      as: "forms",
      foreignKey: "id",
      sourceKey: "form_id",
    });
    this.forms.belongsTo(this.labSamples, {
      as: "labSamples",
      foreignKey: "form_id",
      targetKey: "form_id",
    });

    this.labSamples.hasOne(this.subParts, {
      as: "subParts",
      foreignKey: "id",
      sourceKey: "plant_sub_part_id",
    });
    this.subParts.belongsTo(this.labSamples, {
      as: "labSamples",
      foreignKey: "plant_sub_part_id",
      targetKey: "plant_sub_part_id",
    });

    this.labSamples.hasOne(this.plantsParts, {
      as: "plantsParts",
      foreignKey: "id",
      sourceKey: "plant_part_id",
    });
    this.plantsParts.belongsTo(this.labSamples, {
      as: "labSamples",
      foreignKey: "plant_part_id",
      targetKey: "plant_part_id",
    });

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
        status: {
          type: DataTypes.INTEGER,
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


    this.plantExtractionSample = db.define(
      "plant_extraction_sample",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        lab_sample_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        status: {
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
        freezeTableName: true
      }
    );

    this.geographical = db.define(
      "geographical_lookup",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        geoId: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        geographical_area: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        status: {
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
        is_base_formulation: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: 0,
        },
        is_control_formulation: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: 0,
        },        
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        total_weight: {
          type: DataTypes.INTEGER,
          allowNull: true,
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
        objective: {
          type: DataTypes.STRING(2048),
          allowNull: true,
        },
        inference: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        workflow_status: {
          type: DataTypes.STRING,
          allowNull: true,  
        }
      },
      {
        timestamps: false,
        freezeTableName:true
      }
    );

    this.productFormulationDetails = db.define(
      "user_product_formulation_details",
      {
        id: {
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.INTEGER,
          allowNull: false,
        },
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
        base_formulation_id:{
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: null,
        },
        percentage: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue:0
        },
        weight: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        additive_id: {
          type: DataTypes.INTEGER,
        },
        measurement_type: {
          type: DataTypes.ENUM("percentage", "weight"),
          allowNull: true,
        },
        lab_sample_id: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );


    this.plantPreparationSourceLink = db.define(
      "plants_preparation_source_link",
      {
        id: {
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        property_type: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        field_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        source_link:{
          type: DataTypes.STRING,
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
        freezeTableName: true
      })
    
    
    this.plants.hasOne(this.plantsTasks, {
      as: "plants_task",
      foreignKey: "plant_id",
    });
    this.plantsTasks.belongsTo(this.plants, { foreignKey: "id" });

    this.status.hasMany(this.plants, { foreignKey: "id" });
    this.plants.belongsTo(this.status, {
      as: "statusTable",
      foreignKey: "status",
    });

    this.users.hasMany(this.plantsTasks, {
      as: "plants_task",
      foreignKey: "id",
    });
    this.plantsTasks.belongsTo(this.users, {
      as: "usersTable",
      foreignKey: "updated_by",
    });

    this.users.hasMany(this.plantsTasks, {
      as: "plants_task1",
      foreignKey: "id",
    });
    this.plantsTasks.belongsTo(this.users, {
      as: "usersTable1",
      foreignKey: "created_by",
    });

    this.users.hasMany(this.plantsTasks, {
      as: "plants_task2",
      foreignKey: "id",
    });
    this.plantsTasks.belongsTo(this.users, {
      as: "usersTable2",
      foreignKey: "assigned_to",
    });

    this.users.hasOne(this.usersProfiles, {
      as: "usersProfiles",
      foreignKey: "user_id",
    });
    this.usersProfiles.belongsTo(this.users, { foreignKey: "id" });

    this.plants.hasMany(this.plantsImages, {
      as: "plantsImages",
      foreignKey: "plant_id",
    });
    this.plantsImages.belongsTo(this.plants, { foreignKey: "id" });

    this.plants.hasOne(this.source, {
      as: "sources",
      foreignKey: "id",
      sourceKey: "source_database",
    });
    this.source.belongsTo(this.plants, {
      as: "plants",
      foreignKey: "source_database",
      targetKey: "source_database",
    });

    this.plants.hasOne(this.plantsFunctionalities, {
      as: "plantsFunctionalities",
      foreignKey: "plant_id",
      targetKey: "id",
    });
    this.plantsFunctionalities.belongsTo(this.plants, {
      as: "plants",
      foreignKey: "id",
      sourceKey: "id",
    });

    this.plantsFunctionalities.hasOne(this.plants, {
      as: "plants1",
      foreignKey: "id",
      sourceKey: "plant_id",
    });
    this.plants.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities1",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    //--------------------------------------------------------------------------------
    this.plantsFunctionalities.hasOne(this.plantsPhysico, {
      as: "plants_physicochemical_properties",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsPhysico.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsOrganoleptic, {
      as: "plants_organoleptic_sensory_properties",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsOrganoleptic.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsNutrional, {
      as: "plants_nutrional_properties",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsNutrional.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsSustainability, {
      as: "plants_sustainabilities",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsSustainability.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsAyurveda, {
      as: "plants_ayurvedas",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsAyurveda.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsToxicity, {
      as: "plants_toxicologies",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsToxicity.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities3",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    //-----------------------------------------------------------------------------------------------
    this.plantsFunctionalities.hasOne(this.functionalities, {
      as: "functionalities",
      foreignKey: "id",
      sourceKey: "functionality_id",
    });
    this.functionalities.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities2",
      foreignKey: "functionality_id",
      targetKey: "functionality_id",
    });

    this.plantsFunctionalities.hasOne(this.plantsParts, {
      as: "plantsParts",
      foreignKey: "id",
      sourceKey: "plant_part_id",
    });
    this.plantsParts.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities2",
      foreignKey: "plant_part_id",
      targetKey: "plant_part_id",
    });

    this.plantsFunctionalities.hasOne(this.source, {
      as: "sources",
      foreignKey: "id",
      sourceKey: "source_id",
    });
    this.source.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities2",
      foreignKey: "source_id",
      targetKey: "source_id",
    });

    this.plantsFunctionalities.hasOne(this.additives, {
      as: "additives",
      foreignKey: "functionality_id",
      sourceKey: "functionality_id",
    });
    this.additives.belongsTo(this.plantsFunctionalities, {
      as: "plantsFunctionalities2",
      foreignKey: "functionality_id",
      targetKey: "functionality_id",
    });

    this.plantsExtraction.hasOne(this.plants, {
      as: "plants",
      foreignKey: "id",
      sourceKey: "plant_id",
    });
    this.plants.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsExtraction.hasOne(this.forms, {
      as: "forms",
      foreignKey: "id",
      sourceKey: "form_id",
    });
    this.forms.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "form_id",
      targetKey: "form_id",
    });

    this.plantsExtraction.hasOne(this.subParts, {
      as: "subParts",
      foreignKey: "id",
      sourceKey: "plant_sub_part_id",
    });
    this.subParts.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "plant_sub_part_id",
      targetKey: "plant_sub_part_id",
    });

    this.plantsExtraction.hasOne(this.plantsImages, {
      as: "plantsImages1",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsImages.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.plantsPartsForms.hasOne(this.forms, {
      as: "forms",
      foreignKey: "id",
      sourceKey: "form_id",
    });
    this.forms.belongsTo(this.plantsExtraction, {
      as: "plantsPartsForms",
      foreignKey: "form_id",
      targetKey: "form_id",
    });

    this.plantsPartsForms.hasOne(this.plantsParts, {
      as: "plantsParts",
      foreignKey: "id",
      sourceKey: "plant_part_id",
    });
    this.plantsParts.belongsTo(this.plantsExtraction, {
      as: "plantsPartsForms",
      foreignKey: "plant_part_id",
      targetKey: "plant_part_id",
    });

    this.plantsPartsSubParts.hasOne(this.subParts, {
      as: "subParts",
      foreignKey: "id",
      sourceKey: "plant_sub_part_id",
    });
    this.subParts.belongsTo(this.plantsExtraction, {
      as: "plantsPartsSubParts",
      foreignKey: "plant_sub_part_id",
      targetKey: "plant_sub_part_id",
    });

    this.plantsPartsSubParts.hasOne(this.plantsParts, {
      as: "plantsParts",
      foreignKey: "id",
      sourceKey: "plant_part_id",
    });
    this.plantsParts.belongsTo(this.plantsExtraction, {
      as: "plantsPartsSubParts",
      foreignKey: "plant_part_id",
      targetKey: "plant_part_id",
    });

    this.plants.hasOne(this.researchStages, {
      as: "researchStages",
      foreignKey: "id",
      sourceKey: "status",
    });
    this.researchStages.belongsTo(this.plants, {
      as: "plants",
      foreignKey: "status",
      targetKey: "status",
    });

    this.plantsTasks.hasOne(this.researchStages, {
      as: "researchStages",
      foreignKey: "id",
      sourceKey: "research_stage_id",
    });
    this.researchStages.belongsTo(this.plantsTasks, {
      as: "plantsTasks",
      foreignKey: "research_stage_id",
      targetKey: "research_stage_id",
    });

    this.plantsExtraction.hasOne(this.plantsParts, {
      as: "plantsParts",
      foreignKey: "id",
      sourceKey: "plant_part_id",
    });
    this.plantsParts.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "plant_part_id",
      targetKey: "plant_part_id",
    });

    this.users.hasOne(this.usersRoles, {
      as: "usersRoles",
      foreignKey: "user_id",
    });
    this.usersRoles.belongsTo(this.users, { foreignKey: "id" });

    this.plantsActivityLog.hasOne(this.users, {
      as: "users",
      foreignKey: "id",
      sourceKey: "user_id",
    });
    // this.users.belongsTo(this.plantsActivityLog, { foreignKey: 'user_id' });

    this.plantsActivityLog.hasOne(this.plants, {
      as: "plants",
      foreignKey: "id",
      sourceKey: "plant_id",
    });

    this.plantsExtraction.hasMany(this.plantExtractionSample, { as: "extractionSample", foreignKey: "plant_extraction_id" });
    this.plantExtractionSample.belongsTo(this.plantsExtraction, { foreignKey: "id" });

    this.plantsPhysico.belongsTo(this.plantsExtraction, { as: "physicoPlantsExtraction", foreignKey: "plant_extraction_id", targetKey: "id" });
    this.plantsExtraction.belongsTo(this.plantsParts, { as: "extractionPlantPart", foreignKey: "plant_part_id", targetKey: "id" });
    this.plantsExtraction.belongsTo(this.subParts, { as: "extractionPlantSubPart", foreignKey: "plant_sub_part_id", targetKey: "id" });
    this.plantsExtraction.belongsTo(this.forms, { as: "extractionPlantPartForms", foreignKey: "form_id", targetKey: "id" });

    this.labSamples.belongsTo(this.geographical, { foreignKey: 'geographical_area_id', as: "geographicalLabel" });
  
    this.labSamples.hasMany(this.productFormulationDetails, { as: "productFormulationDetails", foreignKey: "lab_sample_id" });
    this.productFormulationDetails.belongsTo(this.labSamples, { foreignKey: "id" });

    this.productFormulationDetails.belongsTo(this.productFormulation, { foreignKey: 'formulation_id', targetKey: "formulation_id", as: "productFormulation" });

    this.labSamples.hasMany(this.labSamplesValidationInventory, { as: "labSamplesValidationInventory", foreignKey: "lab_sample_id" });
    this.labSamplesValidationInventory.belongsTo(this.labSamples, { foreignKey: "id" });
  }

  public async addPlants(plantSet: AddPlant, callback: Function): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        name: plantSet.commonName,
        scientific_name: plantSet.scientificName,
        species: plantSet.species,
        genus: plantSet.genus,
        family: plantSet.family,
        edible_rating: plantSet.edibleRating,
        remarks: plantSet.remarks,
        edible_parts: plantSet.edibleParts,
        source_database: plantSet.sourceId,
        status: plantSet.status,
        created_by: plantSet.createdBy,
      };

      let plantData = await this.plants.create(dbSet);

      if (plantData.id) {
        foodCategoryModel.plantMapWithFoodCat(
          {
            plantId: plantData.id,
            foodCategoryId: plantSet.foodCategoryId,
            createdBy: plantSet.createdBy,
          },
          function (err, code) {
            if (!err) {
              error = false;
            }
            return callback(error, plantData.id);
          }
        );
      } else {
        return callback(error, null);
      }
    } catch (error) {
      createLog(error, "addPlants", plantSet, "plantModel");
      return callback(true, error);
    }
  }

  public async updatePlants(plantSet, callback: Function): Promise<any> {
    try {
      let error = false;

      let dbSet: { [k: string]: any } = {
        updated_by: plantSet.updatedBy,
      };

      if (plantSet.commonName) {
        dbSet.name = plantSet.commonName;
      }

      if (plantSet.scientificName !== null) {
        dbSet.scientific_name = plantSet.scientificName;
      }

      if (plantSet.family !== null) {
        dbSet.family = plantSet.family;
      }

      if (plantSet.edibleUse !== null) {
        dbSet.edible_use = plantSet.edibleUse;
      }

      if (plantSet.edibleParts !== null) {
        dbSet.edible_parts = plantSet.edibleParts;
      }

      if (plantSet.remarks !== null) {
        dbSet.remarks = plantSet.remarks;
      }

      if (plantSet.comment !== null) {
        dbSet.comment = plantSet.comment;
      }

      if (plantSet.sourceId !== null) {
        dbSet.source_database = plantSet.sourceId;
      }

      await this.plants.update(dbSet, {
        where: {
          id: plantSet.plantId,
        },
      });

      return callback(error, plantSet.plantId);
    } catch (error) {
      createLog(error, "updatePlants", plantSet, "plantModel");

      return callback(true, error);
    }
  }

  public async updatePlantsStatus(
    plantId: number,
    userId,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      let currentStatus = await this.plants.findOne({
        attributes: [
          "comment",
          "status",
          [Sequelize.col("plants_task.assigned_to"), "assignedTo"],
          [Sequelize.col("plants_task.assigned_at"), "assignedAt"],
          [Sequelize.col("plants_task.due_date"), "dueDate"],
          [Sequelize.col("plants_task.updated_by"), "assigner"],
        ],
        include: [
          {
            model: this.plantsTasks,
            as: "plants_task",
            attributes: [],
            required: false,
          },
        ],
        where: { id: plantId },
      });

      currentStatus = JSON.parse(JSON.stringify(currentStatus));

      if (currentStatus === null) {
        return callback(error, "PLANT0007", {
          currentStatus: currentStatus.status,
        });
      }

      if (currentStatus.status && currentStatus.status <= 1) {
        return callback(error, "PLANT0053", {
          currentStatus: currentStatus.status,
        });
      }

      if (currentStatus.status && currentStatus.status >= 10) {
        return callback(error, "PLANT0054", {
          currentStatus: currentStatus.status,
        });
      }

      let oldStatus = currentStatus.status;
      currentStatus.status++;

      await this.plants.update(
        { status: currentStatus.status, updated_by: userId },
        {
          where: {
            id: plantId,
          },
        }
      );

      await this.plantsTasks.update(
        { research_stage_id: currentStatus.status, updated_by: userId },
        {
          where: {
            plant_id: plantId,
          },
        }
      );

      //-------------------------------------------------------------

      let activityLog: { [key: string]: any } = {
        apiCall: "Plant Detail Page",
        taskAssigner: currentStatus.assigner ? currentStatus.assigner : "",
        taskAssignedTo: currentStatus.assignedTo
          ? currentStatus.assignedTo
          : "",
        taskAssignedAt: currentStatus.assignedAt
          ? currentStatus.assignedAt
          : "",
        oldStatus: oldStatus ? oldStatus : "",
        newStatus: currentStatus.status ? currentStatus.status : "",
        taskComment: currentStatus.comment ? currentStatus.comment : "",
        dueDate: currentStatus.dueDate ? currentStatus.dueDate : "",
        createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        createdBy: request.headers.userId || 0,
      };

      let logSet = {
        plant_id: plantId,
        user_id: request.headers.userId || 0,
        activity_log: activityLog,
        ip:
          request.headers["x-forwarded-for"] ||
          request.connection.remoteAddress,
        user_agent: request.headers["user-agent"].replace(/\//g, " "),
        header_request: request.headers,
      };

      // console.log("logSet ==> ",logSet);

      await this.plantsActivityLog.create(logSet);

      return callback(error, "PLANT0052", {
        currentStatus: currentStatus.status,
      });
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updatePlantsStatus",
        { plantId: plantId },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getPlantDetail(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plants.findOne({
        attributes: [
          ["id", "id"],
          ["scientific_name", "scientificName"],
          ["name", "commonName"],
          ["family", "family"],
          ["edible_rating", "edibleRating"],
          ["updated_at", "use"],
          ["species", "species"],
          ["genus", "genus"],
          ["source_database", "sourceId"],
          ["edible_parts", "edibleParts"],
          ["edible_use", "edibleUse"],
          ["remarks", "remarks"],
          ["comment", "comment"],
          [Sequelize.col("sources.name"), "sourceName"],
          ["status", "currentStatus"],
          ["created_by", "createdBy"],
          ["created_at", "createdAt"],
          ["updated_by", "updatedBy"],
          ["updated_at", "updatedAt"],
          ["is_original", "isOriginal"],
        ],
        include: [
          {
            model: this.plantsImages,
            as: "plantsImages",
            attributes: [
              ["id", "plantImageId"],
              ["file_name", "fileName"],
              ["file_path", "filePath"],
              ["default", "default"],
            ],
            order: [["plantsImages.default", "DESC"]],
            required: false,
          },
          {
            model: this.source,
            as: "sources",
            attributes: [],
            required: false,
          },
        ],
        where: { id: plantId },
      });

      let plantImgData = await this.plantsImages.findAll({
        attributes: [
          ["id", "plantImageId"],
          ["file_name", "fileName"],
          ["file_path", "filePath"],
          ["default", "default"],
        ],
        order: [["default", "DESC"]],
        where: { plant_id: plantId, status: 1 },
      });

      if (plantData === null) {
        return callback(true, null, "GEN0012");
      }

      plantData = JSON.parse(JSON.stringify(plantData));
      plantImgData = JSON.parse(JSON.stringify(plantImgData));

      await this.getDuplicatePlants(plantId, function (error, code, data) {
        console.log(error, data);
        if (!error) {
          plantData.otherPlants = data;
        }
      });

      plantData.plantsImages = plantImgData;

      plantData.createdAt = plantData.createdAt
        ? moment(plantData.createdAt).format("x")
        : plantData.createdAt;
      plantData.updatedAt = plantData.updatedAt
        ? moment(plantData.updatedAt).format("x")
        : plantData.updatedAt;

      return callback(check, plantData, "PLANT0004");
    } catch (error) {
      console.log(error);
      createLog(error, "getPlantDetail", { plantId: plantId }, "plantModel");

      return callback(true, null, "GEN0004");
    }
  }

  public async getSourceList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.source.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "PLANT0034");
    } catch (error) {
      console.log(error);
      createLog(error, "getSourceList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getFormList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.forms.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "PLANT0046");
    } catch (error) {
      console.log(error);
      createLog(error, "getFormList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getStatusList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "PLANT0035");
    } catch (error) {
      console.log(error);
      createLog(error, "getStatusList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getLastUpdatedBy(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsTasks.findAll({
        attributes: [
          [Sequelize.col("plants_tasks.updated_by"), "userId"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.col("usersTable.first_name"),
              " ",
              Sequelize.col("usersTable.last_name")
            ),
            "userName",
          ],
        ],
        include: [
          {
            model: this.users,
            as: "usersTable",
            attributes: [],
            required: true,
          },
        ],
        group: ["plants_tasks.updated_by"],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "GEN0008");
    } catch (error) {
      console.log(error);
      createLog(error, "getLastUpdatedBy", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getAssignedFromList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsTasks.findAll({
        attributes: [
          [Sequelize.col("plants_tasks.created_by"), "userId"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.col("usersTable1.first_name"),
              " ",
              Sequelize.col("usersTable1.last_name")
            ),
            "userName",
          ],
        ],
        include: [
          {
            model: this.users,
            as: "usersTable1",
            attributes: [],
            required: true,
          },
        ],
        group: ["plants_tasks.created_by"],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "GEN0008");
    } catch (error) {
      console.log(error);
      createLog(error, "getAssignedFromList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getActivityLog(
    plantId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let plantsActivityLog = await this.plantsActivityLog.findAll({
        attributes: [
          "id",
          "plant_id",
          "user_id",
          "activity_log",
          "ip",
          "user_agent",
          "header_request",
          "created_at",
          [Sequelize.col("plants.name"), "plant_name"],
        ],
        include: [
          {
            model: this.plants,
            as: "plants",
            attributes: [],
            required: false,
          },
        ],
        where: { plant_id: plantId },
        offset: offset,
        limit: parseInt(limit),
        order: [["id", "DESC"]],
      });

      plantsActivityLog = JSON.parse(JSON.stringify(plantsActivityLog));
      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.plantsActivityLog.count({
        where: { plant_id: plantId },
      });
      dataSet.rowList = [];

      let usersDetail = await this.users.findAll({
        attributes: [
          "id",
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("last_name"), "")
            ),
            "name",
          ],
          [Sequelize.col("usersProfiles.avatar"), "avatar"],
        ],
        include: [
          {
            model: this.usersProfiles,
            as: "usersProfiles",
            attributes: [],
            required: false,
          },
        ],
      });
      let userObj = {};

      usersDetail = JSON.parse(JSON.stringify(usersDetail));

      usersDetail.forEach((data) => {
        userObj[data.id] = data;
      });

      let researchStages = await this.researchStages.findAll({
        attributes: ["id", "name"],
      });

      let researchStagesObj = {};

      researchStages = JSON.parse(JSON.stringify(researchStages));

      researchStages.forEach((data) => {
        researchStagesObj[data.id] = data.name;
      });

      if (Object.keys(plantsActivityLog).length) {
        plantsActivityLog.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          let activityLog = data.activity_log;

          tempData.plantsActivityLog = {
            value: data.id,
            label: data.id + "",
          };

          tempData.plant = {
            value: data.plant_id,
            label: data.plant_name,
          };

          tempData.taskAssigner = {
            value:
              activityLog.taskAssigner && activityLog.taskAssigner != ""
                ? activityLog.taskAssigner
                : null,
            label:
              activityLog.taskAssigner &&
                activityLog.taskAssigner != "" &&
                userObj[activityLog.taskAssigner]
                ? userObj[activityLog.taskAssigner].name
                : null,
            date:
              activityLog.taskAssignedAt && activityLog.taskAssignedAt != ""
                ? moment(activityLog.taskAssignedAt).format("x")
                : null,
            avatar:
              activityLog.taskAssigner &&
                activityLog.taskAssigner != "" &&
                userObj[activityLog.taskAssigner]
                ? userObj[activityLog.taskAssigner].avatar
                : null,
          };

          tempData.taskAssignedTo = {
            value:
              activityLog.taskAssignedTo && activityLog.taskAssignedTo != ""
                ? activityLog.taskAssignedTo
                : null,
            label:
              activityLog.taskAssignedTo &&
                activityLog.taskAssignedTo != "" &&
                userObj[activityLog.taskAssignedTo]
                ? userObj[activityLog.taskAssignedTo].name
                : null,
            date:
              activityLog.taskAssignedAt && activityLog.taskAssignedAt != ""
                ? moment(activityLog.taskAssignedAt).format("x")
                : null,
            avatar:
              activityLog.taskAssignedTo &&
                activityLog.taskAssignedTo != "" &&
                userObj[activityLog.taskAssignedTo]
                ? userObj[activityLog.taskAssignedTo].avatar
                : null,
          };

          tempData.oldStatus = {
            value:
              activityLog.oldStatus && activityLog.oldStatus != ""
                ? activityLog.oldStatus
                : null,
            label:
              activityLog.oldStatus && activityLog.oldStatus != ""
                ? researchStagesObj[activityLog.oldStatus]
                : null,
          };

          tempData.newStatus = {
            value:
              activityLog.newStatus && activityLog.newStatus != ""
                ? activityLog.newStatus
                : null,
            label:
              activityLog.newStatus && activityLog.newStatus != ""
                ? researchStagesObj[activityLog.newStatus]
                : null,
          };

          tempData.taskComment = {
            label:
              activityLog.taskComment && activityLog.taskComment != ""
                ? activityLog.taskComment
                : null,
          };

          tempData.dueDate = {
            date:
              activityLog.dueDate && activityLog.dueDate != ""
                ? moment(activityLog.dueDate).format("x")
                : null,
          };

          tempData.createdBy = {
            value:
              activityLog.createdBy && activityLog.createdBy != ""
                ? activityLog.createdBy
                : null,
            label:
              activityLog.createdBy && activityLog.createdBy != ""
                ? userObj[activityLog.createdBy].name
                : null,
            date:
              activityLog.createdAt && activityLog.createdAt != ""
                ? moment(activityLog.createdAt).format("x")
                : null,
            avatar:
              activityLog.createdBy &&
                activityLog.createdBy != "" &&
                userObj[activityLog.createdBy]
                ? userObj[activityLog.createdBy].avatar
                : null,
          };

          tempData.ip = {
            label: data.ip,
          };

          tempData.createdAt = {
            date: data.created_at
              ? moment(data.created_at).format("x")
              : data.created_at,
          };

          dataSet.rowList.push({
            id: data.id,
            data: tempData,
          });
        });
      }
      return callback(false, dataSet);
    } catch (error) {
      console.log(error);
      createLog(error, "getActivityLog", { plantId: plantId }, "plantModel");

      return callback(true, error);
    }
  }

  public async getAssignedToList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.users.findAll({
        attributes: [
          ["id", "value"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("last_name"), "")
            ),
            "label",
          ],
        ],
        include: [
          {
            model: this.usersRoles,
            as: "usersRoles",
            attributes: [],
            required: true,
          },
        ],
        where: {
          status: 1,
          "$usersRoles.role_id$": {
            [Op.in]: [
              process.env.USERS_ROLES_RESEARCHER,
              process.env.USERS_ROLES_USERS,
              process.env.USERS_ROLES_SUPERVISOR,
            ],
          },
        },
        group: [`users.id`],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "GEN0008");
    } catch (error) {
      console.log(error);
      createLog(error, "getAssignedToList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getFiltersList(userId: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let currentStatus = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      currentStatus = JSON.parse(JSON.stringify(currentStatus));

      if (currentStatus !== null) {
        filterOptionsMap.currentStatus = { options: currentStatus };
      }

      let userData = await this.users.findAll({
        attributes: [
          ["id", "value"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("last_name"), "")
            ),
            "label",
          ],
        ],
        include: [
          {
            model: this.usersRoles,
            as: "usersRoles",
            attributes: [],
            required: true,
          },
        ],
        group: ["value"],
        where: {
          status: 1,
          "$usersRoles.role_id$": {
            [Op.ne]: process.env.DEFAULT_ROLE_ID,
          },
        },
      });

      userData = JSON.parse(JSON.stringify(userData));

      if (userData !== null) {
        userData.forEach((user: any) => {
          //Adding default true to logged in user
          if (user.value == userId) {
            user.default = true
          }
        });
        filterOptionsMap.assignedTo = { options: userData };
        filterOptionsMap.lastUpdatedBy = { options: userData };
      }

      let sourceDatabase = await this.source.findAll({
        attributes: [
          ["name", "value"],
          ["name", "label"],
        ],
      });

      sourceDatabase = JSON.parse(JSON.stringify(sourceDatabase));

      if (sourceDatabase !== null) {
        filterOptionsMap.sourceDatabase = { options: sourceDatabase };
      }
      filterOptionsMap.isLabValidated = { options: [{"value":"yes", "label":"yes"}] };
      return callback(check, { filterOptionsMap }, "PLANT0039");
    } catch (error) {
      console.log(error);
      createLog(error, "getFiltersList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getPlantList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantsData = await this.plants.findAll();

      plantsData = JSON.parse(JSON.stringify(plantsData));

      if (plantsData === null) {
        check = true;
      } else {
        plantsData.createdAt = plantsData.createdAt
          ? moment(plantsData.createdAt).format("x")
          : plantsData.createdAt;
        plantsData.updatedAt = plantsData.updatedAt
          ? moment(plantsData.updatedAt).format("x")
          : plantsData.updatedAt;
      }
      return callback(check, plantsData, "PLANT0005");
    } catch (error) {
      createLog(error, "getPlantList", null, "plantModel");

      return callback(true, null, "GEN0004");
    }
  }

  public async updatePlantTask(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let insertData = [];
      let count = 1;
      request.body.forEach(async (element) => {
        let plantData = await this.plantsTasks.findOne({
          where: { plant_id: element.plantId },
        });

        let oldData: { [key: string]: any } = {};

        let createCheck = false;

        if (element.stage) {
          oldData = await this.plants.findOne({
            attributes: ["status"],
            where: {
              id: element.plantId,
            },
          });
          oldData = JSON.parse(JSON.stringify(oldData));

          if (oldData.status == 9) {
            createCheck = true;
            let tempDataSet: { [k: string]: any } = {
              // status: 2,
              updated_by: request.headers.userId ? request.headers.userId : 0,
            };

            await this.plantsTasks.update(tempDataSet, {
              where: {
                plant_id: element.plantId,
              },
            });
          }
        }

        if (plantData == null || createCheck) {
          insertData.push({
            plant_id: element.plantId ? element.plantId : null,
            assigned_to: element.assignedTo ? element.assignedTo : null,
            assigned_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            research_stage_id: element.stage ? element.stage : null,
            comment: element.comment ? element.comment : null,
            due_date: element.dueDate
              ? moment(new Date(+element.dueDate)).format("YYYY-MM-DD HH:mm:ss")
              : null,
            status: 1,
            created_by: request.headers.userId ? request.headers.userId : 0,
            updated_by: request.headers.userId ? request.headers.userId : 0,
          });
        } else {
          let tempDataSet: { [k: string]: any } = {
            plant_id: element.plantId ? element.plantId : null,
            updated_by: request.headers.userId ? request.headers.userId : 0,
          };
          if (element.assignedTo) {
            tempDataSet.assigned_to = element.assignedTo;
            tempDataSet.assigned_at = moment(new Date()).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
          if (element.researchStageId) {
            tempDataSet.research_stage_id = element.stage;
          }
          if (element.comment) {
            tempDataSet.comment = element.comment;
          }
          if (element.dueDate) {
            tempDataSet.due_date = element.dueDate
              ? moment(new Date(+element.dueDate)).format("YYYY-MM-DD HH:mm:ss")
              : null;
          }

          await this.plantsTasks.update(tempDataSet, {
            where: {
              plant_id: element.plantId,
            },
          });
        }

        let updateSet: { [key: string]: any } = {};

        element.stage ? (updateSet.status = element.stage) : null;
        element.comment ? (updateSet.comment = element.comment) : null;

        if (Object.keys(updateSet).length) {
          await this.plants.update(updateSet, {
            where: {
              id: element.plantId,
            },
          });
        }

        let activityLog: { [key: string]: any } = {
          apiCall: "Plant List Page",
          taskAssigner: element.assignedTo ? request.headers.userId : "",
          taskAssignedTo: element.assignedTo ? element.assignedTo : "",
          taskAssignedAt: element.assignedTo
            ? moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
            : "",
          oldStatus: element.stage ? oldData.status : "",
          newStatus: element.stage ? element.stage : "",
          taskComment: element.comment ? element.comment : "",
          dueDate: element.dueDate
            ? moment(new Date(+element.dueDate)).format("YYYY-MM-DD HH:mm:ss")
            : null,
          createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
          createdBy: request.headers.userId || 0,
        };

        let logSet = {
          plant_id: element.plantId,
          user_id: request.headers.userId || 0,
          activity_log: activityLog,
          ip:
            request.headers["x-forwarded-for"] ||
            request.connection.remoteAddress,
          user_agent: request.headers["user-agent"].replace(/\//g, " "),
          header_request: request.headers,
        };
        console.log("logSet ==> ", logSet);

        await this.plantsActivityLog.create(logSet);

        if (count == request.body.length) {
          if (insertData.length > 0) {
            await this.plantsTasks.bulkCreate(insertData);
          }

          return callback(false);
        }
        count++;
      });
    } catch (error) {
      createLog(error, "updatePlantTask", request.body, "plantModel");

      return callback(true, error);
    }
  }

  public async plantIdIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id, [Op.not]: { status: 0 } };

      let categoryData = await this.plants.findOne({
        attributes: ["id"],
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(error, "plantIdIsExist", { plantId: id }, "plantModel");

      return callback(true, error);
    }
  }

  public async plantFunctionalityIdIsExist(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id, [Op.not]: { status: 0 } };

      let categoryData = await this.plantsFunctionalities.findOne({
        attributes: ["id"],
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "plantFunctionalityIdIsExist",
        { plantFunctionalityId: id },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async functionalityIdIsExist(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let queryObject = { functionality_id: id, [Op.not]: { status: 0 } };

      let categoryData = await this.plantsFunctionalities.findOne({
        attributes: ["id"],
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      return callback(true, error);
    }
  }

  public async plantExtractionIsExist(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id, status: 1 };

      let categoryData = await this.plantsExtraction.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "plantExtractionIsExist",
        { plantExtractionId: id },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async formIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id, status: 1 };

      let categoryData = await this.forms.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(error, "formIsExist--", { plantForm: id }, "plantModel");
      return callback(true, error);
    }
  }

  public async imageIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id, status: 1 };

      let imageData = await this.plantsImages.findOne({
        where: queryObject,
      });

      if (imageData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(error, "imageIsExist", { plantImageId: id }, "plantModel");
      return callback(true, error);
    }
  }

  public async getPlantCount(callback: Function): Promise<any> {
    try {
      let plantsCount = await this.plants.findAll({
        attributes: [
          ["status", "statusId"],
          [Sequelize.col("researchStages.name"), "statusName"],
          [Sequelize.fn("COUNT", "plants.id"), "count"],
        ],
        include: [
          {
            model: this.researchStages,
            as: "researchStages",
            attributes: [],
            required: true,
          },
        ],
        group: ["plants.status"],
      });
      const totalCount = await this.plants.count();

      plantsCount = JSON.parse(JSON.stringify(plantsCount));

      plantsCount.forEach((data) => {
        data.percentage = ((data.count / totalCount) * 100).toFixed(2);
      });

      return callback(false, plantsCount, "PLANT0033");
    } catch (error) {
      console.log(error);
      createLog(error, "getPlantCount", null, "plantModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getPlantTaskList(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};

      let sortingSet = ["updated_at", "DESC"];
      if (request.body.sortKey && request.body.sortOrder) {
        if (request.body.sortKey == "commonName") {
          sortingSet = ["name", request.body.sortOrder];
        }

        if (request.body.sortKey == "scientificName") {
          sortingSet = ["scientific_name", request.body.sortOrder];
        }

        if (request.body.sortKey == "currentStatus") {
          sortingSet = ["current_status", request.body.sortOrder];
        }

        if (request.body.sortKey == "sourceDatabase") {
          sortingSet = ["source_database", request.body.sortOrder];
        }

        if (request.body.sortKey == "assignedTo") {
          sortingSet = ["plants_task.assigned_to", request.body.sortOrder];
        }

        if (request.body.sortKey == "lastUpdatedBy") {
          sortingSet = ["plants_task.updated_by", request.body.sortOrder];
        }

        if (request.body.sortKey == "dueDate") {
          sortingSet = ["plants_task.due_date", request.body.sortOrder];
        }
      }

      let taskInclude: { [k: string]: any } = {
        model: this.plantsTasks,
        as: "plants_task",
        attributes: [],
        required: false,
        where: {
          ["$plants_task.id$"]: {
            [Op.in]: Sequelize.literal(
              "( SELECT max(id) AS id FROM plants_tasks AS plants_tasks GROUP BY plant_id)"
            ),
          },
        },
      };

      condition = {
        attributes: [
          ["id", "plantId"],
          ["scientific_name", "scientificName"],
          ["name", "commonName"],
          ["source_database", "sourceDatabase"],
          ["status", "currentStatus"],
          ["created_by", "createdBy"],
          ["created_at", "createdAt"],
          ["updated_by", "updatedBy"],
          [Sequelize.col("sources.name"), "sourceName"],
          [Sequelize.col("researchStages.name"), "statusName"],
          [Sequelize.col("plants_task.id"), "taskId"],
          [Sequelize.col("plants_task.assigned_to"), "assignedTo"],
          [Sequelize.col("plants_task.comment"), "comment"],
          [Sequelize.col("plants_task.due_date"), "dueDate"],
          [Sequelize.col("plants_task.status"), "taskStatus"],
          [Sequelize.col("plants_task.assigned_at"), "taskAssignedAt"],
          [Sequelize.col("plants_task.created_by"), "taskCreatedBy"],
          [Sequelize.col("plants_task.created_at"), "taskCreatedAt"],
          [Sequelize.col("plants_task.updated_by"), "taskUpdatedBy"],
          [Sequelize.col("plants_task.updated_at"), "taskUpdatedAt"],
        ],
        include: [
          taskInclude,
          {
            model: this.researchStages,
            as: "researchStages",
            attributes: [],
            required: false,
          },
          {
            model: this.source,
            as: "sources",
            attributes: [],
            required: false,
          }
        ],
        offset: offset,
        limit: parseInt(limit),
        order: [sortingSet],
      };

      let plantWhereCondition: { [k: string]: any } = {};
      let conditionCheck = false;

      //----------------------------------------------------------
      // const [plantTaskIdObj,mataData] = await db.query("select a.id as id from plants_tasks a, (select plant_id, max(id) as id  from plants_tasks group by plant_id) b where a.plant_id = b.plant_id and a.id = b.id");
      // let plantTaskIds = plantTaskIdObj.map((data: { [k: string]: any }) => data.id);
      // if(plantTaskIds.length){
      // 	plantWhereCondition["$plants_task.id$"] = {
      // 		[Op.in]: plantTaskIds
      // 		}
      // }
      //----------------------------------------------------------

      if (request.body.searchColumnList && request.body.searchString) {
        let tempArSet = [];
        request.body.searchColumnList.forEach((columnName) => {
          let tempData: { [k: string]: any } = {};
          if (columnName == "commonName") {
            tempData.name = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }
          if (columnName == "scientificName") {
            tempData.scientific_name = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }
          if (Object.keys(tempData).length) tempArSet.push(tempData);
        });
        if (tempArSet.length) {
          conditionCheck = true;

          plantWhereCondition = { [Op.or]: tempArSet };
        }
      }

      if (request.body.sourceDatabase) {
        plantWhereCondition.source_database = request.body.sourceDatabase;
      }

      if (request.body.currentStatus) {
        plantWhereCondition.status = request.body.currentStatus;
      }

      if (request.body.assignedTo) {
        plantWhereCondition["$plants_task.assigned_to$"] =
          request.body.assignedTo;
      }

      if (request.body.assignedFrom) {
        plantWhereCondition["$plants_task.created_by$"] =
          request.body.assignedFrom;
      }

      if (request.body.taskStatus) {
        plantWhereCondition["$plants_task.status$"] = request.body.taskStatus;
      }

      if (request.body.lastUpdatedBy) {
        plantWhereCondition["$plants_task.updated_by$"] =
          request.body.lastUpdatedBy;
      }

      if (request.body.dueDate) {
        request.body.dueDate = request.body.dueDate.split("-");
        if (request.body.dueDate[0] && request.body.dueDate[1]) {
          plantWhereCondition["$plants_task.due_date$"] = {
            [Op.gte]:
              moment(new Date(+request.body.dueDate[0])).format("YYYY-MM-DD") +
              " 00:00:00",
            [Op.lte]:
              moment(new Date(+request.body.dueDate[1])).format("YYYY-MM-DD") +
              " 23:59:59",
          };
        }
      }

      if (request.body.assignedPeriod) {
        request.body.assignedPeriod = request.body.assignedPeriod.split("-");
        if (request.body.assignedPeriod[0] && request.body.assignedPeriod[1]) {
          plantWhereCondition["$plants_task.assigned_at$"] = {
            [Op.gte]:
              moment(new Date(+request.body.assignedPeriod[0])).format(
                "YYYY-MM-DD"
              ) + " 00:00:00",
            [Op.lte]:
              moment(new Date(+request.body.assignedPeriod[1])).format(
                "YYYY-MM-DD"
              ) + " 23:59:59",
          };
        }
      }
      if (request.body.isLabValidated) {
        plantWhereCondition["$labSamples.id`$"] ={[Op.ne]: null }
      }
      if (request.body.lastUpdatedPeriod) {
        request.body.lastUpdatedPeriod =
          request.body.lastUpdatedPeriod.split("-");
        if (
          request.body.lastUpdatedPeriod[0] &&
          request.body.lastUpdatedPeriod[1]
        ) {
          plantWhereCondition["$plants_task.updated_at$"] = {
            [Op.gte]:
              moment(new Date(+request.body.lastUpdatedPeriod[0])).format(
                "YYYY-MM-DD"
              ) + " 00:00:00",
            [Op.lte]:
              moment(new Date(+request.body.lastUpdatedPeriod[1])).format(
                "YYYY-MM-DD"
              ) + " 23:59:59",
          };
        }
      }

      if (Object.keys(plantWhereCondition).length || conditionCheck) {
        condition.where = plantWhereCondition;
      }

      // console.log("condition ==>",JSON.stringify(condition));

      let plantsData = await this.plants.findAll(condition);

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;

      let plantsCount = await this.plants.count(condition);

      plantsData = JSON.parse(JSON.stringify(plantsData));
      // console.log("plantsData ==>",plantsData);

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = plantsCount;
      tempData.rowList = [];
      let userIds: number[] = [];

      plantsData.forEach((dataSet) => {
        userIds.push(dataSet.assignedTo, dataSet.taskUpdatedBy);
      });

      let usersDetail = await this.users.findAll({
        attributes: [
          "id",
          "email",
          "first_name",
          "last_name",
          "created_at",
          "updated_at",
          [Sequelize.col("usersProfiles.phone"), "phone"],
          [Sequelize.col("usersProfiles.address"), "address"],
          [Sequelize.col("usersProfiles.avatar"), "avatar"],
        ],
        include: [
          {
            model: this.usersProfiles,
            as: "usersProfiles",
            attributes: [],
            required: false,
          },
        ],
        where: {
          id: {
            [Op.in]: _.uniq(userIds),
          },
        },
      });
      let userObj = {};

      usersDetail = JSON.parse(JSON.stringify(usersDetail));

      usersDetail.forEach((data) => {
        userObj[data.id] = data;
      });

      plantsData.forEach((dataSet) => {
        let data: { [k: string]: any } = {};

        data.commonName = {
          label: dataSet.commonName,
        };

        data.scientificName = {
          label: dataSet.scientificName,
        };

        data.currentStatus = {
          label: dataSet.statusName,
        };

        data.assignedTo = {
          label: userObj[dataSet.assignedTo]
            ? userObj[dataSet.assignedTo].first_name +
            (userObj[dataSet.assignedTo].last_name
              ? " " + userObj[dataSet.assignedTo].last_name
              : "")
            : null,
          date: dataSet.taskAssignedAt
            ? moment(dataSet.taskAssignedAt).format("x")
            : dataSet.taskAssignedAt,
          avatar:
            userObj[dataSet.assignedTo] && userObj[dataSet.assignedTo].avatar
              ? userObj[dataSet.assignedTo].avatar
              : null,
        };

        data.lastUpdatedBy = {
          label: userObj[dataSet.taskUpdatedBy]
            ? userObj[dataSet.taskUpdatedBy].first_name +
            (userObj[dataSet.taskUpdatedBy].last_name
              ? " " + userObj[dataSet.taskUpdatedBy].last_name
              : "")
            : null,
          date: dataSet.taskUpdatedAt
            ? moment(dataSet.taskUpdatedAt).format("x")
            : dataSet.taskUpdatedAt,
          avatar:
            userObj[dataSet.taskUpdatedBy] &&
              userObj[dataSet.taskUpdatedBy].avatar
              ? userObj[dataSet.taskUpdatedBy].avatar
              : null,
        };

        data.dueDate = {
          date: dataSet.dueDate
            ? moment(dataSet.dueDate).format("x")
            : dataSet.dueDate,
        };

        data.source = {
          value: dataSet.sourceDatabase,
          label: dataSet.sourceDatabase,
        };

        data.currentComment = {
          label: dataSet.comment,
        };

        tempData.rowList.push({
          id: dataSet.plantId,
          data: data,
        });
      });

      return callback(false, tempData);
    } catch (error) {
      console.log(error);
      createLog(error, "getPlantTaskList", request.body, "plantModel");
      return callback(true, error);
    }
  }

  public async getPlantTaskDetail(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsData = await this.plants.findOne({
        where: { id: plantId },
        attributes: [
          ["id", "plantId"],
          ["scientific_name", "scientificName"],
          ["source_database", "sourceDatabase"],
          ["status", "statusId"],
          ["created_by", "createdBy"],
          ["created_at", "createdAt"],
          ["updated_by", "updatedBy"],
          [Sequelize.col("statusTable.name"), "statusName"],
          [Sequelize.col("plants_task.assigned_to"), "assignedTo"],
          [Sequelize.col("plants_task.comment"), "comment"],
          [Sequelize.col("plants_task.due_date"), "dueDate"],
          [Sequelize.col("plants_task.status"), "taskStatus"],
          [Sequelize.col("plants_task.created_by"), "taskCreatedBy"],
          [Sequelize.col("plants_task.created_at"), "taskCreatedAt"],
          [Sequelize.col("plants_task.updated_by"), "taskUpdatedAt"],
        ],
        include: [
          {
            model: this.plantsTasks,
            as: "plants_task",
            attributes: [],
            required: true,
          },
          {
            model: this.status,
            as: "statusTable",
            attributes: [],
            required: true,
          },
        ],
      });

      plantsData = JSON.parse(JSON.stringify(plantsData));
      if (Object.keys(plantsData).length) {
        plantsData.createdAt = plantsData.createdAt
          ? moment(plantsData.createdAt).format("x")
          : plantsData.createdAt;
        plantsData.updatedAt = plantsData.updatedAt
          ? moment(plantsData.updatedAt).format("x")
          : plantsData.updatedAt;
        plantsData.taskCreatedAt = plantsData.taskCreatedAt
          ? moment(plantsData.taskCreatedAt).format("x")
          : plantsData.taskCreatedAt;
        plantsData.taskUpdatedAt = plantsData.taskUpdatedAt
          ? moment(plantsData.taskUpdatedAt).format("x")
          : plantsData.taskUpdatedAt;
      }

      return callback(false, plantsData);
    } catch (error) {
      createLog(
        error,
        "getPlantTaskDetail",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async deletePlantTaskByid(
    plantTaskId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsTasks.destroy({
        where: { id: plantTaskId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deletePlantTaskByid",
        { plantTaskId: plantTaskId },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async deletePlantTask(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsTasks.destroy({
        where: { plant_id: plantId },
      });

      return callback(false);
    } catch (error) {
      createLog(error, "deletePlantTask", { plantId: plantId }, "plantModel");
      return callback(true);
    }
  }

  public async addPlantRegions(
    regionsData: addPlantRegions,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        plant_id: regionsData.plantId,
        region_id: regionsData.regionId,
        created_by: regionsData.createdBy,
      };

      let plantsRegionsData = await this.plantsRegions.create(dbSet);

      if (plantsRegionsData.id) {
        error = false;
      }

      return callback(error, plantsRegionsData.id);
    } catch (error) {
      createLog(error, "addPlantRegions", regionsData, "plantModel");
      return callback(true);
    }
  }

  public async getPlantRegionsList(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsRegionsData = await this.plantsRegions.findAll({
        where: { plant_id: plantId },
      });

      plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
      if (Object.keys(plantsRegionsData).length) {
        plantsRegionsData.forEach((data) => {
          data.createdAt = data.createdAt
            ? moment(data.createdAt).format("x")
            : data.createdAt;
          data.updatedAt = data.updatedAt
            ? moment(data.updatedAt).format("x")
            : data.updatedAt;
        });
      }
      return callback(false, plantsRegionsData);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantRegionsList",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantRegionsDetail(
    plantRegionId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsRegionsData = await this.plantsRegions.findOne({
        where: { id: plantRegionId },
      });

      plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
      if (Object.keys(plantsRegionsData).length) {
        plantsRegionsData.createdAt = plantsRegionsData.createdAt
          ? moment(plantsRegionsData.createdAt).format("x")
          : plantsRegionsData.createdAt;
        plantsRegionsData.updatedAt = plantsRegionsData.updatedAt
          ? moment(plantsRegionsData.updatedAt).format("x")
          : plantsRegionsData.updatedAt;
      }
      return callback(false, plantsRegionsData);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantRegionsDetail",
        { plantRegionId: plantRegionId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async addFunctionalities(
    functionalitiesData: AddFunctionalities,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        plant_id: functionalitiesData.plantId,
        plant_part_id: functionalitiesData.plantPartId,
        functionality_id: functionalitiesData.functionalityId,
        explanation: functionalitiesData.explanation,
        bio_active_compounds: functionalitiesData.bioActiveCompounds,
        comment: functionalitiesData.comment,
        edible_parts: functionalitiesData.edibleParts,
        source_id: functionalitiesData.sourceId,
        source_link: functionalitiesData.sourceLink,
        created_by: functionalitiesData.createdBy,
      };

      let plantsFunctionalities = await this.plantsFunctionalities.create(
        dbSet
      );

      if (plantsFunctionalities.id) {
        error = false;
      }

      return callback(error, plantsFunctionalities.id);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "addFunctionalities",
        { functionalitiesData: functionalitiesData },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async updatePlantFunctionalities(
    functionalitiesData: UpdateFunctionalities,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      let dbSet: { [k: string]: any } = {
        updated_by: functionalitiesData.updatedBy,
      };

      if (functionalitiesData.plantId !== null) {
        dbSet.plant_id = functionalitiesData.plantId;
      }

      if (functionalitiesData.plantPartId !== null) {
        dbSet.plant_part_id = functionalitiesData.plantPartId;
      }

      if (functionalitiesData.functionalityId !== null) {
        dbSet.functionality_id = functionalitiesData.functionalityId;
      }

      if (functionalitiesData.explanation !== null) {
        dbSet.explanation = functionalitiesData.explanation;
      }

      if (functionalitiesData.bioActiveCompounds !== null) {
        dbSet.bio_active_compounds = functionalitiesData.bioActiveCompounds;
      }

      if (functionalitiesData.comment !== null) {
        dbSet.comment = functionalitiesData.comment;
      }

      if (functionalitiesData.sourceId !== null) {
        dbSet.source_id = functionalitiesData.sourceId;
      }

      if (functionalitiesData.sourceLink !== null) {
        dbSet.source_link = functionalitiesData.sourceLink;
      }

      if (functionalitiesData.edibleParts !== null) {
        dbSet.edible_parts = functionalitiesData.edibleParts;
      }

      await this.plantsFunctionalities.update(dbSet, {
        where: {
          id: functionalitiesData.plantFunctionalitiesId,
        },
      });

      return callback(error, functionalitiesData.plantFunctionalitiesId);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updatePlantFunctionalities",
        { functionalitiesData: functionalitiesData },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantFunctionalities(
    plantId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      //let limit = request.body.limit ? request.body.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      //let offset = 0 + (page - 1) * limit;

      let plantsFunctionalities = await this.plantsFunctionalities.findAll({
        attributes: [
          "id",
          "plant_id",
          "bio_active_compounds",
          "comment",
          "explanation",
          "plant_part_id",
          "functionality_id",
          "source_id",
          "source_link",
          "functionality_sheet",
          "functionality_sheet_path",
          [Sequelize.col("sources.name"), "source_name"],
          [Sequelize.col("functionalities.name"), "plant_functionalities_name"],
          [Sequelize.col("plantsParts.name"), "plant_part_name"],
          [Sequelize.col("plants.name"), "plant_name"],
        ],
        include: [
          {
            model: this.functionalities,
            as: "functionalities",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: false,
          },
          {
            model: this.source,
            as: "sources",
            attributes: [],
            required: false,
          },
          {
            model: this.plants,
            as: "plants",
            attributes: [],
            required: false,
          },
        ],
        where: { plant_id: plantId },
        //offset: offset,
        //limit: parseInt(limit),
        order: [["id", "DESC"]],
      });

      plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.plantsFunctionalities.count({
        where: { plant_id: plantId },
      });
      dataSet.rowList = [];
      if (Object.keys(plantsFunctionalities).length) {
        plantsFunctionalities.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          tempData.bioActiveCompounds = {
            label: data.bio_active_compounds,
          };

          tempData.comment = {
            label: data.comment,
          };

          tempData.plantId = {
            value: data.plant_id,
            label: data.plant_name,
          };

          tempData.explanation = {
            label: data.explanation,
          };

          tempData.functionality = {
            value: data.functionality_id,
            label: data.plant_functionalities_name,
          };

          tempData.plantPart = {
            value: data.plant_part_id,
            label: data.plant_part_name,
          };

          tempData.source = {
            value: data.source_id,
            label: data.source_name,
          };

          tempData.sourceLink = {
            label: data.source_link,
          };
          tempData.functionality_sheet = {
            label: data.functionality_sheet,
          };
          tempData.functionality_sheet_path = {
            label: data.functionality_sheet_path?process.env.S3_BUCKET_URL + "/" + process.env.PLANT_FUNCTIONALITY_SHEET_URL + data.id + "/" + data.functionality_sheet_path : ""

          };                    

          dataSet.rowList.push({
            id: data.id,
            data: tempData,
          });
        });
      }
      return callback(false, dataSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantFunctionalities",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getReplacementfunctionalityData(
    plantFunctionalityId: number
  ): Promise<any> {
    let returnData = {};
    try {
      let plantsFunctionalities = await this.plantsFunctionalities.findOne({
        attributes: [
          ["bio_active_compounds", "bioActiveCompounds"],
          ["functionality_id", "functionalityId"],
          ["source_id", "sourceId"],
          ["source_id", "sourceId"],
          ["source_link", "sourceLink"],
          ["explanation", "explanation"],
          [Sequelize.col("sources.name"), "sourceName"],
          [Sequelize.col("functionalities.name"), "functionalityName"],
        ],
        include: [
          {
            model: this.functionalities,
            as: "functionalities",
            attributes: [],
            required: false,
          },
          {
            model: this.source,
            as: "sources",
            attributes: [],
            required: false,
          },
        ],
        where: { id: plantFunctionalityId },
      });

      returnData = JSON.parse(JSON.stringify(plantsFunctionalities));

      return returnData;
    } catch (error) {
      createLog(
        error,
        "getReplacementfunctionalityData",
        { plantFunctionalityId: plantFunctionalityId },
        "plantModel"
      );
      return returnData;
    }
  }

  public async getPlantFunctionalitiesByFunctionalityId(
    plantId: number,
    functionalitiesId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let plantsFunctionalities = await this.plantsFunctionalities.findAll({
        attributes: [
          "id",
          "plant_id",
          "bio_active_compounds",
          "comment",
          "explanation",
          "plant_part_id",
          "functionality_id",
          "source_id",
          "source_link",
          [Sequelize.col("sources.name"), "source_name"],
          [Sequelize.col("functionalities.name"), "plant_functionalities_name"],
          [Sequelize.col("plantsParts.name"), "plant_part_name"],
          [Sequelize.col("plants.name"), "plant_name"],
        ],
        include: [
          {
            model: this.functionalities,
            as: "functionalities",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: false,
          },
          {
            model: this.source,
            as: "sources",
            attributes: [],
            required: false,
          },
          {
            model: this.plants,
            as: "plants",
            attributes: [],
            required: false,
          },
        ],
        where: {
          plant_id: plantId,
          functionality_id: functionalitiesId,
        },
        offset: offset,
        limit: parseInt(limit),
        order: [["id", "DESC"]],
      });

      plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.plantsFunctionalities.count({
        where: { plant_id: plantId },
      });
      dataSet.rowList = [];
      if (Object.keys(plantsFunctionalities).length) {
        plantsFunctionalities.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          tempData.bioActiveCompounds = {
            label: data.bio_active_compounds,
          };

          tempData.comment = {
            label: data.comment,
          };

          tempData.plantId = {
            value: data.plant_id,
            label: data.plant_name,
          };

          tempData.explanation = {
            label: data.explanation,
          };

          tempData.functionality = {
            value: data.functionality_id,
            label: data.plant_functionalities_name,
          };

          tempData.plantPart = {
            value: data.plant_part_id,
            label: data.plant_part_name,
          };

          tempData.source = {
            value: data.source_id,
            label: data.source_name,
          };

          tempData.sourceLink = {
            label: data.source_link,
          };

          dataSet.rowList.push({
            id: data.id,
            data: tempData,
          });
        });
      }
      return callback(false, dataSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantFunctionalitiesByFunctionalityId",
        { plantId: plantId, functionalitiesId: functionalitiesId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantFunctionalitiesByPlantPartId(
    plantId: number,
    plantPartId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsFunctionalities = await this.plantsFunctionalities.findAll({
        where: { plant_id: plantId, plant_part_id: plantPartId },
      });

      plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
      if (Object.keys(plantsFunctionalities).length) {
        plantsFunctionalities.forEach((data) => {
          data.createdAt = data.createdAt
            ? moment(data.createdAt).format("x")
            : data.createdAt;
          data.updatedAt = data.updatedAt
            ? moment(data.updatedAt).format("x")
            : data.updatedAt;
        });
      }
      return callback(false, plantsFunctionalities);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantFunctionalitiesByPlantPartId",
        { plantId: plantId, plantPartId: plantPartId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantFunctionalitiesDetail(
    plantFunctionalitiesId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsFunctionalities = await this.plantsFunctionalities.findOne({
        where: { id: plantFunctionalitiesId },
      });

      plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
      if (Object.keys(plantsFunctionalities).length) {
        plantsFunctionalities.createdAt = plantsFunctionalities.createdAt
          ? moment(plantsFunctionalities.createdAt).format("x")
          : plantsFunctionalities.createdAt;
        plantsFunctionalities.updatedAt = plantsFunctionalities.updatedAt
          ? moment(plantsFunctionalities.updatedAt).format("x")
          : plantsFunctionalities.updatedAt;
      }

      return callback(false, plantsFunctionalities);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantFunctionalitiesDetail",
        { plantFunctionalitiesId: plantFunctionalitiesId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async deleteFunctionalitiesByid(
    plantFunctionalitiesId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsFunctionalities.destroy({
        where: { id: plantFunctionalitiesId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFunctionalitiesByid",
        { plantFunctionalitiesId: plantFunctionalitiesId },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async deleteFunctionalities(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsFunctionalities.destroy({
        where: { plant_id: plantId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFunctionalities",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async deleteFunctionalitiesByPlantPartId(
    plantId: number,
    plantPartId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsFunctionalities.destroy({
        where: { plant_id: plantId, plant_part_id: plantPartId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFunctionalitiesByPlantPartId",
        { plantId: plantId, plantPartId: plantPartId },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async sourceIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id };

      let categoryData = await this.source.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(error, "sourceIsExist", { source: id }, "plantModel");
      return callback(true, error);
    }
  }

  public async seachTasks(searchObject, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      condition = {
        attributes: [
          ["id", "plantId"],
          ["scientific_name", "scientificName"],
          ["source_database", "sourceId"],
          ["status", "statusId"],
          [Sequelize.col("statusTable.name"), "statusName"],
        ],
        include: [
          {
            model: this.status,
            as: "statusTable",
            attributes: [],
            required: true,
          },
        ],
        order: [[Sequelize.literal("plants.id"), "DESC"]],
      };

      let plantWhereCondition: { [k: string]: any } = {};

      if (searchObject.scientificName) {
        plantWhereCondition.scientific_name = {
          [Op.like]: "%" + searchObject.scientificName + "%",
        };
      }

      if (!_.isEmpty(plantWhereCondition)) {
        condition.where = plantWhereCondition;
      }

      let plantsData = await this.plants.findAll(condition);

      plantsData = JSON.parse(JSON.stringify(plantsData));

      return callback(false, plantsData);
    } catch (error) {
      createLog(
        error,
        "seachTasks",
        { searchObject: searchObject },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async seachPlantsReplacement(
    functionalitiesId: number,
    searchObject,
    callback: Function
  ): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let uniqueSet: { [k: string]: any } = {};
      let searchKey = searchObject.searchKey ? searchObject.searchKey : "";
      let conditionScientificName: { [k: string]: any } = {};

      condition = {
        attributes: [
          [Sequelize.literal("DISTINCT plants.id"), "plantId"],
          [Sequelize.col("plants.name"), "plantName"],
          [Sequelize.col("plants.scientific_name"), "scientificName"],
          [Sequelize.literal("bio_active_compounds"), "bioActiveCompounds"],
          [
            Sequelize.literal(
              "CASE WHEN (name != '' AND scientific_name != '') THEN CONCAT(name, '- (', scientific_name,')' ) WHEN (name = '' AND scientific_name != '') THEN scientific_name ELSE name END "
            ),
            "name",
          ],
        ],
        include: [
          {
            model: this.plantsFunctionalities,
            as: "plantsFunctionalities",
            attributes: [],
            required: false,
          },
        ],
        order: [[Sequelize.literal("plants.id"), "DESC"]],
        raw: true,
      };

      let plantWhereCondition: { [k: string]: any } = {};

      if (searchObject !== null)
        plantWhereCondition.name = Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("name")),
          "LIKE",
          "%" + searchKey.toLowerCase() + "%"
        );
      plantWhereCondition.name = { [Op.like]: "%" + searchKey + "%" };
      plantWhereCondition.scientific_name = {
        [Op.like]: "%" + searchKey + "%",
      };
      plantWhereCondition = { [Op.or]: plantWhereCondition };
      plantWhereCondition["$plantsFunctionalities.functionality_id$"] =
        functionalitiesId;

      if (!_.isEmpty(plantWhereCondition)) {
        condition.where = plantWhereCondition;
      }
      let plantsData = await this.plants.findAll(condition);
      plantsData = JSON.parse(JSON.stringify(plantsData));

      let responseSet = [];

      if (plantsData !== null) {
        plantsData.forEach((element, i) => {
          responseSet.push({
            value: element.plantId,
            label: element.name,
          });
        });
      }

      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "seachPlantsReplacement",
        { functionalitiesId: functionalitiesId, searchObject: searchObject },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  //   public async searchPlantsReplacementSuggestions(
  //     additiveId: number,
  //     request: Request,
  //     callback: Function
  //   ): Promise<any> {
  //     try {
  //       let [plantData, metaData] = await db.query(
  //         " Select DISTINCT(plant.id) AS plantId, plant.name AS plantName, f.name AS functionalityName, f.id AS functionalityId, pe.name AS plantPartName, pe.id AS plantPartId from plants_functionalities AS pf" +
  //           " JOIN plants_parts AS pe ON pe.id = pf.plant_part_id" +
  //           " JOIN functionalities AS f ON f.id = pf.functionality_id " +
  //           " JOIN plants AS plant ON plant.id = pf.plant_id " +
  //           " JOIN additives ON additives.functionality_id =  pf.functionality_id " +
  //           " WHERE additives.id =" +
  //           additiveId +
  //           " AND plant.id NOT IN (Select plant_id from plants_extractions join additives_plant_replacements as apr on apr.plant_extraction_id = plants_extractions.id where apr.additive_id = " +
  //           additiveId +
  //           ")" +
  //           " ORDER BY pe.created_at, plant.id DESC LIMIT 3"
  //       );

  //       plantData = JSON.parse(JSON.stringify(plantData));

  //       let dataSet: { [k: string]: any } = {};
  //       dataSet.page = 0;
  //       dataSet.totalResultCount = plantData.length;
  //       dataSet.rowList = [];

  //       if (plantData.length > 0 && plantData !== null) {
  //         plantData.forEach((element: any) => {
  //           let tempData: { [k: string]: any } = {};
  //           tempData.plantId = {
  //             value: element.plantId,
  //             label: element.plantId.toString(),
  //           };
  //           tempData.plantName = {
  //             value: element.plantId,
  //             label: element.plantName,
  //           };
  //           tempData.functionalityName = {
  //             value: element.functionalityId,
  //             label: element.functionalityName,
  //           };
  //           tempData.plantPartName = {
  //             value: element.plantPartId,
  //             label: element.plantPartName,
  //           };

  //           dataSet.rowList.push({
  //             id: element.plantId,
  //             data: tempData,
  //           });
  //         });
  //       }

  //       return callback(false, dataSet);
  //     } catch (error) {
  //       console.log(error);
  //       createLog(
  //         error,
  //         "searchPlantsReplacementSuggestions",
  //         { additiveId: additiveId },
  //         "plantModel"
  //       );
  //       return callback(true, error);
  //     }
  //   }


  public async searchPlantsReplacementSuggestions(additiveId: number, request: Request, callback: Function): Promise<any> {
    try {

      // let [plantData, metaData] = await db.query(
      // 	"Select DISTINCT(plant.id) as plantId, plant.name as plantName, f.name as functionalityName, f.id as functionalityId, pe.name as plantPartName, pe.id as plantPartId from plants_functionalities as pf join plants_parts as pe on pe.id = pf.plant_part_id join functionalities as f on f.id = pf.functionality_id join plants as plant on plant.id = pf.plant_id where pf.functionality_id = " + functionalitiesId + " order by pe.created_at, plant.id desc limit 3"
      // );

      if (!additiveId) return callback(true, "ADTIVE0007");
      let page = request.body.page || 1;

      let suggestionWhereCondition: { [k: string]: any } = {};
      let condition: { [k: string]: any } = {};

      suggestionWhereCondition["$additives.id$"] = additiveId;
      //suggestionWhereCondition["$plants1.id$"] = { [Op.notIn]: Sequelize.literal("(Select plant_id from plants_extractions join additives_plant_replacements as apr on apr.plant_extraction_id = plants_extractions.id where apr.additive_id = " + additiveId + ")") }
      suggestionWhereCondition["$plants_physicochemical_properties.plant_extraction_id$"] = {
        [Op.notIn]: Sequelize.literal(`(SELECT pe.id FROM plants_extractions AS pe JOIN additives_plant_replacements AS apr ON apr.plant_extraction_id = pe.id WHERE apr.additive_id = ${additiveId})`)
      };


      if (request.body) {
        for (var key in request.body) {
          if (request.body.hasOwnProperty(key)) {
            let plant = PLANT_PROPERTY.find(plant => key == plant.ID);

            if (!plant) return callback(true, 'PLANT0068');

            let minValue = parseFloat(request.body[key].min);
            let maxValue = parseFloat(request.body[key].max);

            const [min, max] = minValue > maxValue ? [maxValue, minValue] : [minValue, maxValue];

            if (min && max) { //If both min and max value are coming then we are finding range
              condition.group = [Sequelize.literal('plantExtractionId')];
              suggestionWhereCondition[`$${plant.DbTable}.${plant.DbName}$`] = { [Op.between]: [min, max] };
            } else {
              if (min || max) { //If only min or max value then finding absolute value of the parameter
                condition.group = [Sequelize.literal('plantExtractionId')];
                suggestionWhereCondition[`$${plant.DbTable}.${plant.DbName}$`] = min ? min : max;
              };
            };
          }
        }
      };

      if (request.params && request.params.plantId && parseInt(request.params.plantId)) {
        suggestionWhereCondition["$plants1.id$"] = parseInt(request.params.plantId);
      };

      condition.attributes = [
        [Sequelize.col("plants1.id"), "plantId"],
        [Sequelize.col("plants1.name"), "plantName"],
        [Sequelize.col("functionalities.name"), "functionalityName"],
        [Sequelize.col("functionalities.id"), "functionalityId"],
        [Sequelize.col("plantsParts.name"), "plantPartName1"],
        [Sequelize.col("plantsParts.id"), "plantPartId1"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantPart.name"), "plantPartName2"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantPart.id"), "plantPartId2"],
        [Sequelize.col("plants_physicochemical_properties.boiling_point"), "bp"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction.id"), "plantExtractionId"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction.preparation"), "preparation"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantSubPart.id"), "plantSubPartId"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantSubPart.name"), "plantSubPartName"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantPartForms.id"), "plantPartFormId"],
        [Sequelize.col("plants_physicochemical_properties->physicoPlantsExtraction->extractionPlantPartForms.name"), "plantPartFormName"],
      ];

      condition.include = [
        {
          model: this.plantsParts,
          as: "plantsParts",
          attributes: [],
          required: false,
        },
        {
          model: this.functionalities,
          as: "functionalities",
          attributes: [],
          required: false,
        },
        {
          model: this.plants,
          as: "plants1",
          attributes: [],
          required: false,
        },
        {
          model: this.plantsPhysico,
          as: "plants_physicochemical_properties",
          attributes: [],
          required: false,
          include: [
            {
              model: this.plantsExtraction,
              as: "physicoPlantsExtraction",
              attributes: [],
              required: false,
              group: ["id"],
              include: [
                {
                  model: this.plantsParts,
                  as: "extractionPlantPart",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.subParts,
                  as: "extractionPlantSubPart",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.forms,
                  as: "extractionPlantPartForms",
                  attributes: [],
                  required: false,
                },
              ]
            },
          ]
        },
        {
          model: this.additives,
          as: "additives",
          attributes: [],
          required: false,
        },
      ];

      condition.order = [
        [Sequelize.literal("plantsParts.created_at"), "DESC"],
        [Sequelize.literal("plants1.id"), "DESC"]
      ];

      condition.limit = 10;
      condition.where = suggestionWhereCondition;

      let plantData = await this.plantsFunctionalities.findAll(condition);

      plantData = JSON.parse(JSON.stringify(plantData));

      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = plantData.length;
      dataSet.rowList = [];

      if (plantData.length > 0 && plantData !== null) {
        plantData.forEach((element: any) => {

          let tempData: { [k: string]: any } = {};

          tempData.plantId = {
            value: element.plantId,
            label: element.plantId.toString()
          }
          tempData.plantName = {
            value: element.plantId,
            label: element.plantName
          }
          tempData.functionalityName = {
            value: element.functionalityId,
            label: element.functionalityName
          }
          tempData.plantPartName = { //Showing plant part on the basis of filter
            value: element.plantPartId2 ? element.plantPartId2 : element.plantPartId1 ? element.plantPartId1 : '',
            label: element.plantPartName2 ? element.plantPartName2 : element.plantPartName1 ? element.plantPartName1 : ''
          }
          tempData.preparation = {
            label: element.preparation ? element.preparation : ""
          }
          tempData.plantSubPart = {
            value: element.plantSubPartId ? element.plantSubPartId : "",
            label: element.plantSubPartName ? element.plantSubPartName : ""
          }
          tempData.plantPartForm = {
            value: element.plantPartFormId ? element.plantPartFormId : "",
            label: element.plantPartFormName ? element.plantPartFormName : ""
          }
          tempData.plantExtraction = {
            value: element.plantExtractionId ? element.plantExtractionId : "",
            label: element.plantExtractionId ? element.plantExtractionId.toString() : ""
          }

          dataSet.rowList.push({
            id: element.plantId,
            data: tempData
          });

        });
     
      }

      return callback(false, dataSet.rowList.length ? "PLANT0059" : "GEN0009", dataSet);

    } catch (error) {
      console.log(error);

      return callback(true, error)
    }
  }

  public async saveFileData(files, callback: Function): Promise<any> {
    try {
      let error = true;

      let imagesData = await this.plantsImages.bulkCreate(files);

      imagesData = JSON.parse(JSON.stringify(imagesData));

      if (imagesData !== null) {
        error = false;
      }

      return callback(error, imagesData);
    } catch (error) {
      createLog(error, "saveFileData", { files: files }, "plantModel");
      return callback(true);
    }
  }

  public async setDefaultImage(data, callback: Function): Promise<any> {
    try {
      let error = true;

      await this.plantsImages.update(
        { default: 0 },
        {
          where: {
            plant_id: data.plantId,
          },
        }
      );

      let imagesData = await this.plantsImages.update(
        { default: 1 },
        {
          where: {
            id: data.plantImageId,
            plant_id: data.plantId,
          },
        }
      );

      if (imagesData !== null) {
        error = false;
      }

      return callback(error);
    } catch (error) {
      createLog(error, "setDefaultImage", { data: data }, "plantModel");
      return callback(true);
    }
  }

  public async deleteImagePlant(
    imageId: number,
    callback: Function
  ): Promise<any> {
    try {
      console.log(imageId);

      await this.plantsImages.update(
        { status: 2 },
        {
          where: { id: imageId },
        }
      );

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(error, "deleteImagePlant", { imageId: imageId }, "plantModel");
      return callback(true);
    }
  }

  public async getImagePlantList(
    plantId: number,
    statusId: any,
    callback: Function
  ): Promise<any> {
    try {
      let plantsImages = await this.plantsImages.findAll({
        attributes: [
          ["id", "plantImageId"],
          ["plant_id", "plantId"],
          ["file_name", "fileName"],
          ["file_path", "filePath"],
          ["default", "default"],
          ["status", "status"],
          ["created_at", "createdAt"],
          ["created_by", "createdBy"],
          ["updated_at", "updatedAt"],
          ["updated_by", "updatedBy"],
        ],
        order: [["default", "DESC"]],
        where: { plant_id: plantId, status: statusId },
      });

      plantsImages = JSON.parse(JSON.stringify(plantsImages));
      if (Object.keys(plantsImages).length) {
        plantsImages.forEach((data) => {
          data.createdAt = data.createdAt
            ? moment(data.createdAt).format("x")
            : data.createdAt;
          data.updatedAt = data.updatedAt
            ? moment(data.updatedAt).format("x")
            : data.updatedAt;
        });
      }
      return callback(false, plantsImages);
    } catch (error) {
      createLog(
        error,
        "getImagePlantList",
        { plantId: plantId, statusId: statusId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getImagePlantDetail(
    imageId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsImages = await this.plantsImages.findOne({
        where: { id: imageId },
      });

      plantsImages = JSON.parse(JSON.stringify(plantsImages));
      if (Object.keys(plantsImages).length) {
        plantsImages.createdAt = plantsImages.createdAt
          ? moment(plantsImages.createdAt).format("x")
          : plantsImages.createdAt;
        plantsImages.updatedAt = plantsImages.updatedAt
          ? moment(plantsImages.updatedAt).format("x")
          : plantsImages.updatedAt;
      }
      return callback(false, plantsImages);
    } catch (error) {
      createLog(
        error,
        "getImagePlantDetail",
        { imageId: imageId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async updatePhysicoChemicalPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsPhysico.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsPhysico.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsPhysico.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updatePhysicoChemicalPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async updateNutrionalInformationPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsNutrional.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsNutrional.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsNutrional.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateNutrionalInformationPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async updateOrganolepticPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsOrganoleptic.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsOrganoleptic.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsOrganoleptic.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateOrganolepticPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async updateToxicologyPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsToxicity.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsToxicity.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsToxicity.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateToxicologyPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async updateSustainabilityPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsSustainability.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsSustainability.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsSustainability.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateSustainabilityPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async updateAyurvedaPlant(
    plantData,
    callback: Function
  ): Promise<any> {
    try {
      let plantsSet = await this.plantsAyurveda.findOne({
        where: {
          plant_id: plantData.plant_id,
          plant_part_id: plantData.plant_part_id,
        },
      });

      if (plantsSet !== null) {
        delete plantData.created_by;
        await this.plantsAyurveda.update(plantData, {
          where: {
            plant_id: plantData.plant_id,
            plant_part_id: plantData.plant_part_id,
          },
        });
      } else {
        delete plantData.updated_by;
        await this.plantsAyurveda.create(plantData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateAyurvedaPlant",
        { plantData: plantData },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async getPlantProperties(
    plantExtractionId: number,
    plantId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let plantProperty: { [k: string]: any } = {};

      let sourceLinkData = await this.plantPreparationSourceLink.findAll({
        where: {
          plant_id: plantId,
          plant_extraction_id: plantExtractionId,
          status: IS_ACTIVE
        },
        raw: true
      }).catch(err => console.log(err));

      if (request.body.physicoChemical) {
        let plantsPhysico = await this.plantsPhysico.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["melting_freezing_point", "meltingFreezingPoint"],
            ["boiling_point", "boilingPoint"],
            ["pka", "pka"],
            ["ph_maximum_concentration", "phMaximumConcentration"],
            ["ec", "ec"],
            ["moisture", "moisture"],
            ["coefficent_of_expansion", "coefficentOfExpansion"],
            ["porosity", "porosity"],
            ["density", "density"],
            ["flammability", "flammability"],
            ["thermal_stability", "thermalStability"],
            ["viscosity", "viscosity"],
            ["gelification_emulsification", "gelificationEmulsification"],
            ["crystallization", "crystallization"],
            ["adhesive_strength", "adhesiveStrength"],
            ["cohesive_strength", "cohesiveStrength"],
            ["leavening_power", "leaveningPower"],
            ["mic_mlc_microbial", "micMlcMicrobial"],
            ["oxidation", "oxidation"],
            ["compressive_strength", "compressiveStrength"],
            ["tensile_strength", "tensileStrength"],
            ["shear_resistance", "shearResistance"],
            ["impact", "impact"],
            ["others", "others"],
            ["hlb", "hlb"],
            ["chelating_activity", "chelatingActivity"],
            ["swelling_capacity", "swellingCapacity"],
            ["water_activity", "waterActivity"],
            ["titrable_acidity", "titrableAcidity"],
            ["relative_sweetness", "relativeSweetness"],
            ["glycemic_index", "glycemicIndex"],
            ["antioxidant_acitivity", "antioxidantAcitivity"],
            ["emulsion_stability", "emulsionStability"],
            ["emulsion_ability", "emulsionAbility"],
            ["foam_ability", "foamAbility"],
            ["foam_capacity", "foamCapacity"],
            ["water_holding_capacity", "waterHoldingCapacity"],
            ["oil_holding_capacity", "oilHoldingCapacity"],
            ["least_gelation_concentration", "leastGelationConcentration"],
            ["zeta_potential", "zetaPotential"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId, plant_extraction_id: plantExtractionId },
        });
        plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));

        if (plantsPhysico) {
          plantsPhysico['swellingCapacity'] = plantsPhysico['swellingCapacity'] || Number.isInteger(plantsPhysico['swellingCapacity']) ? plantsPhysico['swellingCapacity'].toString() : '';
          plantsPhysico['titrableAcidity'] = plantsPhysico['titrableAcidity'] || Number.isInteger(plantsPhysico['titrableAcidity']) ? plantsPhysico['titrableAcidity'].toString() : '';
          plantsPhysico['relativeSweetness'] = plantsPhysico['relativeSweetness'] || Number.isInteger(plantsPhysico['relativeSweetness']) ? plantsPhysico['relativeSweetness'].toString() : '';
          plantsPhysico['glycemicIndex'] = plantsPhysico['glycemicIndex'] || Number.isInteger(plantsPhysico['glycemicIndex']) ? plantsPhysico['glycemicIndex'].toString() : '';
          plantsPhysico['chelatingActivity'] = plantsPhysico['chelatingActivity'] || Number.isInteger(plantsPhysico['chelatingActivity']) ? plantsPhysico['chelatingActivity'].toString() : '';
          if (plantsPhysico && Object.keys(plantsPhysico).length) {
            plantsPhysico.createdAt = plantsPhysico.createdAt
              ? moment(plantsPhysico.createdAt).format("x")
              : plantsPhysico.createdAt;
            plantsPhysico.updatedAt = plantsPhysico.updatedAt
              ? moment(plantsPhysico.updatedAt).format("x")
              : plantsPhysico.updatedAt;
          }
        }

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            plantsPhysico ? plantsPhysico : plantsPhysico = {};
            plantsPhysico[plantIdData.ID] = data?.source_link ? data.source_link : '';
          };
        });

        plantProperty.physicoChemical = plantsPhysico;
      }

      if (request.body.organoleptic) {
        let organoleptic = await this.plantsOrganoleptic.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["form_shape_size", "formShapeSize"],
            ["taste_purge_trap", "tastePurgeTrap"],
            ["juiciness", "juiciness"],
            ["greasiness", "greasiness"],
            ["texture", "texture"],
            ["hardness", "hardness"],
            ["plasticity", "plasticity"],
            ["elasticity", "elasticity"],
            ["smell", "smell"],
            ["sound", "sound"],
            ["color_appearance", "colorAppearance"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId, plant_extraction_id: plantExtractionId },
        });
        
        organoleptic = JSON.parse(JSON.stringify(organoleptic));

        if (organoleptic && Object.keys(organoleptic).length) {
          organoleptic.createdAt = organoleptic.createdAt
            ? moment(organoleptic.createdAt).format("x")
            : organoleptic.createdAt;
          organoleptic.updatedAt = organoleptic.updatedAt
            ? moment(organoleptic.updatedAt).format("x")
            : organoleptic.updatedAt;
        };

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            organoleptic ? organoleptic : organoleptic = {};
            organoleptic[plantIdData.ID] = data.source_link ? data.source_link : '';;
          };
        });

        plantProperty.organoleptic = organoleptic;
      }

      if (request.body.nutrional) {
        let plantsNutrional = await this.plantsNutrional.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["calories", "calories"],
            ["proteins", "proteins"],
            ["net_carbohydrates", "netCarbohydrates"],
            ["free_sugars", "freeSugars"],
            ["sodium", "sodium"],
            ["total_fats", "totalFats"],
            ["saturated_fats", "saturatedFats"],
            ["mono_insaturated_fats", "monoInsaturatedFats"],
            ["poly_insaturated_fats", "polyInsaturatedFats"],
            ["trans_fats", "transFats"],
            ["cholesterol", "cholesterol"],
            ["total_fiber", "totalFiber"],
            ["soluble_fiber", "solubleFiber"],
            ["insoluble_fiber", "insolubleFiber"],
            ["vitamins", "vitamins"],
            ["minerals", "minerals"],
            ["sourceLink", "sourceLink"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId, plant_extraction_id: plantExtractionId },
        });

        plantsNutrional = JSON.parse(JSON.stringify(plantsNutrional));

        if (plantsNutrional && Object.keys(plantsNutrional).length) {
          plantsNutrional.createdAt = plantsNutrional.createdAt
            ? moment(plantsNutrional.createdAt).format("x")
            : plantsNutrional.createdAt;
          plantsNutrional.updatedAt = plantsNutrional.updatedAt
            ? moment(plantsNutrional.updatedAt).format("x")
            : plantsNutrional.updatedAt;
        };

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            plantsNutrional ? plantsNutrional : plantsNutrional = {};
            plantsNutrional[plantIdData.ID] = data.source_link ? data.source_link : '';;
          };
        });

        plantProperty.nutrional = plantsNutrional;
      }

      if (request.body.toxicology) {
        let toxicologies = await this.plantsToxicity.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["toxicity", "toxicity"],
            ["health_related_concern", "healthRelatedConcern"],
            ["explanation", "explanation"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId, plant_extraction_id: plantExtractionId },
        });

        toxicologies = JSON.parse(JSON.stringify(toxicologies));

        if (toxicologies && Object.keys(toxicologies).length) {
          toxicologies.createdAt = toxicologies.createdAt
            ? moment(toxicologies.createdAt).format("x")
            : toxicologies.createdAt;
          toxicologies.updatedAt = toxicologies.updatedAt
            ? moment(toxicologies.updatedAt).format("x")
            : toxicologies.updatedAt;
        };

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            toxicologies ? toxicologies : toxicologies = {};
            toxicologies[plantIdData.ID] = data.source_link ? data.source_link : '';;
          };
        });

        plantProperty.toxicology = toxicologies;
      }

      if (request.body.sustainability) {
        let sustainability = await this.plantsSustainability.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["zone_availability", "zoneAvailability"],
            ["land_consumption", "landConsumption"],
            ["water_consumption", "waterConsumption"],
            ["energy_consumption", "energyConsumption"],
            ["time_consumption", "timeConsumption"],
            ["carbon_footprint", "carbonFootprint"],
            ["social_concerns", "socialConcerns"],
            ["social_concerns_explanation", "socialConcernsExplanation"],
            ["Sources_of_info", "SourcesOfInfo"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId },
        });

        sustainability = JSON.parse(JSON.stringify(sustainability));

        if (sustainability && Object.keys(sustainability).length) {
          sustainability.createdAt = sustainability.createdAt
            ? moment(sustainability.createdAt).format("x")
            : sustainability.createdAt;
          sustainability.updatedAt = sustainability.updatedAt
            ? moment(sustainability.updatedAt).format("x")
            : sustainability.updatedAt;
        };

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            sustainability ? sustainability : sustainability = {};
            sustainability[plantIdData.ID] = data.source_link ? data.source_link : '';;
          };
        });

        plantProperty.sustainability = sustainability;
      }

      if (request.body.ayurveda) {
        let ayurvedas = await this.plantsAyurveda.findOne({
          attributes: [
            ["id", "id"],
            ["plant_id", "plantId"],
            ["plant_extraction_id", "plantExtractionId"],
            ["rasa", "rasa"],
            ["guna", "guna"],
            ["dosha", "dosha"],
            ["panchabuta", "panchabuta"],
            ["temperature", "temperature"],
            ["created_at", "createdAt"],
            ["updated_at", "updatedAt"],
            ["created_by", "createdBy"],
            ["updated_by", "updatedBy"],
          ],
          where: { plant_id: plantId },
        });

        ayurvedas = JSON.parse(JSON.stringify(ayurvedas));

        if (ayurvedas && Object.keys(ayurvedas).length) {
          ayurvedas.createdAt = ayurvedas.createdAt
            ? moment(ayurvedas.createdAt).format("x")
            : ayurvedas.createdAt;
          ayurvedas.updatedAt = ayurvedas.updatedAt
            ? moment(ayurvedas.updatedAt).format("x")
            : ayurvedas.updatedAt;
        };

        sourceLinkData && sourceLinkData.length && sourceLinkData.forEach((data: any) => {
          let plantIdData = PLANT_PROPERTY_SOURCE_LINK.find((property) => property.DbName == data.field_name);
          if (plantIdData) {
            ayurvedas ? ayurvedas : ayurvedas = {};
            ayurvedas[plantIdData.ID] = data.source_link ? data.source_link : '';;
          };
        });


        plantProperty.ayurveda = ayurvedas;
      }

      return callback(false, plantProperty);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantProperties",
        { plantExtractionId: plantExtractionId, plantId: plantId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async updatePlantProperties(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = true;
      let isSourceLink = false;
      let plantObject;

      let propertyObject = this.getPropertyObject(request?.body?.propertyType);

      if (request?.body?.propertyName.includes("sourceLink") && request.body.propertyType.toLowerCase() != "nutrional") {
        isSourceLink = true;
        request.body.propertyName = request.body.propertyName.split("-")[0]
        plantObject = PLANT_PROPERTY_SOURCE_LINK.find(plant => plant.DbName == request?.body?.propertyName.trim());
      } else {
        console.log('source link not found')
        plantObject = PLANT_PROPERTY.find(plant => plant.DbName == request?.body?.propertyName);
      }
      console.log(plantObject);
      console.log(propertyObject)
      if (!plantObject || !propertyObject) {
        return callback(check, "PLANT0071");
      };

      let setDb: { [k: string]: any } = {};

      if (isSourceLink) {
        let sourceLinkData = await this.plantPreparationSourceLink.findOne({
          where: {
            plant_id: request?.body?.plantId,
            plant_extraction_id: request?.body?.plantExtractionId,
            property_type: request?.body?.propertyType,
            field_name: request.body?.propertyName.trim()
          },
          raw: true
        }).catch(err => console.log(err));

        if (!sourceLinkData) {
         let preparationSourceLink = await this.plantPreparationSourceLink.create({
            plant_id: request?.body?.plantId,
            plant_extraction_id: request?.body?.plantExtractionId,
            property_type: request?.body?.propertyType,
            field_name: request.body?.propertyName.trim(),
            status: IS_ACTIVE,
            source_link: request.body?.propertyValue,
            created_by: request.headers.userId || 0,
            updated_by: request.headers.userId || 0,

          }).catch(err => console.log(err));

          if (preparationSourceLink) {
            check = false;
          };
        } 
        else {
          check = false;
          await this.plantPreparationSourceLink.update({
            source_link: request.body?.propertyValue,
            updated_by: request.headers.userId,
          }, {
            where: {
              id: sourceLinkData?.id
            }
          }).catch(err => {
            console.log(err),
            check = true;
          });
        };

      } else {
        let plantsSet = await propertyObject.findOne({
          where: {
            plant_id: request.body.plantId,
            plant_extraction_id: request.body.plantExtractionId,
          },
        });

        if (plantsSet !== null) {
          console.log(plantObject);
          setDb[plantObject.DbName] = request.body.propertyValue !== "" ? request.body.propertyValue : null;
          setDb["updated_by"] = request.headers.userId || 0;

          let conditionSet: { [key: string]: any } = {
            plant_id: request.body.plantId,
          };

          if (request.body.propertyType.toLowerCase() != "sustainability" || request.body.propertyType.toLowerCase() != "ayurveda") {
            conditionSet.plant_extraction_id = request.body.plantExtractionId;
          }
          console.log(setDb)

          let returnData = await propertyObject.update(setDb, {
            where: conditionSet,
          }).catch(error => console.log(error));

          if (returnData !== null) {
            check = false;
          }
        } else {
          setDb["plant_id"] = request.body.plantId;

          if (
            request.body.propertyType.toLowerCase() != "sustainability" ||
            request.body.propertyType.toLowerCase() != "ayurveda"
          ) {
            setDb["plant_extraction_id"] = request.body.plantExtractionId;
          }

          setDb["created_by"] = request.headers.userId || 0;
          setDb[request.body.propertyName] = request.body.propertyValue;
          let returnData = await propertyObject.create(setDb).catch(err =>console.log(err));
          if (returnData !== null) {
            check = false
          };
        };
       }

      return callback(check, "GEN0007");

    } catch (error) {
      console.log(error);
      createLog(error, "updatePlantProperties", request.body, "plantModel");
      return callback(true);
    }
  }

  public async updatePlantSusatainAyurveda(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = true;

      let propertyObject = this.getPropertyObject(request.body.propertyType);

      if (request.body.propertyName) {
        let setDb: { [k: string]: any } = {};

        let plantsSet = await propertyObject.findOne({
          where: {
            plant_id: request.body.plantId,
          },
        });

        if (plantsSet !== null) {
          setDb[request.body.propertyName] = request.body.propertyValue;
          setDb["updated_by"] = request.headers.userId || 0;
          let returnData = await propertyObject.update(setDb, {
            where: {
              plant_id: request.body.plantId,
            },
          });

          if (returnData !== null) {
            check = false;
          }
        } else {
          setDb["plant_id"] = request.body.plantId;
          setDb["created_by"] = request.headers.userId || 0;
          setDb[request.body.propertyName] = request.body.propertyValue;
          let returnData = await propertyObject.create(setDb);

          if (returnData !== null) {
            check = false;
          }
        }
      }

      return callback(check);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updatePlantSusatainAyurveda",
        request.body,
        "plantModel"
      );
      return callback(true);
    }
  }

  private getPropertyObject(propertyType: string) {
    if (propertyType.toLowerCase() == "physicochemical") {
      return this.plantsPhysico;
    }
    if (propertyType.toLowerCase() == "organoleptic") {
      return this.plantsOrganoleptic;
    }
    if (propertyType.toLowerCase() == "nutrional") {
      return this.plantsNutrional;
    }
    if (propertyType.toLowerCase() == "toxicology") {
      return this.plantsToxicity;
    }
    if (propertyType.toLowerCase() == "sustainability") {
      return this.plantsSustainability;
    }
    if (propertyType.toLowerCase() == "ayurveda") {
      return this.plantsAyurveda;
    }
  }

  public async addPlantProductCat(
    plantSet: PlantProductCat,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        plant_id: plantSet.plantId,
        product_category_id: plantSet.productCategoryId,
        status: plantSet.status,
        created_by: plantSet.createdBy,
      };

      let plantData = await this.plantsCat.create(dbSet);

      if (plantData.id) {
        error = false;
      }

      return callback(error, plantData.id);
    } catch (error) {
      createLog(
        error,
        "addPlantProductCat",
        { plantSet: plantSet },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getPlantProductCatList(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsCat = await this.plantsCat.findAll({
        where: { plant_id: plantId },
      });

      plantsCat = JSON.parse(JSON.stringify(plantsCat));
      if (Object.keys(plantsCat).length) {
        plantsCat.forEach((data) => {
          data.createdAt = data.createdAt
            ? moment(data.createdAt).format("x")
            : data.createdAt;
          data.updatedAt = data.updatedAt
            ? moment(data.updatedAt).format("x")
            : data.updatedAt;
        });
      }
      return callback(false, plantsCat);
    } catch (error) {
      createLog(
        error,
        "getPlantProductCatList",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getProductCatDetail(
    plantProductCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsCat = await this.plantsCat.findOne({
        where: { id: plantProductCatId },
      });

      plantsCat = JSON.parse(JSON.stringify(plantsCat));
      if (Object.keys(plantsCat).length) {
        plantsCat.createdAt = plantsCat.createdAt
          ? moment(plantsCat.createdAt).format("x")
          : plantsCat.createdAt;
        plantsCat.updatedAt = plantsCat.updatedAt
          ? moment(plantsCat.updatedAt).format("x")
          : plantsCat.updatedAt;
      }

      return callback(false, plantsCat);
    } catch (error) {
      createLog(
        error,
        "getProductCatDetail",
        { plantProductCatId: plantProductCatId },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async deleteProductCatByid(
    plantProductCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsCat.destroy({
        where: { id: plantProductCatId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteProductCatByid",
        { plantProductCatId: plantProductCatId },
        "plantModel"
      );
      return callback(true);
    }
  }

  public async deleteProductCat(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsCat.destroy({
        where: { plant_id: plantId },
      });

      return callback(false);
    } catch (error) {
      createLog(error, "deleteProductCat", { plantId: plantId }, "plantModel");
      return callback(true);
    }
  }

  public async addPlantFoodCat(
    plantSet: PlantFoodCat,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        plant_id: plantSet.plantId,
        food_category_id: plantSet.foodCategoryId,
        status: plantSet.status,
        created_by: plantSet.createdBy,
      };

      let plantData = await this.plantsFoodCategories.create(dbSet);

      if (plantData.id) {
        error = false;
      }

      return callback(error, plantData.id);
    } catch (error) {
      createLog(error, "addPlantFoodCat", { plantSet: plantSet }, "plantModel");
      return callback(true, error);
    }
  }

  public async getPlantFoodCatList(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsCat = await this.plantsFoodCategories.findAll({
        where: { plant_id: plantId },
      });

      plantsCat = JSON.parse(JSON.stringify(plantsCat));
      if (Object.keys(plantsCat).length) {
        plantsCat.forEach((data) => {
          data.createdAt = data.createdAt
            ? moment(data.createdAt).format("x")
            : data.createdAt;
          data.updatedAt = data.updatedAt
            ? moment(data.updatedAt).format("x")
            : data.updatedAt;
        });
      }
      return callback(false, plantsCat);
    } catch (error) {
      createLog(
        error,
        "getPlantFoodCatList",
        { plantId: plantId },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getFoodCatDetail(
    plantFoodCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantsCat = await this.plantsFoodCategories.findOne({
        where: { id: plantFoodCatId },
      });

      plantsCat = JSON.parse(JSON.stringify(plantsCat));
      if (Object.keys(plantsCat).length) {
        plantsCat.createdAt = plantsCat.createdAt
          ? moment(plantsCat.createdAt).format("x")
          : plantsCat.createdAt;
        plantsCat.updatedAt = plantsCat.updatedAt
          ? moment(plantsCat.updatedAt).format("x")
          : plantsCat.updatedAt;
      }
      return callback(false, plantsCat);
    } catch (error) {
      createLog(
        error,
        "getFoodCatDetail",
        { plantFoodCatId: plantFoodCatId },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async deleteFoodCatByid(
    plantFoodCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsFoodCategories.destroy({
        where: { id: plantFoodCatId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFoodCatByid",
        { plantFoodCatId: plantFoodCatId },
        "plantModel"
      );

      return callback(true);
    }
  }

  public async deleteFoodCat(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.plantsFoodCategories.destroy({
        where: { plant_id: plantId },
      });

      return callback(false);
    } catch (error) {
      createLog(error, "deleteFoodCat", { plantId: plantId }, "plantModel");

      return callback(true);
    }
  }

  public async addPlantExtraction(
    plantSet: addPlantExtraction,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        plant_id: plantSet.plantId,
        plant_part_id: plantSet.plantPartId,
        form_id: plantSet.formId,
        plant_sub_part_id: plantSet.plantSubPartId,
        preparation: plantSet.preparation,
        source_link: plantSet.sourceLink,
        status: plantSet.status,
        created_by: plantSet.createdBy,
      };

      let plantData = await this.plantsExtraction.create(dbSet);
      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData) {
        if (plantSet.labSample.length) {
          let plantSampleData = [];
          plantSet.labSample.forEach((sample) => {
            let sampleData = {
              plant_extraction_id: plantData.id,
              lab_sample_id: sample.value,
              created_by: plantSet.createdBy,
              updated_by: plantSet.createdBy
            };

            plantSampleData.push(sampleData);
          });

          await this.plantExtractionSample.bulkCreate(plantSampleData).catch(error => console.log(error));
        }
      }

      if (plantData.id) {
        error = false;
      }

      return callback(error, plantData.id);
    } catch (error) {
      createLog(
        error,
        "addPlantExtraction",
        { plantSet: plantSet },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getPlantListWithPagination(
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
      const queryCheck = keyword
        ? {
          attributes: [
            "id",
            "name",
            "scientific_name",
            "family",
            "edible_use",
            "edible_parts",
            "remarks",
            "comment",
            "source_database",
            "status",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
          ],
          where: {
            name: {
              [Op.like]: `%${keyword}%`,
            },
          },
          include: [
            {
              model: this.plantsImages,
              as: "plantsImages",
              where: { status: 1 },
              required: false,
            },
          ],
          order: [["id", "DESC"]],
          distinct: true,
          limit,
          offset,
        }
        : {
          attributes: [
            "id",
            "name",
            "scientific_name",
            "family",
            "edible_use",
            "edible_parts",
            "remarks",
            "comment",
            "source_database",
            "status",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
          ],
          include: [
            {
              model: this.plantsImages,
              as: "plantsImages",
              where: { status: 1 },
              required: false,
            },
          ],
          order: [["id", "DESC"]],
          distinct: true,
          limit,
          offset,
        };
      let plantsData = await this.plants.findAndCountAll(queryCheck);
      plantsData = JSON.parse(JSON.stringify(plantsData));

      if (plantsData === null) {
        check = true;
      }
      return callback(check, plantsData, "PLANT0005");
    } catch (error) {
      createLog(
        error,
        "getPlantListWithPagination",
        { keyword: keyword, page: page, size: size },
        "plantModel"
      );

      return callback(true, null, "GEN0004");
    }
  }

  public async getReplacementDataFromPlant(
    plantExtractionId: number
  ): Promise<any> {
    let returnSet = {};
    try {
      let plantData = await this.plantsExtraction.findOne({
        attributes: [
          ["id", "plantExtractionId"],
          ["plant_id", "plantId"],
          ["plant_part_id", "plantPartId"],
          ["form_id", "formId"],
          ["preparation", "preparation"],
          ["status", "status"],
          ["source_link", "sourceLink"],
          [Sequelize.col("plants.name"), "plantName"],
          [Sequelize.col("plants.scientific_name"), "scientificName"],
          [Sequelize.col("plants.family"), "family"],
          [Sequelize.col("plants.edible_use"), "edibleUse"],
          [Sequelize.col("plants.edible_parts"), "edibleParts"],
          [Sequelize.col("forms.name"), "formName"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
          [Sequelize.col("plantsImages1.id"), "imageId"],
          [Sequelize.col("plantsImages1.file_path"), "plantImage"],
          [Sequelize.col("subParts.id"), "subPartId"],
          [Sequelize.col("subParts.name"), "subPartName"],
        ],
        include: [
          {
            model: this.plants,
            as: "plants",
            attributes: [],
            required: true,
          },
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: true,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsImages,
            as: "plantsImages1",
            attributes: [],
            required: false,
            where: { default: 1 },
          },
        ],
        where: { id: plantExtractionId, status: 1 },
      });

      returnSet = JSON.parse(JSON.stringify(plantData));

      return returnSet;
    } catch (error) {
      createLog(
        error,
        "getReplacementDataFromPlant",
        { plantExtractionId: plantExtractionId },
        "plantModel"
      );
      return returnSet;
    }
  }

  public async getPlantExtraction(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsExtraction.findAll({
        attributes: [
          ["id", "plantExtractionId"],
          ["plant_id", "plantId"],
          ["plant_part_id", "plantPartId"],
          ["form_id", "formId"],
          ["plant_sub_part_id", "plantSubPartId"],
          ["preparation", "preparation"],
          ["status", "status"],
          [Sequelize.col("forms.name"), "formName"],
          [Sequelize.col("subParts.name"), "subPartName"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: false,
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
        ],
        where: { status: 1 },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "PLANT0049");
    } catch (error) {
      console.log(error);
      createLog(error, "getReplacementDataFromPlant", null, "plantModel");
      return callback(true, null, "PLANT0002");
    }
  }

  public async getPlantExtractionByPlantId(
    plantId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      //let limit = request.body.limit ? request.body.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      //let offset = 0 + (page - 1) * limit;

      let plantData = await this.plantsExtraction.findAll({
        attributes: [
          ["id", "plantExtractionId"],
          ["plant_id", "plantId"],
          ["plant_part_id", "plantPartId"],
          ["form_id", "formId"],
          ["plant_sub_part_id", "plantSubPartId"],
          ["preparation", "preparation"],
          ["source_link", "sourceLink"],
          ["status", "status"],
          [Sequelize.col("forms.name"), "formName"],
          [Sequelize.col("subParts.name"), "subPartName"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: false,
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
          {
            model: this.plantExtractionSample,
            as: "extractionSample",
            attributes: ["lab_sample_id"],
            required: false,
          },
        ],
        //offset: offset,
        //limit: parseInt(limit),
        order: [["id", "DESC"]],
        where: { status: 1, plant_id: plantId },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      let labSamplePromises = plantData.map(async (plant: any) => {
        plant.plantExtractionLabSampleStr = "";
        plant.labSample = [];
        if (plant.extractionSample && plant.extractionSample.length) {
          let labSampleId = [];
          plant.extractionSample.forEach((sample: any) => {
            labSampleId.push(sample.lab_sample_id);
          });

          let labData = await this.labSamples.findAll({
            attributes: [
              ["id", "value"],
              ["sample_no", "label"]
            ],
            where: {
              id: labSampleId,
            },
          });

          // let labData = await labDataPromise;

          labData = JSON.parse(JSON.stringify(labData));

          labData && labData.length && labData.forEach((data) => {
            if (plant.plantExtractionLabSampleStr) {
              plant.plantExtractionLabSampleStr += ", " + data.label.toString();
            } else {
              plant.plantExtractionLabSampleStr += data.label.toString();
            }

          });
          plant.labSample.push(...labData);

        }
      });

      await Promise.all(labSamplePromises);

      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.plantsExtraction.count({
        where: { plant_id: plantId },
      });
      dataSet.rowList = [];
      if (Object.keys(plantData).length) {
        plantData.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          tempData.plantPart = {
            value: data.plantPartId,
            label: data.plantPartName,
          };

          tempData.plantForm = {
            value: data.formId,
            label: data.formName,
          };

          tempData.plantSubPart = {
            value: data.plantSubPartId,
            label: data.subPartName,
          };

          tempData.preparation = {
            label: data.preparation,
          };

          tempData.labSample = data.labSample

          tempData.plantExtractionLabSampleStr = {
            label: data.plantExtractionLabSampleStr
          }

          tempData.sourceLink = {
            label: data?.sourceLink ? data.sourceLink : ''
          }

          dataSet.rowList.push({
            id: data.plantExtractionId,
            data: tempData,
          });
        });
      }

      return callback(check, dataSet, "PLANT0049");
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantExtractionByPlantId",
        { plantId: plantId },
        "plantModel"
      );
      return callback(true, null, "PLANT0002");
    }
  }

  public async getPlantExtractionByPlantPartId(
    plantId: number,
    plantPartId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let plantData = await this.plantsExtraction.findAll({
        attributes: [
          ["id", "plantExtractionId"],
          ["plant_id", "plantId"],
          ["plant_part_id", "plantPartId"],
          ["form_id", "formId"],
          ["plant_sub_part_id", "plantSubPartId"],
          ["preparation", "preparation"],
          ["status", "status"],
          [Sequelize.col("forms.name"), "formName"],
          [Sequelize.col("subParts.name"), "subPartName"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: true,
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: [],
            required: false,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
        ],
        offset: offset,
        limit: parseInt(limit),
        order: [["id", "DESC"]],
        where: { status: 1, plant_id: plantId, plant_part_id: plantPartId },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.plantsExtraction.count({
        where: { plant_id: plantId, plant_part_id: plantPartId },
      });
      dataSet.rowList = [];
      if (Object.keys(plantData).length) {
        plantData.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          tempData.plantPart = {
            value: data.plantPartId,
            label: data.plantPartName,
          };

          tempData.plantForm = {
            value: data.formId,
            label: data.formName,
          };

          tempData.plantSubPart = {
            value: data.plantSubPartId,
            label: data.subPartName,
          };

          tempData.preparation = {
            label: data.preparation,
          };

          dataSet.rowList.push({
            id: data.plantExtractionId,
            data: tempData,
          });
        });
      }

      return callback(check, dataSet, "PLANT0049");
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantExtractionByPlantPartId",
        { plantId: plantId, plantPartId: plantPartId },
        "plantModel"
      );

      return callback(true, null, "PLANT0002");
    }
  }

  public async getPlantFormByPlantPartId(
    plantPartId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsPartsForms.findAll({
        attributes: [
          ["form_id", "formId"],
          [Sequelize.col("forms.name"), "formName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: true,
          },
        ],
        where: { status: 1, plant_part_id: plantPartId },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      let dataSet = [];

      if (Object.keys(plantData).length) {
        plantData.forEach((data) => {
          dataSet.push({
            value: data.formId,
            label: data.formName,
          });
        });
      }

      return callback(check, dataSet, "PLANT0046");
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantFormByPlantPartId",
        { plantPartId: plantPartId },
        "plantModel"
      );

      return callback(true, null, "PLANT0002");
    }
  }

  public async getPlantFormWithPlantPart(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsPartsForms.findAll({
        attributes: [
          ["plant_part_id", "plantPartId"],
          ["form_id", "formId"],
          [Sequelize.col("forms.name"), "formName"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: true,
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
        ],
        where: {
          "$plantsParts.status$": 1,
        },
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      let plantDataSubPart = await this.plantsPartsSubParts.findAll({
        attributes: [
          ["plant_part_id", "plantPartId"],
          ["plant_sub_part_id", "plantSubPartId"],
          [Sequelize.col("plantsParts.name"), "plantPartName"],
          [Sequelize.col("subParts.name"), "subPartsName"],
        ],
        include: [
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: [],
            required: true,
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: [],
            required: true,
          },
        ],
        where: {
          "$plantsParts.status$": 1,
        },
      });
      plantDataSubPart = JSON.parse(JSON.stringify(plantDataSubPart));

      let plantDataPart = await this.plantsParts.findAll({
        attributes: ["id", "name"],
        where: {
          status: 1,
        },
      });

      plantDataPart = JSON.parse(JSON.stringify(plantDataPart));

      let dataSet: { [key: string]: any } = {};
      let dataSetSubPart: { [key: string]: any } = {};
      let partSet = [];
      let responseSet = [];

      if (Object.keys(plantData).length) {
        plantData.forEach((data) => {
          if (!dataSet.hasOwnProperty(data.plantPartId)) {
            dataSet[data.plantPartId] = [];
          }
          dataSet[data.plantPartId].push({
            value: data.formId,
            label: data.formName,
          });
        });
      }

      if (Object.keys(plantDataSubPart).length) {
        plantDataSubPart.forEach((data) => {
          if (!dataSetSubPart.hasOwnProperty(data.plantPartId)) {
            dataSetSubPart[data.plantPartId] = [];
          }
          dataSetSubPart[data.plantPartId].push({
            value: data.plantSubPartId,
            label: data.subPartsName,
          });
        });
      }

      if (Object.keys(plantDataPart).length) {
        plantDataPart.forEach((data) => {
          partSet.push({
            value: data.id,
            label: data.name,
          });
        });

        partSet.forEach((data) => {
          responseSet.push({
            value: data.value,
            label: data.label,
            forms: dataSet[data.value] || [],
            subParts: dataSetSubPart[data.value] || [],
          });
        });
      }

      return callback(check, responseSet, "PLANT0046");
    } catch (error) {
      console.log(error);
      createLog(error, "getPlantFormWithPlantPart", null, "plantModel");
      return callback(true, null, "PLANT0002");
    }
  }

  public async updatePlantExtraction(
    plantExtractionId: number,
    plantSet: updatePlantExtraction,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet: { [k: string]: any } = {
        updated_by: plantSet.updatedBy,
      };

      if (plantSet.plantPartId !== null) {
        dbSet.plant_part_id = plantSet.plantPartId;
      }

      if (plantSet.formId !== null) {
        dbSet.form_id = plantSet.formId;
      }

      if (plantSet.plantSubPartId !== null) {
        dbSet.plant_sub_part_id = plantSet.plantSubPartId;
      }

      if (plantSet.preparation !== null) {
        dbSet.preparation = plantSet.preparation;
      };

      if (plantSet.sourceLink !== null) {
        dbSet.source_link = plantSet.sourceLink;
      }

      let plantData = await this.plantsExtraction.update(dbSet, {
        where: {
          id: plantExtractionId,
        },
      });

      if (plantSet.labSample && plantSet.labSample.length) {
        let plantSampleData = [];
        await this.plantExtractionSample.destroy({
          where: {
            plant_extraction_id: plantExtractionId,
            status: IS_ACTIVE
          }
        });
        plantSet.labSample.forEach((sample) => {
          let sampleData = {
            plant_extraction_id: plantExtractionId,
            lab_sample_id: sample.value,
            created_by: plantSet.updatedBy,
            updated_by: plantSet.updatedBy
          };

          plantSampleData.push(sampleData);
        });

        await this.plantExtractionSample.bulkCreate(plantSampleData).catch(error => console.log(error));
      }


      if (plantData !== null) {
        error = false;
      }

      return callback(error, plantData.id);
    } catch (error) {
      createLog(
        error,
        "updatePlantExtraction",
        { plantExtractionId: plantExtractionId, plantSet: plantSet },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantReportDailyDataFromLog(
    objData,
    callback: Function
  ): Promise<any> {
    try {
      let plantData = await this.plantsActivityLog.findAll({
        attributes: [
          [Sequelize.fn("count", "id"), "count"],
          ["created_at", "reportingDate"],
          [Sequelize.col("users.id"), "userId"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("users.first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("users.last_name"), "")
            ),
            "userName",
          ],
          [
            Sequelize.literal("JSON_EXTRACT(activity_log, '$.newStatus')"),
            "status",
          ],
        ],
        include: [
          {
            model: this.users,
            as: "users",
            attributes: [],
            required: true,
          },
        ],
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.literal("JSON_EXTRACT(activity_log, '$.newStatus')"),
              5
            ),
            Sequelize.where(
              Sequelize.literal("JSON_EXTRACT(activity_log, '$.newStatus')"),
              9
            ),
          ],
          [Op.and]: [
            Sequelize.where(
              Sequelize.literal("JSON_EXTRACT(activity_log, '$.oldStatus')"),
              4
            ),
          ],
          "$users.id$": {
            [Op.in]: process.env.REPORTING_USERID_LIST.split(","),
          },
          created_at: {
            [Op.gte]: moment()
              .subtract(1, "month")
              .format("YYYY-MM-DD HH:mm:ss"),
          },
        },
        group: [
          Sequelize.literal("JSON_EXTRACT(activity_log, '$.newStatus')"),
          "user_id",
          Sequelize.fn(
            "date_format",
            Sequelize.col("plants_activity_logs.created_at"),
            "%Y-%m-%d"
          ),
        ]
      });

      plantData = JSON.parse(JSON.stringify(plantData));
      // console.log("plantData",plantData);

      plantData.forEach((element) => {
        if (!objData[moment(element.reportingDate).format("DD-MM-YYYY")]) {
          objData[moment(element.reportingDate).format("DD-MM-YYYY")] = {};
        }
        if (
          !objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
          ]
        ) {
          objData[moment(element.reportingDate).format("DD-MM-YYYY")][
            element.userId
          ] = {};
        }
        if (
          !objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
          ]["plants"]
        ) {
          objData[moment(element.reportingDate).format("DD-MM-YYYY")][
            element.userId
          ]["plants"] = {
            userName: element.userName,
            reviewed: 0,
            reviewApproved: 0,
          };
          objData[moment(element.reportingDate).format("DD-MM-YYYY")][
            element.userId
          ]["additives"] = {
            userName: element.userName,
            reviewed: 0,
            reviewApproved: 0,
          };
        }
        let reviewCount = objData[
          moment(element.reportingDate).format("DD-MM-YYYY")
        ][element.userId]["plants"]["reviewed"]
          ? objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
          ]["plants"]["reviewed"]
          : 0;

        // if(element.status == 4){
        // 	objData[moment(element.reportingDate).format("DD-MM-YYYY")][element.userId]['plants']["reviewed"] = reviewCount + element.count;
        // }
        objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
        ]["plants"]["reviewed"] = reviewCount + element.count;

        if (element.status == 5) {
          objData[moment(element.reportingDate).format("DD-MM-YYYY")][
            element.userId
          ]["plants"]["reviewApproved"] = element.count;
        }
      });

      return callback(false, objData);
    } catch (error) {
      console.log(error);
      createLog(error, "getPlantReportDailyDataFromLog", objData, "plantModel");

      return callback(true, error);
    }
  }

  public async reworkStatus(
    plantId: number,
    userId,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let currentStatus = await this.plants.findOne({
        attributes: [
          "comment",
          "status",
          [Sequelize.col("plants_task.assigned_to"), "assignedTo"],
          [Sequelize.col("plants_task.assigned_at"), "assignedAt"],
          [Sequelize.col("plants_task.due_date"), "dueDate"],
          [Sequelize.col("plants_task.updated_by"), "assigner"],
        ],
        include: [
          {
            model: this.plantsTasks,
            as: "plants_task",
            attributes: [],
            required: false,
          },
        ],
        where: { id: plantId, "$plants_task.status$": 1 },
      });

      if (currentStatus === null) {
        return callback(error, "PLANT0007", {
          currentStatus: currentStatus.status,
        });
      }

      currentStatus = JSON.parse(JSON.stringify(currentStatus));
      let oldStatus = currentStatus.status;

      if (currentStatus.status == 9) {
        return callback(error, "PLANT0058", {
          currentStatus: currentStatus.status,
        });
      }

      currentStatus.status = 9;

      await this.plants.update(
        { status: currentStatus.status, updated_by: userId },
        {
          where: {
            id: plantId,
          },
        }
      );
      await this.plantsTasks.update(
        { research_stage_id: currentStatus.status, updated_by: userId },
        {
          where: {
            plant_id: plantId,
          },
        }
      );
      let plantActivity = await this.plantsActivityLog.findOne({
        attributes: [
          [Sequelize.literal("activity_log->>'$.taskAssignedTo'"), "userId"],
        ],
        where: {
          plant_id: plantId,
          [Op.and]: [
            Sequelize.where(
              Sequelize.literal(
                "JSON_EXTRACT(activity_log, '$.taskAssignedTo')"
              ),
              { [Op.ne]: null }
            ),
            Sequelize.where(
              Sequelize.literal(
                "JSON_EXTRACT(activity_log, '$.taskAssignedTo')"
              ),
              { [Op.ne]: currentStatus.assignedTo }
            ),
            Sequelize.where(
              Sequelize.literal(
                "JSON_EXTRACT(activity_log, '$.taskAssignedTo')"
              ),
              { [Op.ne]: "" }
            ),
          ],
        },
        order: [["created_at", "DESC"]],
        limit: 1,
      });
      plantActivity = JSON.parse(JSON.stringify(plantActivity));

      await this.plantsTasks.update(
        {
          assigned_to:
            plantActivity && plantActivity.userId ? plantActivity.userId : "",
          updated_by: userId,
        },
        { where: { plant_id: plantId, status: 1 } }
      );

      // -------------------------------------------------------------

      let activityLog: { [key: string]: any } = {
        apiCall: "Plant Detail Page",
        taskAssigner: currentStatus.assigner ? currentStatus.assigner : "",
        taskAssignedTo:
          plantActivity && plantActivity.userId ? plantActivity.userId : "",
        taskAssignedAt: currentStatus.assignedAt
          ? currentStatus.assignedAt
          : "",
        oldStatus: oldStatus ? oldStatus : "",
        newStatus: currentStatus.status ? currentStatus.status : "",
        taskComment: currentStatus.comment ? currentStatus.comment : "",
        dueDate: currentStatus.dueDate ? currentStatus.dueDate : "",
        createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        createdBy: request.headers.userId || 0,
      };
      let logSet = {
        plant_id: plantId,
        user_id: request.headers.userId || 0,
        activity_log: activityLog,
        ip:
          request.headers["x-forwarded-for"] ||
          request.connection.remoteAddress,
        user_agent: request.headers["user-agent"].replace(/\//g, " "),
        header_request: request.headers,
      };

      await this.plantsActivityLog.create(logSet);

      return callback(error, "PLANT0056", {
        currentStatus: currentStatus.status,
      });
    } catch (error) {
      console.log(error);
      createLog(error, "reworkStatus", { plantId: plantId }, "plantModel");

      return callback(true, error, null);
    }
  }

  public async searchAdditiveSmartReplacement(
    functionalitiesId: number,
    plantReplacement,
    callback: Function
  ): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let offset = 3;

      condition = {
        attributes: [
          [Sequelize.literal("DISTINCT plants.id"), "plantId"],
          ["name", "name"],
          ["scientific_name", "scientificName"],
        ],
        include: [
          {
            model: this.plantsFunctionalities,
            as: "plantsFunctionalities",
            attributes: [],
            required: false,
          },
        ],
        order: [[Sequelize.literal("plants.id"), "DESC"]],
        limit: 3,
        raw: true,
      };

      if (offset > 0) condition.limit = offset;

      let plantWhereCondition: { [k: string]: any } = {};

      plantWhereCondition["$plantsFunctionalities.functionality_id$"] =
        functionalitiesId;
      plantWhereCondition.id = { [Op.notIn]: plantReplacement };

      if (!_.isEmpty(plantWhereCondition)) {
        condition.where = plantWhereCondition;
      }
      let plantsData = await this.plants.findAll(condition);

      plantsData = JSON.parse(JSON.stringify(plantsData));

      let responseSet = [];
      let replacementData;
      let plantsFunctionalities;
      let plantExtractionData;

      for (const key in plantsData) {
        replacementData = await this.getPlantALLData(plantsData[key].plantId);

        plantsFunctionalities = JSON.parse(
          JSON.stringify(replacementData.plantsFunctionalities)
        );
        plantExtractionData = JSON.parse(
          JSON.stringify(replacementData.plantExtractionData)
        );

        responseSet.push({
          id: plantsData[key].plantId,
          data: {
            plantName: {
              value:
                plantsData[key] && plantsData[key].plantId
                  ? plantsData[key].plantId
                  : null,
              label:
                plantsData[key] && plantsData[key].name
                  ? plantsData[key].name
                  : null,
            },
            scientificName: {
              label:
                plantsData[key] && plantsData[key].scientificName
                  ? plantsData[key].scientificName
                  : null,
            },
            plantPart: {
              value:
                plantExtractionData && plantExtractionData.plantPartId
                  ? plantExtractionData.plantPartId
                  : null,
              label:
                plantExtractionData && plantExtractionData.plantPartName
                  ? plantExtractionData.plantPartName
                  : null,
            },
            plantForm: {
              value:
                plantExtractionData && plantExtractionData.formId
                  ? plantExtractionData.formId
                  : null,
              label:
                plantExtractionData && plantExtractionData.formName
                  ? plantExtractionData.formName
                  : null,
            },
            preparation: {
              label:
                plantExtractionData && plantExtractionData.preparation
                  ? plantExtractionData.preparation
                  : null,
            },
            functionality: {
              value:
                plantsFunctionalities && plantsFunctionalities.functionalityId
                  ? plantsFunctionalities.functionalityId
                  : null,
              label:
                plantsFunctionalities && plantsFunctionalities.functionalityName
                  ? plantsFunctionalities.functionalityName
                  : null,
            },
            source: {
              value:
                plantsFunctionalities && plantsFunctionalities.sourceId
                  ? plantsFunctionalities.sourceId
                  : null,
              label:
                plantsFunctionalities && plantsFunctionalities.sourceName
                  ? plantsFunctionalities.sourceName
                  : null,
            },
            sourceLink: {
              label:
                plantsFunctionalities && plantsFunctionalities.sourceLink
                  ? plantsFunctionalities.sourceLink
                  : null,
            },
          },
        });
      }

      // if (plantsData !== null) {
      // 	plantsData.forEach((element) => {
      // 		responseSet.push({
      // 			value: element.plantId,
      // 			label: element.name
      // 		})
      // 	});
      // }
      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "searchAdditiveSmartReplacement",
        {
          functionalitiesId: functionalitiesId,
          plantReplacement: plantReplacement,
        },
        "plantModel"
      );
      return callback(true, error);
    }
  }

  public async getPlantALLData(plantId: number): Promise<any> {
    let responseData: { [k: string]: any } = {};

    let plantsFunctionalities = await this.plantsFunctionalities.findAll({
      attributes: [
        "plant_id",
        "functionality_id",
        "source_id",
        ["source_link", "sourceLink"],
        [Sequelize.col("sources.name"), "source_name"],
        [Sequelize.col("functionalities.name"), "plant_functionalities_name"],
      ],
      include: [
        {
          model: this.functionalities,
          as: "functionalities",
          attributes: [],
          required: false,
        },
        {
          model: this.source,
          as: "sources",
          attributes: [],
          required: false,
        },
      ],
      where: { plant_id: plantId },
      order: [["id", "DESC"]],
    });

    responseData.plantsFunctionalities = plantsFunctionalities;

    let plantExtractionData = await this.plantsExtraction.findAll({
      attributes: [
        ["plant_id", "plantId"],
        ["preparation", "preparation"],
        ["plant_part_id", "plantPartId"],
        ["form_id", "formId"],
        [Sequelize.col("forms.name"), "formName"],
        [Sequelize.col("plantsParts.name"), "plantPartName"],
      ],
      include: [
        {
          model: this.forms,
          as: "forms",
          attributes: [],
          required: false,
        },
        {
          model: this.plantsParts,
          as: "plantsParts",
          attributes: [],
          required: true,
        },
      ],
      where: { plant_id: plantId },
    });

    responseData.plantExtractionData = plantExtractionData;

    return responseData;
  }

  public async savePlantBulkuploadData(
    bulkDataList: AddPlant,
    userId,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let data: { [key: string]: any } = {};
      let fields: { [key: string]: any } = {};
      let dbSet = [];
      let errroType = false;

      for (let index in bulkDataList) {
        let validationObj: { [key: string]: any } = {};
        let fieldSet = [];

        let commonNameSet = await this.plants.findOne({
          attributes: ["id"],
          where: Sequelize.where(
            Sequelize.fn("lower", Sequelize.col("name")),
            Sequelize.fn("lower", bulkDataList[index].name.toString().trim())
          ),
          //where: {name: bulkDataList[index].name.toString().trim()}
        });

        if (commonNameSet != null) {
          validationObj.name = "Common name already exist.";
          fieldSet.push("name");
          errroType = true;
        }
        if (bulkDataList[index].source_database !== null) {
          let sourceName = await this.source.findOne({
            where: { name: bulkDataList[index].source_database },
            attributes: ["name"],
          });

          if (sourceName === null) {
            await this.source.create({
              name: bulkDataList[index].source_database,
              status: 1,
              created_by: userId,
            });
          }
        }

        if (Object.keys(validationObj).length) {
          data[index] = validationObj;
          fields[index] = fieldSet;
        }

        let tempSet: { [key: string]: any } = {
          name:
            typeof bulkDataList[index].name === "string"
              ? bulkDataList[index].name.trim()
              : bulkDataList[index].name,
          status: 1,
          created_by: userId,
        };

        bulkDataList[index].scientific_name
          ? (tempSet.scientific_name = bulkDataList[index].scientific_name)
          : null;
        bulkDataList[index].family
          ? (tempSet.family = bulkDataList[index].family)
          : null;
        bulkDataList[index].remarks
          ? (tempSet.remarks = bulkDataList[index].remarks)
          : null;
        bulkDataList[index].comment
          ? (tempSet.comment = bulkDataList[index].comment)
          : null;
        bulkDataList[index].edible_parts
          ? (tempSet.edible_parts = bulkDataList[index].edible_parts)
          : null;
        bulkDataList[index].edible_use
          ? (tempSet.edible_use = bulkDataList[index].edible_use)
          : null;
        bulkDataList[index].source_database
          ? (tempSet.source_database = bulkDataList[index].source_database)
          : null;

        dbSet.push(tempSet);
      }
      if (Object.keys(data).length) {
        return callback(
          error,
          { data, fields },
          errroType ? "GEN0020" : "GEN0019",
          3
        );
      }

      let plantData = await this.plants.bulkCreate(dbSet);

      error = false;
      return callback(error, plantData, "GEN0013", null);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "savePlantBulkuploadData",
        { bulkDataList: bulkDataList },
        "plantModel"
      );
      return callback(true, null, "GEN0004", null);

      return callback(true, null, "GEN0004", null);
    }
  }

  public async getSuppliersList(callback: Function): Promise<any> {
    try {
      let check = false;

      let supplierData = await this.suppliers.findAll({
        attributes: [
          ["id", "value"],
          ["supplier_name", "label"],
        ],
      });

      supplierData = JSON.parse(JSON.stringify(supplierData));

      if (supplierData === null) {
        check = true;
      }
      return callback(check, supplierData, "PLANT0046");
    } catch (error) {
      console.log(error);

      return callback(true, null, "PLANT0002");
    }
  }

  public async getLabSampleByPlantId(
    plantId: number,
    request: Request,
    callback: Function
  ): Promise<any> {

    try {
      let check = false;
      //let limit = request.body.limit ? request.body.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      //let offset = 0 + (page - 1) * limit;

      let labSampleData = await this.labSamples.findAll({
        include: [
          {
            model: this.suppliers,
          },
          {
            model: this.labSamplesValidation,
          },
          {
            model: this.forms,
            as: "forms",
            attributes: ["id", "name"],
          },
          {
            model: this.plantsParts,
            as: "plantsParts",
            attributes: ["id", "name"],
          },
          {
            model: this.subParts,
            as: "subParts",
            attributes: ["id", "name"],
            required: false,
          },
          {
            model: this.geographical,
            as: "geographicalLabel",
            attributes: ["geographical_area"],
            required: false,
          },
          {
            model: this.productFormulationDetails,
            as: "productFormulationDetails",
            attributes: ["formulation_id"],
            required: false,
            include: [
              {
                model: this.productFormulation,
                as: "productFormulation",
                attributes: [
                  ["formulation_id", "value"], 
                  ["formulation_name", "label"]
                ],
                required: false,
              },
            ]
          },
          {
            model: this.labSamplesValidationInventory,
            as: "labSamplesValidationInventory",
            attributes: [
              ["id", "dataId"],
              ["price", "price"],
              ["price_unit", "priceUnit"],
              ["quantity", "quantity"],
              ["quantity_unit", "quantityUnit"],
              ["order_date", "orderDate"],
              ["file_path", "sampleDocument"],
              ["sample_original_document", "sampleOriginalDocument"],
              ["formulation_Id", "formulationId"],
              ["description", "description"],
              ["inventory_flag", "inventoryFlag"]
            ],
            required: false,
            order: [["id", "ASC"]]
          }
        ],
        //offset: offset,
        //limit: parseInt(limit),
        order: [["id", "DESC"]],
        where: { plant_id: plantId },
      });

      labSampleData = JSON.parse(JSON.stringify(labSampleData));

      labSampleData && labSampleData.length && labSampleData.forEach(labSample => {
        if (labSample && labSample?.labSamplesValidationInventory) {
          labSample.labSamplesValidationInventory.sort((a, b) => Number(a.dataId) - Number(b.dataId));
        }
      });
        
      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.labSamples.count({
        where: { plant_id: plantId },
      });
      dataSet.rowList = [];
      if (Object.keys(labSampleData).length) {
        labSampleData.forEach((data) => {
          let tempData: { [k: string]: any } = {};
          // data?.lab_samples_validation?.observation_inputs?.inventory?.inventoryData.forEach((invertory: any) => {
          //   invertory.savedInDb = true;
          // });

          let totalQuantity = 0;
          data?.labSamplesValidationInventory.forEach(labSample => {
            labSample.price = labSample.price ? labSample.price : '';
            labSample.priceUnit = labSample.priceUnit ? labSample.priceUnit : '';
            labSample.quantity = labSample.quantity ? labSample.quantity : '';
            labSample.quantityUnit = labSample.quantityUnit ? labSample.quantityUnit : '';
            labSample.orderDate = labSample.orderDate ? parseInt(labSample.orderDate) : null;
            labSample.sampleDocument = labSample.sampleDocument ? `${process.env.INVENTORY_FILE_URL}/${data?.id}/${labSample.sampleDocument}` : "",
            labSample.sampleOriginalDocument = labSample.sampleOriginalDocument ? labSample.sampleOriginalDocument : '';
            labSample.formulationId = labSample.formulationId ? labSample.formulationId : '';
            labSample.description = labSample.description ? labSample.description : '';
            labSample.savedInDb = true;

            totalQuantity = totalQuantity + (parseInt(labSample?.quantity) || 0);
          })

          tempData.labSampleInfo = {
            sampleNo: data?.sample_no,            
            plantPart: data.plant_part_id,
            plantForm: data?.form_id,
            plantSubPart: data.plant_sub_part_id,
            preparation: data.preparation,
            supplierId: data.supplier_id,
            plantId: data.plant_id,
            geographicalArea: data.geographical_area_id ? data.geographical_area_id : '',
            sampleSheet: data.sample_sheet ? data.sample_sheet : '',
            sampleSheetPath: data.sample_sheet_path ? String(process.env.S3_BUCKET_URL + "/" + process.env.LAB_SAMPLE_SHEET_URL + `${data.id}` + "/" + data.sample_sheet_path) : '',
          };

          if (data?.forms?.name || data?.supplier?.supplier_name) {
            tempData.labSampleInfo.sampleNo += " [" +
              (data?.forms?.name ? data?.forms?.name : "") +
              (data?.forms?.name && data?.supplier?.supplier_name ? ", " : "") +
              (data?.supplier?.supplier_name ? data?.supplier?.supplier_name : "") +
              "]";
          };

          tempData.plantPart = {
            value: data.plantsParts.id,
            label: data.plantsParts.name,
          };

          tempData.plantForm = {
            value: data?.forms?.id ? data.forms.id : '',
            label: data?.forms?.name ? data.forms.name : '',
          };

          tempData.plantSubPart = {
            value: data?.subParts?.id,
            label: data?.subParts?.name,
          };

          tempData.preparation = {
            label: data.preparation ? data.preparation : '',
          };

          tempData.supplier = {
            value: data.supplier && data.supplier.id ? data.supplier.id : '',
            label: data.supplier && data.supplier.supplier_name ? data.supplier.supplier_name : '',
          };

          tempData.ph = {
            label:
              data?.lab_samples_validation?.ph >= 0 &&
                data?.lab_samples_validation?.ph !== null
                ? String(data?.lab_samples_validation?.ph)
                : "",
          };

          tempData.ohc = {
            label:
              data?.lab_samples_validation?.ohc >= 0 &&
                data?.lab_samples_validation?.ohc !== null
                ? String(data.lab_samples_validation.ohc)
                : "",
          };

          tempData.lgc = {
            label:
              data?.lab_samples_validation?.lgc >= 0 &&
                data?.lab_samples_validation?.lgc !== null
                ? String(data.lab_samples_validation.lgc)
                : "",
          };

          tempData.dsg = {
            label:
              data?.lab_samples_validation?.dsg >= 0 &&
                data?.lab_samples_validation?.dsg !== null
                ? String(data.lab_samples_validation.dsg)
                : "",
          };

          tempData.whc = {
            label:
              data?.lab_samples_validation?.whc >= 0 &&
                data?.lab_samples_validation?.whc !== null
                ? String(data.lab_samples_validation.whc)
                : "",
          };

          tempData.bd = {
            label:
              data?.lab_samples_validation?.bd >= 0 &&
                data?.lab_samples_validation?.bd !== null
                ? String(data.lab_samples_validation.bd)
                : "",
          };

          tempData.fc = {
            label:
              data?.lab_samples_validation?.fc >= 0 &&
                data?.lab_samples_validation?.fc !== null
                ? String(data.lab_samples_validation.fc)
                : "",
          };

          tempData.fs = {
            label:
              data?.lab_samples_validation?.fs >= 0 &&
                data?.lab_samples_validation?.fs !== null
                ? String(data.lab_samples_validation.fs)
                : "",
          };

          tempData.ec = {
            label:
              data?.lab_samples_validation?.ec >= 0 &&
                data?.lab_samples_validation?.ec !== null
                ? String(data.lab_samples_validation.ec)
                : "",
          };

          tempData.es = {
            label:
              data?.lab_samples_validation?.es >= 0 &&
                data?.lab_samples_validation?.es !== null
                ? String(data.lab_samples_validation.es)
                : "",
          };
          tempData.moisture = {
            label:
              data?.lab_samples_validation?.moisture >= 0 &&
                data?.lab_samples_validation?.moisture !== null
                ? String(data.lab_samples_validation.moisture)
                : "",
          };

          tempData.sampleNo = {
            label: tempData?.labSampleInfo?.sampleNo,
            value: tempData?.labSampleInfo?.sampleNo,
            toolTip: data?.productFormulationDetails?.map((formulation: any) => {
              return { ...formulation.productFormulation };
            }).filter(Boolean) // Filter out undefined values
          };

          tempData.geographicalArea = {
            label: data.geographicalLabel && data.geographicalLabel.geographical_area ? String(data.geographicalLabel.geographical_area) : '',
            value: data.geographical_area_id ? data.geographical_area_id : ''
          };

          tempData.sampleSheet = {
            label: data.sample_sheet ? data.sample_sheet : '',
            value: data.sample_sheet_path ? String(process.env.S3_BUCKET_URL + "/" + process.env.LAB_SAMPLE_SHEET_URL + `${data.id}` + "/" + data.sample_sheet_path) : '',
          };

          if (data?.lab_samples_validation?.observation_inputs?.inventory) {
            data.lab_samples_validation.observation_inputs.inventory = {
              inventoryData: data?.labSamplesValidationInventory,
              totalQuantity: totalQuantity
            };
          };

          tempData.labValidation = data.lab_samples_validation;

          delete data?.labSamplesValidationInventory;

          dataSet.rowList.push({
            id: data.id,
            data: tempData,
          });
        });
      }

      return callback(check, dataSet, "PLANT0063");
    } catch (error) {
      console.log(error);

      return callback(true, null, "PLANT0002");
    }
  }
  
 public async getLabSampleBySampleId(
    sampleIds: number[],
    request: Request,
    callback: Function
  ): Promise<any> {

    try {
      let check = false;
      let dataSet: { [k: string]: any } = {};
      dataSet.rowList = [];

      let rowListPromises = sampleIds.map(async (sampleId) => {
      let labSampleData = await this.labSamples.findAll({
        include: [
          {
            model: this.labSamplesValidation,
          },
        ],
        order: [["id", "DESC"]],
        where: { id: sampleId },
      });

      labSampleData = JSON.parse(JSON.stringify(labSampleData));
      let tempData: { [k: string]: any } = {};

      if (Object.keys(labSampleData).length) {
        labSampleData.forEach((data) => {
          tempData.labValidation = data.lab_samples_validation;
          dataSet.rowList.push({
            id: data.id,
            data: tempData,
          });
        });
      }
    })
      await Promise.all(rowListPromises);
      return callback(check, dataSet, "PLANT0063");
    } catch (error) {
      
      console.log(error);
      return callback(true, null, "PLANT0002");
    }
  }
  public async getLabInventoryBySampleId(
    sampleId: number[],
    request: Request,
    callback: Function
  ): Promise<any> {

    try {
      let check = false;
      let labSampleData = await this.labSamplesValidationInventory.findOne({
        order: [["id", "DESC"]],
        where: { lab_sample_id: sampleId },
      });
      labSampleData = JSON.parse(JSON.stringify(labSampleData));

      return callback(check, labSampleData, "PLANT0063");
    } catch (error) {      
      console.log(error);
      return callback(true, null, "PLANT0002");
    }
  }
  public async updateLabInventoryBySampleId(
    sampleId: number[],
    request: Request,
    callback: Function
  ): Promise<any> {


      let inventoryDataInsert = [];
        inventoryDataInsert.push({
        lab_sample_id: sampleId,
        price:  null,
        price_unit: null,
        quantity: request.body.sampleData[0].quantity,
        quantity_unit:  null,
        order_date: request.body.sampleData[0]?.orderDate || null,
        inventory_flag: DEBIT,
        sample_original_document:  null,
        stock_quantity: request.body.sampleData[0].stock_quantity|| null,
        created_by: request.headers.userId,
        updated_by: request.headers.userId
      });
     

     let newInventoryIds = await this.labSamplesValidationInventory.bulkCreate(inventoryDataInsert)
      .catch(err => {
        console.log(err);
        return [newInventoryIds];
      });

  }  
  public async addLabSample(
    labSampleSet: addLabSample,
    callback: Function
  ): Promise<any> {
    try {
      await this.getLatestLabSampleNo().then(async (sampleNo) => {
        let dbSet = {
          sample_no: sampleNo,
          plant_id: labSampleSet.plantId,
          plant_part_id: labSampleSet.plantPartId,
          form_id: labSampleSet.formId,
          plant_sub_part_id: labSampleSet.plantSubPartId,
          preparation: labSampleSet.preparation,
          geographical_area_id: labSampleSet.geographicalArea,
          supplier_id: labSampleSet.supplierId,
          status: 1,
          created_by: labSampleSet.createdBy,
        }
        this.labSamples
          .create(dbSet)
          .then(async (labSampleData) => {
            let error = true;
            if (labSampleData.id) {
              error = false;
              let labSampleValidationData = {
                lab_sample_id: labSampleData.id,
                observation_inputs: null,
                ph: null,
                ohc: null,
                dsg: null,
                whc: null,
                bd: null,
                fc: null,
                fs: null,
                lgc: null,
                moisture: null,
                analysisStatus: null,
                disposalStatus: null,
                createdBy: labSampleSet.createdBy,
              };

              try {
                let labSamplesValidationData =
                  await this.labSamplesValidation.create(labSampleValidationData);
                if (labSamplesValidationData.id) {
                  error = false;
                }
              } catch (err) {
                error = true;
                console.log("labSampleValidationData create error", err);
              }
            }
            return callback(error, labSampleData.id);
          }).catch((err) => {
            console.log("labSamples create error", err);
            return callback(true, err);
          });

      });


    } catch (error) {
      return callback(true, error);
    }
  }

  public async updateLabSample(
    labSampleId: number,
    labSampleSet: updateLabSample,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet: { [k: string]: any } = {
        updated_by: labSampleSet.updatedBy,
      };

      if (labSampleSet.plantPartId !== null) {
        dbSet.plant_part_id = labSampleSet.plantPartId;
      }

      if (labSampleSet.formId !== null) {
        dbSet.form_id = labSampleSet.formId;
      }

      if (labSampleSet.plantSubPartId !== null) {
        dbSet.plant_sub_part_id = labSampleSet.plantSubPartId;
      }

      if (labSampleSet.preparation !== null) {
        dbSet.preparation = labSampleSet.preparation;
      }

      // if (labSampleSet.sampleNo !== null) {
      //   dbSet.sample_no = labSampleSet.sampleNo;
      // }

      if (labSampleSet.supplierId !== null) {
        dbSet.supplier_id = labSampleSet.supplierId;
      }

      if (labSampleSet.geographicalArea !== null) {
        dbSet.geographical_area_id = labSampleSet.geographicalArea;
      };

      dbSet.avg_price = labSampleSet.avgPrice;


      let labSampleData = await this.labSamples.update(dbSet, {
        where: {
          id: labSampleId,
        },
      }).catch(error => console.log(error));

      return callback(false, labSampleData.id);
    } catch (error) {
      return callback(true, error);
    }
  }

  public async addLabSampleValidation(
    labSampleValidationSet: addLabSampleValidation,
    callback: Function
  ): Promise<any> {
    try {
      let dbSet = {
        lab_sample_id: labSampleValidationSet.labSampleId,
        observation_inputs: labSampleValidationSet.observationInputs,
        ph: labSampleValidationSet.ph,
        ohc: labSampleValidationSet.ohc,
        dsg: labSampleValidationSet.dsg,
        whc: labSampleValidationSet.whc,
        bd: labSampleValidationSet.bd,
        fc: labSampleValidationSet.fc,
        fs: labSampleValidationSet.fs,
        lgc: labSampleValidationSet.lgc,
        moisture: labSampleValidationSet.moisture,
        analysis_status: labSampleValidationSet.analysisStatus,
        disposal_status: labSampleValidationSet.disposalStatus,
        created_by: labSampleValidationSet.createdBy,
      };

      this.labSamplesValidation
        .create(dbSet)
        .then((data) => {
          let error = true;
          console.log("labSampleValidationData", data);
          if (data.id) {
            error = false;
          }
          return callback(error, data.id);
        })
        .catch((err) => {
          console.log("labSampleValidationData create error", err);

          return callback(true, err);
        });
    } catch (error) {
      return callback(true, error);
    }
  }

  public async updateLabSampleValidation(
    labSampleValidationId: number,
    labSampleValidationSet: updateLabSampleValidation,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;
      let inventory = [];

      let dbSet: { [k: string]: any } = {
        updated_by: labSampleValidationSet.updatedBy,
      };

      if (labSampleValidationSet.analysisStatus !== null) {
        dbSet.analysis_status = labSampleValidationSet.analysisStatus;
      }

      if (labSampleValidationSet.disposalStatus !== null) {
        dbSet.disposal_status = labSampleValidationSet.disposalStatus;
      }

      if (labSampleValidationSet.observation_inputs !== null) {
        let inventoryDataInsert = [];
        let inventoryDataUpdate = [];
        let dataIdArray = [];
        let stock_quantity = 0;
        labSampleValidationSet.observation_inputs?.inventory?.inventoryData.map((inventory: any) => {
          inventory.savedInDb = true;
          if (inventory.inventoryFlag == DEBIT) {
            stock_quantity = stock_quantity - (inventory.quantity ? Number(inventory.quantity) : 0);
          } else if (inventory.inventoryFlag == CREDIT) {
            stock_quantity = stock_quantity + (inventory.quantity ? Number(inventory.quantity) : 0);
          }
          if (inventory?.dataId && typeof inventory?.dataId == "number") {
            inventoryDataUpdate.push(
              this.labSamplesValidationInventory.update({
                price: inventory?.price || null,
                price_unit: inventory?.priceUnit || null,
                quantity: inventory?.quantity || null,
                quantity_unit: inventory?.quantityUnit || null,
                order_date: inventory?.orderDate || null,
                sample_original_document: inventory?.sampleOriginalDocument || null,
                stock_quantity: stock_quantity,
                updated_by: labSampleValidationSet.updatedBy
              }, {
                where: { id: +inventory?.dataId }
              })
            )
          }

          if (inventory?.dataId && typeof inventory?.dataId == "string" && inventory?.dataId.startsWith("dt")) {
            dataIdArray.push(inventory?.dataId);
            inventoryDataInsert.push({
              lab_sample_id: labSampleValidationSet.labSampleId,
              price: inventory?.price || null,
              price_unit: inventory?.priceUnit || null,
              quantity: inventory?.quantity || null,
              quantity_unit: inventory?.quantityUnit || null,
              order_date: inventory?.orderDate || null,
              inventory_flag: CREDIT,
              sample_original_document: inventory?.sampleOriginalDocument || null,
              stock_quantity: stock_quantity,
              created_by: labSampleValidationSet.updatedBy,
              updated_by: labSampleValidationSet.updatedBy
            });
          } 
        });

        if (inventoryDataUpdate.length > 0) {
          await Promise.all(inventoryDataUpdate).catch(err => console.log(err));
        };

        let newInventoryIds;
        if (inventoryDataInsert.length > 0) {
          newInventoryIds = await this.labSamplesValidationInventory.bulkCreate(inventoryDataInsert)
            .then(records => records.map(record => record.id))
            .catch(err => {
              console.log(err);
              return [];
            });

          newInventoryIds.length && newInventoryIds.forEach((id, index) => {
            inventory.push({
              dataId: dataIdArray[index],
              dbId: +id
            })
          })
        };

        dbSet.observation_inputs = labSampleValidationSet.observation_inputs;

        if (labSampleValidationSet.observation_inputs && labSampleValidationSet.observation_inputs.inventory &&
          labSampleValidationSet.observation_inputs.inventory.totalQuantity) {
          dbSet.total_quantity = labSampleValidationSet.observation_inputs.inventory.totalQuantity;
        }
      }

      if (labSampleValidationSet.ph !== null) {
        dbSet.ph = labSampleValidationSet.ph;
      }

      if (labSampleValidationSet.whc !== null) {
        dbSet.whc = labSampleValidationSet.whc;
      }

      if (labSampleValidationSet.ohc !== null) {
        dbSet.ohc = labSampleValidationSet.ohc;
      }

      if (labSampleValidationSet.moisture !== null) {
        dbSet.moisture = labSampleValidationSet.moisture;
      }

      if (labSampleValidationSet.lgc !== null) {
        dbSet.lgc = labSampleValidationSet.lgc;
      }

      if (labSampleValidationSet.fs !== null) {
        dbSet.fs = labSampleValidationSet.fs;
      }

      if (labSampleValidationSet.fc !== null) {
        dbSet.fc = labSampleValidationSet.fc;
      }

      if (labSampleValidationSet.dsg !== null) {
        dbSet.dsg = labSampleValidationSet.dsg;
      }

      if (labSampleValidationSet.bd !== null) {
        dbSet.bd = labSampleValidationSet.bd;
      }

      if (labSampleValidationSet.ec !== null) {
        dbSet.ec = labSampleValidationSet.ec;
      }

      if (labSampleValidationSet.es !== null) {
        dbSet.es = labSampleValidationSet.es;
      }

      let labSampleValidationData = await this.labSamplesValidation.update(
        dbSet,
        {
          where: {
            id: labSampleValidationId,
          },
        }
      );

      if (labSampleValidationData !== null) {
        error = false;
      }

      return callback(error, {inventory});
    } catch (error) {
      return callback(true, error);
    }
  }

  public async markPlantAsOriginal(
    plantId: number,
    isOriginal: number,
    scientificName: string,
    callback: Function
  ): Promise<any> {
    try {
      let plantCount = await this.plants
        .count({
          attributes: ["id"],
          where: {
            id: plantId,
          },
        })
        .catch((err) => console.log(err));

      if (!plantCount || plantCount == 0)
        return callback(true, "PLANT0007", null);

      await this.plants
        .update(
          {
            is_original: isOriginal,
          },
          {
            where: { id: plantId },
          }
        )
        .catch((err) => console.log(err));

      //If any plant will mark as original then we have to make other plants as duplicate having same scientificName
      if (isOriginal == 1) {
        await this.plants
          .update(
            {
              is_original: 0,
            },
            {
              where: {
                scientific_name: scientificName,
                id: {
                  [Op.ne]: plantId,
                },
              },
            }
          )
          .catch((err) => console.log(err));

        return callback(false, "PLANT0003", null);
      }
      return callback(false, "PLANT0003", null);
    } catch (error) {
      createLog(
        error,
        "markPlantAsOriginal",
        {
          plantId: plantId,
          isOriginal: isOriginal,
          scientificName: scientificName,
        },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getDuplicatePlants(
    plantId: number,
    callback: Function
  ): Promise<any> {
    try {
      let plantDetails = await this.plants
        .findOne({
          attributes: ["id", "scientific_name"],
          where: {
            id: plantId,
          },
        })
        .catch((err) => console.log(err));

      let duplicatePlants = await this.plants
        .findAll({
          attributes: [
            "id",
            "name",
            ["scientific_name", "scientificName"],
            ["is_original", "isOriginal"],
          ],
          where: {
            scientific_name: plantDetails.scientific_name,
            id: {
              [Op.ne]: plantId,
            },
          },
        })
        .catch((err) => console.log(err));

      duplicatePlants = JSON.parse(JSON.stringify(duplicatePlants));

      return callback(false, "PLANT0060", duplicatePlants);
    } catch (error) {
      createLog(
        error,
        "getDuplicatePlants",
        { plantId: plantId },
        "plantModel"
      );

      return callback(true, error);
    }
  }

  public async getLatestLabSampleId(callback: Function): Promise<any> {
    try {

      //let sampleNo = this.getLatestLabSampleNo().then.toString;
      console.log(this.getLatestLabSampleNo().then())
      await this.getLatestLabSampleNo().then(async (data) => {
        let sampleNo = data;
        return callback(false, "PLANT0064", {
          sampleNo: sampleNo,
        });
      })

    } catch (error) {
      createLog(error, "getLatestLabSampleId", null, "plantModel");
      return callback(true, "GEN0004", null);
    }
  }

  public async getLatestLabSampleNo() {
    let currentYear = new Date().getFullYear();
    let latestSampleId;
    let labId = await this.labSamples.findOne({
      attributes: ["id", ["sample_no", "sampleNo"]],
      where: {
        sample_no: {
          [Op.like]: "%" + currentYear + "%"
        }
      },
      limit: 1,
      order: [["id", "DESC"]],
    });

    if (labId) {
      labId = JSON.parse(JSON.stringify(labId));
      latestSampleId = parseInt(labId.sampleNo.split('/')[3]) + 1;
    } else {
      latestSampleId = 1;
    }

    console.log(`TLGC/LABVAL/${currentYear}/` + latestSampleId);
    return `TLGC/LABVAL/${currentYear}/` + latestSampleId;

  }
  public async getPlantSubParts(callback: Function): Promise<any> {
    try {
      let check = false;

      let subParts = await this.subParts.findAll({
        attributes: [
          ['id', "value"],
          ['name', "label"],
        ],
        where: {
          status: 1
        }
      });
      subParts = JSON.parse(JSON.stringify(subParts));
      return callback(check, subParts, "PLANT0046")

    } catch (error) {
      console.log(error);
      createLog(error, 'getPlantFormWithPlantPart', null, "plantModel");
      return callback(true, null, "PLANT0002")
    }
  };

  public async getLabSampleNoList(callback: Function): Promise<any> {
    try {
      let labSampleData = await this.labSamples.findAll({
        attributes: [
          ["id", "value"],
          ["sample_no", "label"]
        ],
        where: {
          status: IS_ACTIVE
        }
      });

      labSampleData = JSON.parse(JSON.stringify(labSampleData));
      return callback(false, labSampleData, "PLANT0065");
    } catch (error) {
      console.log(error);
      createLog(error, "getLabSampleNoList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  };
  public async getLabSampleNoListById(plantId: number, callback: Function): Promise<any> {
    try {
      let labSampleData = await this.labSamples.findAll({
        attributes: [
          ["id", "value"],
          ["sample_no", "label"],
          [Sequelize.col("forms.name"), "formName"],
        ],
        include: [
          {
            model: this.forms,
            as: "forms",
            attributes: [],
            required: false
          },
          {
            model: this.suppliers,
            attributes: ["supplier_name"],
            required: false
          }
        ],
        where: {
          status: IS_ACTIVE,
          plant_id: plantId
        }
      }).catch(error => console.log(error));

      labSampleData = JSON.parse(JSON.stringify(labSampleData));

      labSampleData && labSampleData.length && labSampleData.forEach((sample: any) => {
        if (sample.formName || sample.supplier?.supplier_name) {
          sample.label = sample.label + " [" + (sample.formName ? sample.formName : "") + (sample.formName && sample.supplier?.supplier_name ? ", " : "") + (sample.supplier?.supplier_name ? sample.supplier.supplier_name : "") + "]";
        }

        delete sample?.formName;
        delete sample?.supplier;
      });
      return callback(false, labSampleData, "PLANT0065");
    } catch (error) {
      console.log(error);
      createLog(error, "getLabSampleByPlantId", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  };
  public async getGeographicalAreaList(callback: Function): Promise<any> {
    try {
      let geographicalData = await this.geographical.findAll({
        attributes: [
          ["id", "value"],
          ["geographical_area", "label"]
        ],
        where: {
          status: IS_ACTIVE
        }
      }).catch(error => console.log(error));

      geographicalData = JSON.parse(JSON.stringify(geographicalData));

      return callback(false, geographicalData, "PLANT0066");
    } catch (error) {
      console.log(error);
      createLog(error, "getGeographicalAreaList", null, "plantModel");

      return callback(true, null, "PLANT0002");
    }
  };


  public async addLabSampleSheet(labSampleId: any, files: Array<any>, userId: number, callback: Function): Promise<any> {
    try {

      let labData = await this.labSamples.findOne({
        where: {
          id: labSampleId,
          status: IS_ACTIVE
        }
      });

      labData = JSON.parse(JSON.stringify(labData));
      if (!labData) {
        return callback(true, 'LABSAMPLE0003', null);
      }

      await this.labSamples.update({
        sample_sheet_path: files[0].file,
        sample_sheet: files[0].originalName,
        updated_by: userId
      }, {
        where: {
          id: labSampleId,
          status: IS_ACTIVE
        }
      });

      let response = {
        id: labSampleId,
        sampleSheet: files[0].originalName,
        sampleSheetPath: process.env.S3_BUCKET_URL + "/" + process.env.LAB_SAMPLE_SHEET_URL + labSampleId + "/" + files[0].file
      }

      return callback(false, "LABSAMPLE0002", response);

    } catch (error) {
      createLog(
        error,
        "addLabSampleSheet",
        {
          labSampleId: labSampleId,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  };

  public async addFunctionalitySheet(plantFunctionalityId: any, files: Array<any>, userId: number, callback: Function): Promise<any> {
    try {

      let functionalityData = await this.plantsFunctionalities.findOne({
        where: {
          id: plantFunctionalityId,
          status: IS_ACTIVE
        }
      });

      functionalityData = JSON.parse(JSON.stringify(functionalityData));
      if (!functionalityData) {
        return callback(true, 'PLANT_FUNCT_LE0003', null);
      }

      await this.plantsFunctionalities.update({
        functionality_sheet_path: files[0].file,
        functionality_sheet: files[0].originalName,
        updated_by: userId
      }, {
        where: {
          id: plantFunctionalityId,
          status: IS_ACTIVE
        }
      });

      let response = {
        id: plantFunctionalityId,
        sampleSheet: files[0].originalName,
        sampleSheetPath: process.env.S3_BUCKET_URL + "/" + process.env.PLANT_FUNCTIONALITY_SHEET_URL + plantFunctionalityId + "/" + files[0].file
      }

      return callback(false, "PLANT_FUNCT_LE0002", response);

    } catch (error) {
      createLog(
        error,
        "addFunctionalitySheet",
        {
          plantFunctionalityId: plantFunctionalityId,
        },
        "plantsModel"
      );
      return callback(true, null, "GEN0004");
    }
  };
  public async getPlantExtractions(request: Request, callback: Function): Promise<any> {
    try {
      let check = false;
      let limit = request?.body?.limit ? request.body.limit : parseInt(process.env.DEFAULT_RECORDS_LIMIT);

      let condition: { [k: string]: any } = {};
      let whereCondition: { [k: string]: any } = {};
      let conditionCheck = false;

      let plantForm = request?.body?.plantForm ? request.body.plantForm : '';
      let plantPart = request?.body?.plantPart ? request.body.plantPart : ''

      condition.limit = limit;
      condition.order = [["updated_at", "DESC"]];

      condition.attributes = [
        ["id", "plantExtractionId"],
        ["plant_id", "plantId"],
        ["plant_part_id", "plantPart"],
        ["form_id", "plantForm"],
        ["plant_sub_part_id", "plantSubPartId"],
        ["preparation", "preparation"],
        ["status", "status"],
        [Sequelize.col("forms.name"), "formName"],
        [Sequelize.col("plants.name"), "plantName"],
        [Sequelize.col("subParts.name"), "subPartName"],
        [Sequelize.col("plantsParts.name"), "plantPartName"],
        [Sequelize.col("plantsImages1.id"), "imageId"],
        [Sequelize.col("plantsImages1.file_path"), "plantImage"],
      ];

      condition.include = [
        {
          model: this.forms,
          as: "forms",
          attributes: [],
          required: false,
        },
        {
          model: this.subParts,
          as: "subParts",
          attributes: [],
          required: false,
        },
        {
          model: this.plantsParts,
          as: "plantsParts",
          attributes: [],
          required: true,
        },
        {
          model: this.plants,
          as: "plants",
          attributes: [],
          required: true,
          include: []
        },
        {
          model: this.plantsImages,
          as: "plantsImages1",
          attributes: [],
          required: false,
          where: { default: 1 },
        },
      ];

      if (request.body.searchColumnList && request.body.searchString) {
        let tempArSet = [];
        request.body.searchColumnList.forEach((columnName) => {
          let tempData: { [k: string]: any } = {};
          if (columnName == "preparation") {
            tempData.preparation = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }
          if (columnName == "plantName") {
            tempData["$plants.name$"] = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }
          if (Object.keys(tempData).length) tempArSet.push(tempData);

        });
        if (tempArSet.length) {
          conditionCheck = true;

          whereCondition = { [Op.or]: tempArSet };
        }
      };

      whereCondition.status = IS_ACTIVE;

      if (plantForm && Number.isInteger(plantForm)) {
        whereCondition.form_id = plantForm;
      };

      if (plantPart && Number.isInteger(plantPart)) {
        whereCondition.plant_part_id = plantPart;
      };

      condition.where = whereCondition;

      let plantData = await this.plantsExtraction.findAll(condition).catch(error => console.log(error));

      plantData = JSON.parse(JSON.stringify(plantData));

      let dataSet: { [k: string]: any } = {};

      dataSet.totalResultCount = plantData?.length ? plantData.length : 0

      dataSet.rowList = [];
      if (Object.keys(plantData).length) {
        plantData.forEach((data: any) => {
          let tempData: { [k: string]: any } = {};

          tempData.plantName = {
            value: data?.plantId ? data.plantId : '',
            label: data?.plantName ? data.plantName : ''
          };

          tempData.plantPart = {
            value: data?.plantPart ? data.plantPart : '',
            label: data?.plantPartName ? data.plantPartName : '',
          };

          tempData.plantForm = {
            value: data?.plantForm ? data.plantForm : '',
            label: data?.formName ? data.formName : '',
          };

          tempData.plantSubPart = {
            value: data?.plantSubPartId ? data.plantSubPartId : '',
            label: data?.subPartName ? data.subPartName : '',
          };

          tempData.preparation = {
            label: data?.preparation ? data.preparation : '',
          };

          tempData.plantImage = {
            value: data?.imageId ? data.imageId : '',
            label: data?.plantImage ? data.plantImage : '',
          }

          dataSet.rowList.push({
            id: data?.plantExtractionId,
            data: tempData,
          });
        });
      };

      return callback(check, dataSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantExtractions",
        {},
        "plantModel"
      );
      return callback(true, null, "PLANT0002");
    }
  };

  public async preparationFiltersList(callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let formData = await this.forms.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      formData = JSON.parse(JSON.stringify(formData));

      if (formData !== null) {
        filterOptionsMap.plantForm = { options: formData };
      };

      let plantPartData = await this.plantsParts.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      plantPartData = JSON.parse(JSON.stringify(plantPartData));

      if (plantPartData !== null) {
        filterOptionsMap.plantPart = { options: plantPartData };
      };

      return callback(check, { filterOptionsMap }, "PLANT0040");
    } catch (error) {
      console.log(error);
      createLog(error, "preparationFiltersList", null, "plantModel");

      return callback(true, null, "GEN0007");
    }
  };

  public async getLabValidationFromId(labSampleId: number, callback: Function): Promise<any> {
    try {

      let invertoryData = await this.labSamplesValidationInventory.findAll({
        attributes: [
          ["id", "id"],
          ["file_path", "filePath"]
        ],
        where: {
          lab_sample_id: labSampleId
        },
        raw: true
      }).catch(err => console.log(err));

      return callback(invertoryData ? false : true, invertoryData);
    } catch (error) {
      console.log(error);
      createLog(error, "getLabValidationFromId", null, "plantModel");
      return callback(true, null, "PLANT0002");
    }
  };

  public async updateLabSampleInventoryValidation(labSampleId: number, inventoryData: any,updatedBy:number, callback: Function): Promise<any> {
    try {

      let inventoryDataUpdate = [];

      if (inventoryData?.length > 0) {
        inventoryData?.forEach(inventory => {
          inventoryDataUpdate.push(
            this.labSamplesValidationInventory.update({
              file_path: inventory?.sampleDocument,
              updated_by: updatedBy
            }, {
              where: { id: +inventory.id }
            })
          )
        })
      };

      let labValidationData;
      if (inventoryDataUpdate.length > 0) {
        labValidationData = await Promise.all(inventoryDataUpdate).catch(err => console.log(err));
      };

      return callback(labValidationData ? false : true);
    } catch (error) {
      console.log(error);
      createLog(error, "updateLabSampleInventoryValidation", null, "plantModel");
      return callback(true, null, "PLANT0002");
    }
  };

}

export default new Plants();