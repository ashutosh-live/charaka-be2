import { Request, Response } from "express";
import { DataTypes, INTEGER, Op, Sequelize,QueryTypes } from "sequelize";
import db from "../helpers/databaseConfig";
import {
  AddFunctionalities,
  UpdateFunctionalities,
  AdditiveProductCat,
  AdditiveUpdateReplacement,
  updateAdditivesynonyms,
  addAdditivesynonyms,
  AdditiveFoodCat,
  AdditiveReplacement,
  AdditiveReplacementRegions,
  AddAdditives,
  PlantExtractionValidate
} from "../interface/additives";
import { addAdditiveRegions } from "../interface/region";
import * as moment from "moment";
import * as _ from "lodash";
import plantPartsModel from "./plantPartsModel";
import plantsModel from "./plantsModel";
import responseCode from "../helpers/response";
import { createLog } from "./loggerModel";
import { REPLACEMENT_FUNCTIONALITY_PROPERTIES } from "../helpers/additiveGroupMapping";
import {
  REWORK_PENDING_STATUS, COMPLETED_STATUS, PRIMARY_REPLACEMENT_TYPE, SECONDARY_REPLACEMENT_TYPE, PRIMARY_REPLACEMENT_TYPE_LABEL, SECONDARY_REPLACEMENT_TYPE_LABEL, IS_INACTIVE,
  IS_ULTRAPROCESSED, IS_ANIMAL_BASED, IS_ACTIVE, QUALITY_REVIEW_PENDING, RESEARCH_PENDING, STATUS_OPTION, IS_ACTIVE_OR_INACTIVE, ADDITIVE_DETAIL_LABEL, PHYSICO_CHEMICAL_LABEL,
  ORGANOLEPTIC_LABEL, SUSTAINABILITY_LABEL, ANIMAL_USE_HEALTH_LABEL, ULTRA_PROCESSED_HEALTH_LABEL, ANIMAL_INGREDIENT_LABEL, ULTRA_INGREDIENT_LABEL, ADDITIVE_DETAIL_PROPERTY,
  IS_ULTRA_BASED_UPLOAD, IS_ANIMAL_BASED_UPLOAD, ADDITIVE_FILE_PATH, QUALITY_REVIEW_COMPLETE
} from "../helpers/constant"

import { SUSTAINABILITY, ANIMAL_USE_HEALTH, ULTRA_PROCESSED_HEALTH, ADDITIVE_DETAIL, ORGANOLEPTIC, PHYSICO_CHEMICAL, ANIMAL_INGREDIENT, ULTRA_INGREDIENT } from "../helpers/additiveGroupMapping";

class Additives {
  public additives;
  private users;
  private additivesTasks;
  private researchStages;
  private additivesRegions;
  private additivesFunctionalities;
  private status;
  private additivesImages;
  private additivesPhysico;
  private additivesNutrional;
  private additivesOrganoleptic;
  private additivesCat;
  private additivesFoodCategories;
  private additivesReplacements;
  private additivesReplacementsRegions;
  public foodCategory;
  public functionalities;
  private additivesProductCategories;
  public productCategory;
  private additivesSynonyms;
  private languages;
  private additivesSynonymsLanguages;
  private usersProfiles;
  private usersRoles;
  private additivesActivityLog;
  private additiveReplacementTags;
  private additiveReplacementGroup;
  private additiveReplacementGroupDetails;
  private additiveReplacementGroupLogs;
  private additiveReplacementGroupLogsFiles;
  private plants;
  private plantsExtraction;
  private additiveReplacementLogTags;
  private additiveGroupReplacementProperties;
  private additiveTaskAssignee;
  private plantsFunctionalities;
  private additiveProperties;
  private additiveUploadSheets;
  private additiveAnimalBasedHealthProperties;
  private additiveUltraprocessedHealthProperties;
  private additiveSustainabilityProperties;
  private forms;
  private subParts;
  private plantsParts;
  private plantExtractionSample;
  private labSamples;
  private plantsImages;
  private additivesReplacementsComments;

  constructor() {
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
          defaultValue: 0,
        },
        is_animal_based: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        description: {
          type: DataTypes.STRING,
        },
        is_original: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        plant_extraction_id: {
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

    this.additivesTasks = db.define(
      "additives_tasks",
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

    this.additivesActivityLog = db.define(
      "additives_activity_logs",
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

    this.additivesRegions = db.define(
      "additives_regions",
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
        region_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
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

    this.additivesSynonymsLanguages = db.define(
      "additives_synonyms_languages",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_synonym_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        language_id: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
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
        freezeTableName: true
      }
    );

    this.languages = db.define(
      "languages",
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
        short_code: {
          type: DataTypes.STRING,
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

    this.additivesPhysico = db.define(
      "additives_physicochemical_mechanical_properties",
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
        emulsion_ability: {
          type: DataTypes.DECIMAL,
        },
        emulsion_stability: {
          type: DataTypes.DECIMAL,
        },
        titrable_acidity: {
          type: DataTypes.DECIMAL,
        },
        water_holding_capacity: {
          type: DataTypes.DECIMAL,
        },
        oil_holding_capacity: {
          type: DataTypes.DECIMAL,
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
        others: {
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

    this.additivesOrganoleptic = db.define(
      "additives_organoleptic_sensory_properties",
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
        smell: {
          type: DataTypes.INTEGER,
        },
        color_appearance: {
          type: DataTypes.STRING,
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

    this.additivesCat = db.define(
      "additives_product_categories",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_id: {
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

    this.additivesFoodCategories = db.define(
      "additives_food_categories",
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

    this.additivesProductCategories = db.define(
      "additives_product_categories",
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
        product_category_id: {
          type: DataTypes.INTEGER,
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
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
      },
      {
        timestamps: false,
      }
    );

    this.additivesReplacements = db.define(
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
        comment: {
          type: DataTypes.STRING,
        },
        replacement_type: {
          type: DataTypes.INTEGER,
        },
        replacement_status: {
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

    this.additivesReplacementsRegions = db.define(
      "additives_plant_replacements_regions",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        combination_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        region_id: {
          type: DataTypes.INTEGER,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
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
        freezeTableName: true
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
        comment: {
          type: DataTypes.TEXT,
        },
        replacement_type: {
          type: DataTypes.INTEGER,
        },
        replacement_status: {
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

    this.additiveReplacementGroup = db.define(
      "additives_group_replacement",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        group_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        additive_id: {
          type: DataTypes.INTEGER,
        },
        is_approved: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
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

    this.additiveReplacementGroupDetails = db.define(
      "additives_group_replacement_plants",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additives_group_replacement_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        additives_plant_replacement_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        plant_extraction_id: {
          type: DataTypes.INTEGER,
        },
        plant_functionality_id: {
          type: DataTypes.INTEGER,
        },
        percentage: {
          type: DataTypes.INTEGER,
          allowNull: false,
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

    this.additiveReplacementGroupLogs = db.define(
      "additives_group_replacement_logs",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_id: {
          type: DataTypes.INTEGER,
        },
        additive_replacement_group_id: {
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
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        timestamps: false,
        freezeTableName: true,
      }
    );

    this.additiveReplacementGroupLogsFiles = db.define(
      "additives_group_replacement_log_files",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additive_replacement_group_log_id: {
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
        source_link: {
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
        timestamps: false
      }
    );

    this.additiveReplacementLogTags = db.define(
      "additives_group_replacement_tags",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additives_group_replacement_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        tag: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.INTEGER,
        },
        updated_at: {
          type: DataTypes.DATE,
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

    this.additiveGroupReplacementProperties = db.define(
      "additives_group_replacement_properties",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        additives_group_replacement_id: {
          type: DataTypes.INTEGER,
        },
        melting_freezing_point: {
          type: DataTypes.STRING,
        },
        ph_maximum_concentration: {
          type: DataTypes.STRING,
        },
        emulsion_stability: {
          type: DataTypes.DECIMAL,
        },
        emulsion_ability: {
          type: DataTypes.DECIMAL,
        },
        hlb: {
          type: DataTypes.NUMBER,
        },
        zeta_potential: {
          type: DataTypes.DECIMAL,
        },
        antioxidant_acitivity: {
          type: DataTypes.INTEGER,
        },
        viscosity: {
          type: DataTypes.INTEGER,
        },
        water_holding_capacity: {
          type: DataTypes.DECIMAL,
        },
        oil_holding_capacity: {
          type: DataTypes.DECIMAL,
        },
        relative_sweetness: {
          type: DataTypes.DECIMAL,
        },
        glycemic_index: {
          type: DataTypes.DECIMAL,
        },
        moisture: {
          type: DataTypes.INTEGER,
        },
        titrable_acidity: {
          type: DataTypes.DECIMAL,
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


    this.additiveTaskAssignee = db.define(
      "additives_tasks_assignee",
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
        previous_workStatus: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        workStatus: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        food_category_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        assigned_to: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        comments: {
          type: DataTypes.TEXT,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
        freezeTableName: true,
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

    this.additiveSustainabilityProperties = db.define(
      "additive_sustainability_properties",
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
        carbon_foot_print: {
          type: DataTypes.STRING,
        },
        additional_comments: {
          type: DataTypes.STRING,
        },
        energy_consumptions: {
          type: DataTypes.STRING,
        },
        water_consumptions: {
          type: DataTypes.STRING,
        },
        land_consumptions: {
          type: DataTypes.STRING,
        },
        references: {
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

    this.additiveUltraprocessedHealthProperties = db.define(
      "additive_ultraprocessed_health_properties",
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
        no_of_prosess_steps: {
          type: DataTypes.INTEGER,
        },
        temperature: {
          type: DataTypes.STRING,
        },
        pressure: {
          type: DataTypes.STRING,
        },
        chemical_residues_name: {
          type: DataTypes.STRING,
        },
        chemical_residues_amount: {
          type: DataTypes.INTEGER,
        },
        nutrition_before_processing: {
          type: DataTypes.STRING,
        },
        nutrition_after_processing: {
          type: DataTypes.STRING,
        },
        food_uses: {
          type: DataTypes.STRING,
        },
        other_uses: {
          type: DataTypes.STRING,
        },
        health_impact: {
          type: DataTypes.STRING,
        },
        references: {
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

    this.additiveAnimalBasedHealthProperties = db.define(
      "additive_animal_based_health_properties",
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
        food_uses: {
          type: DataTypes.STRING,
        },
        other_uses: {
          type: DataTypes.STRING,
        },
        health_impact: {
          type: DataTypes.STRING,
        },
        references: {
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

    this.additiveUploadSheets = db.define(
      "additive_uploaded_sheets",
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
        file_name: {
          type: DataTypes.STRING,
        },
        file_path: {
          type: DataTypes.STRING,
        },
        animal_ultra: {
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
        freezeTableName: true
      }
    );

    this.additiveProperties = db.define(
      "additives_properties",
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
        animal_origin: {
          type: DataTypes.STRING,
        },
        secondary_functionality: {
          type: DataTypes.STRING,
        },
        references: {
          type: DataTypes.STRING,
        },
        ultra_references: {
          type: DataTypes.STRING,
        },
        animal_references: {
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

    this.additivesReplacementsComments = db.define(
      "additives_plant_replacements_comments",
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
        comment: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        created_at: {
          type: DataTypes.DATE,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        }
      },
      {
        timestamps: false,
        freezeTableName: true,
      }
    );

    this.forms = plantsModel.forms;
    this.plantsParts = plantsModel.plantsParts;
    this.subParts = plantsModel.subParts;
    this.plantExtractionSample = plantsModel.plantExtractionSample;
    this.labSamples = plantsModel.labSamples;
    this.plantsImages = plantsModel.plantsImages;

    this.users.hasOne(this.usersProfiles, {
      as: "usersProfiles",
      foreignKey: "user_id",
    });
    this.usersProfiles.belongsTo(this.users, { foreignKey: "id" });

    this.additives.hasOne(this.additivesTasks, {
      as: "additives_task",
      foreignKey: "additive_id",
    });
    this.additivesTasks.belongsTo(this.additives, { foreignKey: "id" });

    this.additives.hasOne(this.researchStages, {
      as: "researchStages",
      foreignKey: "id",
      sourceKey: "status",
    });
    this.researchStages.belongsTo(this.additives, {
      as: "additives",
      foreignKey: "status",
      targetKey: "status",
    });

    this.status.hasMany(this.additives, { foreignKey: "id" });
    this.additives.belongsTo(this.status, {
      as: "statusTable",
      foreignKey: "status",
    });

    this.users.hasMany(this.additivesTasks, {
      as: "additives_task",
      foreignKey: "id",
    });
    this.additivesTasks.belongsTo(this.users, {
      as: "usersTable",
      foreignKey: "updated_by",
    });

    this.users.hasMany(this.additivesTasks, {
      as: "additives_task1",
      foreignKey: "id",
    });
    this.additivesTasks.belongsTo(this.users, {
      as: "usersTable1",
      foreignKey: "assigned_to",
    });

    this.additives.hasOne(this.foodCategory, {
      as: "foodCategory",
      foreignKey: "id",
      sourceKey: "food_category_id",
    });
    this.foodCategory.belongsTo(this.additives, {
      as: "additives",
      foreignKey: "food_category_id",
      targetKey: "food_category_id",
    });

    this.additives.hasOne(this.productCategory, {
      as: "productCategory",
      foreignKey: "id",
      sourceKey: "product_category_id",
    });
    this.productCategory.belongsTo(this.additives, {
      as: "additives",
      foreignKey: "product_category_id",
      targetKey: "product_category_id",
    });

    this.additives.hasOne(this.functionalities, {
      as: "functionalities",
      foreignKey: "id",
      sourceKey: "functionality_id",
    });
    this.functionalities.belongsTo(this.additives, {
      as: "additives",
      foreignKey: "functionality_id",
      targetKey: "functionality_id",
    });

    this.additives.hasOne(this.additivesFunctionalities, {
      as: "additivesFunctionalities",
      foreignKey: "additive_id",
      sourceKey: "id",
    });
    this.additivesFunctionalities.belongsTo(this.additives, {
      as: "additives",
      foreignKey: "id",
      targetKey: "id",
    });

    this.users.hasOne(this.usersRoles, {
      as: "usersRoles",
      foreignKey: "user_id",
    });
    this.usersRoles.belongsTo(this.users, { foreignKey: "id" });

    this.additives.hasOne(this.additivesSynonyms, {
      as: "additivesSynonyms",
      foreignKey: "additive_id",
    });
    this.additivesSynonyms.belongsTo(this.additives, { foreignKey: "id" });

    this.additivesSynonymsLanguages.hasOne(this.additivesSynonyms, {
      as: "additivesSynonyms",
      foreignKey: "id",
      sourceKey: "additive_synonym_id",
    });
    this.additivesSynonyms.belongsTo(this.additivesSynonymsLanguages, {
      as: "additivesSynonymsLanguages",
      foreignKey: "additive_synonym_id",
      targetKey: "additive_synonym_id",
    });

    this.additivesSynonymsLanguages.hasOne(this.languages, {
      as: "languages",
      foreignKey: "id",
      sourceKey: "language_id",
    });
    this.languages.belongsTo(this.additivesSynonymsLanguages, {
      as: "additivesSynonymsLanguages",
      foreignKey: "language_id",
      targetKey: "language_id",
    });

    this.additivesActivityLog.hasOne(this.users, {
      as: "users",
      foreignKey: "id",
      sourceKey: "user_id",
    });
    this.users.belongsTo(this.additivesActivityLog, { foreignKey: "user_id" });
    this.additivesActivityLog.belongsTo(this.users, {  targetKey: 'id', as: 'assigneeUser' });
    this.additivesActivityLog.belongsTo(this.users, { foreignKey: 'user_id', targetKey: 'id', as: 'assigneeCreatedBy' });
    this.additivesActivityLog.belongsTo(this.additives, { foreignKey: 'additive_id', targetKey: 'id', as: 'assignedToAdditive' });
    this.additivesActivityLog.belongsTo(this.researchStages, { foreignKey: 'workStatus', targetKey: 'id', as: 'assigneeResearchStages' });
    this.additivesActivityLog.belongsTo(this.researchStages, { targetKey: 'id', as: 'assigneePreviousResearchStatus' });

    this.additivesActivityLog.hasOne(this.additives, {
      as: "additives",
      foreignKey: "id",
      sourceKey: "additive_id",
    });
    // this.additives.belongsTo(this.additivesActivityLog, { foreignKey: 'additive_id' });

    this.additiveReplacementGroupDetails.hasOne(this.additiveReplacementGroup, {
      as: "additiveReplacementGroup",
      foreignKey: "id",
      sourceKey: "additives_group_replacement_id",
    });
    this.additiveReplacementGroup.belongsTo(
      this.additiveReplacementGroupDetails,
      {
        as: "additiveReplacementGroupDetails",
        foreignKey: "additives_group_replacement_id",
        targetKey: "additives_group_replacement_id",
      }
    );

    this.additiveReplacementGroupDetails.hasOne(this.plantsExtraction, {
      as: "plantsExtraction",
      foreignKey: "id",
      sourceKey: "plant_extraction_id",
    });
    this.plantsExtraction.belongsTo(this.additiveReplacementGroupDetails, {
      as: "additiveReplacementGroupDetails1",
      foreignKey: "plant_extraction_id",
      targetKey: "plant_extraction_id",
    });

    this.plantsExtraction.hasOne(this.plants, {
      as: "plants",
      foreignKey: "id",
      sourceKey: "plant_id",
    });
    this.plants.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction1",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });

    this.additiveReplacementGroupLogs.hasMany(
      this.additiveReplacementGroupLogsFiles,
      {
        foreignKey: "additive_replacement_group_log_id",
        as: "additiveReplacementGroupLogsFiles",
      }
    );
    this.additiveReplacementGroupLogs.hasMany(this.additiveReplacementLogTags, {
      foreignKey: "additives_group_replacement_id",
      as: "additiveReplacementGroupLogsTags",
    });

    this.additiveReplacementTags.belongsTo(this.foodCategory, {
      as: "foodCategory1",
      foreignKey: "food_category",
    });

    this.additiveReplacementTags.belongsTo(this.productCategory, {
      as: "productCategory1",
      foreignKey: "product_category",
    });

    // this.additiveTaskAssignee.belongsTo(this.productCategory, { as: "productCategory2",
    //   foreignKey: 'product_category_id',
    //   targetKey: 'id',
    // });

    this.additiveReplacementTags.belongsTo(this.foodCategory, { foreignKey: 'food_category', as: 'additiveReplacementFood' });
    this.additiveReplacementTags.belongsTo(this.productCategory, { foreignKey: 'product_category', as: 'additiveReplacementProduct' });

    this.additiveTaskAssignee.hasOne(this.researchStages, {
      as: "researchStages2",
      foreignKey: "id",
      sourceKey: 'workStatus'
    });
    this.additiveTaskAssignee.belongsTo(this.foodCategory, {
      as: "foodCategory2",
      foreignKey: 'food_category_id',
      targetKey: 'id',
    });

    this.additivesReplacements.belongsTo(this.status, { foreignKey: 'replacement_status', targetKey: 'id', as: 'additiveReplacementStatus' });
    this.additivesReplacements.belongsTo(this.users, { foreignKey: 'created_by', targetKey: 'id', as: 'additiveReplacementCreatedByUsers' });

    this.additivesReplacements.belongsTo(this.additiveReplacementTags, { foreignKey: 'id', targetKey: 'additives_plant_replacement_id', as: 'additiveReplacementTags1' });

    this.additivesReplacements.belongsTo(this.additives, { foreignKey: 'additive_id', targetKey: 'id', as: 'additiveTaskAssigneAdditives' });
    this.additivesReplacements.hasMany(this.additiveReplacementTags, {
      as: "additiveReplacementFoodCategory",
      foreignKey: "additives_plant_replacement_id",
    });

    this.additiveReplacementTags.belongsTo(this.additivesReplacements, {
      as: "additiveReplacementTags2",
      foreignKey: "additives_plant_replacement_id",
      targetKey: "id"
    });



    this.additiveTaskAssignee.belongsTo(this.users, { foreignKey: 'assigned_to', targetKey: 'id', as: 'assigneeUser' });
    this.additiveTaskAssignee.belongsTo(this.users, { foreignKey: 'created_by', targetKey: 'id', as: 'assigneeCreatedBy' });
    this.additiveTaskAssignee.belongsTo(this.additives, { foreignKey: 'additive_id', targetKey: 'id', as: 'assignedToAdditive' });
    this.additiveTaskAssignee.belongsTo(this.researchStages, { foreignKey: 'workStatus', targetKey: 'id', as: 'assigneeResearchStages' });
    this.additiveTaskAssignee.belongsTo(this.researchStages, { foreignKey: 'previous_workStatus', targetKey: 'id', as: 'assigneePreviousResearchStatus' });

    this.additives.hasMany(this.additiveUploadSheets,
      {
        foreignKey: "additive_id",
        targetKey: "additive_id",
        as: "additiveUploadSheets",
      }
    );

    this.additiveAnimalBasedHealthProperties.belongsTo(this.additives, {
      foreignKey: "additive_id", as: "additiveAnimalBasedHealthProperties",
    });

    this.additivesReplacements.belongsTo(this.plantsExtraction, {
      foreignKey: "plant_extraction_id", as: "additivesReplacementsExtraction",
    });

    // this.additiveUltraprocessedHealthProperties.belongsTo(this.additives, {
    //   foreignKey: "additive_id", as: "additiveUltraprocessedHealthProperties",
    // });

    this.additives.belongsTo(this.additiveProperties, {
      foreignKey: "id", targetKey: "additive_id", as: "additiveProperties",
    });

    this.plantsExtraction.hasMany(this.plantExtractionSample, { as: "extractionSample", foreignKey: "plant_extraction_id" });
    this.plantExtractionSample.belongsTo(this.plantsExtraction, { foreignKey: "id" });


    this.plantsExtraction.hasOne(this.subParts, {as: "subParts", foreignKey: "id", sourceKey: "plant_sub_part_id", });
    this.subParts.belongsTo(this.plantsExtraction, {as: "plantsExtraction2", foreignKey: "plant_sub_part_id", targetKey: "plant_sub_part_id", });

    this.plantsExtraction.hasOne(this.plantsParts, {as: "plantsParts", foreignKey: "id", sourceKey: "plant_part_id", });
    this.plantsParts.belongsTo(this.plantsExtraction, {as: "plantsExtraction3", foreignKey: "plant_part_id", targetKey: "plant_part_id",});

    this.plantsExtraction.belongsTo(this.forms, { as: "plantForms", foreignKey: "form_id", targetKey: "id" });

    this.plantsExtraction.hasOne(this.plantsImages, {
      as: "plantsImages1",
      foreignKey: "plant_id",
      sourceKey: "plant_id",
    });
    this.plantsImages.belongsTo(this.plantsExtraction, {
      as: "plantsExtraction4",
      foreignKey: "plant_id",
      targetKey: "plant_id",
    });
  }

  public async updateAdditiveProperties(request: Request, callback: Function): Promise<any> {
    try {
      let check = true;
      let error = false;

      if (request.body.propertyName) {

        let propertyNameArray = this.getPropertyMappingObject(request.body.propertyType);
        if (!propertyNameArray) return callback(true, 'ADTIVE0098');

        let propertyNameObject = propertyNameArray.find((property) => property.propertyName == request.body.propertyName);

        if (!propertyNameObject) return callback(true, "ADTIVE0096");
        let propertyObject = this.getPropertyObject(propertyNameObject.dbTabel);

        let setDb: { [k: string]: any } = {};

        let whereSet: { [key: string]: any } = {
          additive_id: request.body.additiveId,
        };

        if (request.body.propertyType == ADDITIVE_DETAIL_LABEL) {
          whereSet = { id: request.body.additiveId };
        };

        let additiveSet = await propertyObject.findOne({
          where: whereSet,
        });

        if (additiveSet !== null) {

          setDb[propertyNameObject.dbName] = request.body.propertyValue;
          setDb["updated_by"] = request.headers.userId || 0;

          let returnData = await propertyObject.update(setDb, {
            where: whereSet,
          }).catch(err => error = true);

          if (returnData !== null) {
            check = false;
          }
        } else {
          setDb["additive_id"] = request.body.additiveId;
          setDb["created_by"] = request.headers.userId || 0;
          setDb[propertyNameObject.dbName] = request.body.propertyValue;
          let returnData = await propertyObject.create(setDb).catch(err => error = true);

          if (returnData !== null) {
            check = false;
          }
        }
      };

      if (error) {
        return callback(true, "ADTIVE0097");
      }

      return callback(check, "GEN0006");
    } catch (error) {
      createLog(
        error,
        "updateAdditiveProperties",
        request.body,
        "additivesModel"
      );
      console.log('--->', error);

      return callback(true);
    }
  }

  public async addAdditivesynonyms(
    sysnonimsData: addAdditivesynonyms,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      for (const key in sysnonimsData.language) {
        let additiveSynonyms = await this.additivesSynonymsLanguages.findOne({
          attributes: [
            [Sequelize.col("additive_synonym_id"), "additivesSynonymsId"],
            [Sequelize.col("additivesSynonyms.name"), "additivesSynonymsName"],
            [Sequelize.col("languages.id"), "additivesSynonymsLanguageId"],
            [Sequelize.col("languages.name"), "additivesSynonymsLanguageName"],
            [
              Sequelize.col("languages.short_code"),
              "additivesSynonymsLanguageShortCode",
            ],
          ],
          include: [
            {
              model: this.additivesSynonyms,
              as: "additivesSynonyms",
              attributes: [],
              required: false,
            },
            {
              model: this.languages,
              as: "languages",
              attributes: [],
              required: false,
            },
          ],
          where: {
            "$additivesSynonyms.additive_id$": sysnonimsData.additiveId,
            "$additivesSynonyms.name$": sysnonimsData.synonyms,
            language_id: sysnonimsData.language[key],
          },
        });
        if (additiveSynonyms !== null) {
          return callback(error, "ADTIVE0047");
        }
      }

      let dbSet = {
        additive_id: sysnonimsData.additiveId,
        name: sysnonimsData.synonyms,
        created_by: sysnonimsData.createdBy,
      };

      let additivesSynonyms = await this.additivesSynonyms.create(dbSet);

      if (additivesSynonyms) {
        error = false;
        let dbLangSet = [];
        sysnonimsData.language.forEach((id) => {
          dbLangSet.push({
            additive_synonym_id: additivesSynonyms.id,
            language_id: id,
            created_by: sysnonimsData.createdBy,
          });
        });

        await this.additivesSynonymsLanguages.bulkCreate(dbLangSet);
      }

      return callback(error, "ADTIVE0035", additivesSynonyms.id);
    } catch (error) {
      console.log(error);
      createLog(error, "addAdditivesynonyms", sysnonimsData, "additivesModel");

      return callback(true, "GEN0007");
    }
  }

  public async updateAdditiveSynonym(
    sysnonimsData: updateAdditivesynonyms,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      for (const key in sysnonimsData.language) {
        let additiveSynonyms = await this.additivesSynonymsLanguages.findOne({
          attributes: [
            [Sequelize.col("additive_synonym_id"), "additivesSynonymsId"],
            [Sequelize.col("additivesSynonyms.name"), "additivesSynonymsName"],
            [Sequelize.col("languages.id"), "additivesSynonymsLanguageId"],
            [Sequelize.col("languages.name"), "additivesSynonymsLanguageName"],
            [
              Sequelize.col("languages.short_code"),
              "additivesSynonymsLanguageShortCode",
            ],
          ],
          include: [
            {
              model: this.additivesSynonyms,
              as: "additivesSynonyms",
              attributes: [],
              required: false,
            },
            {
              model: this.languages,
              as: "languages",
              attributes: [],
              required: false,
            },
          ],
          where: {
            "$additivesSynonyms.additive_id$": sysnonimsData.additiveId,
            "$additivesSynonyms.name$": sysnonimsData.synonyms,
            language_id: sysnonimsData.language[key],
          },
        });
        if (additiveSynonyms !== null) {
          return callback(true, "ADTIVE0047");
        }
      }

      if (sysnonimsData.additiveSynonymId && sysnonimsData.synonyms) {
        await this.additivesSynonyms.update(
          {
            name: sysnonimsData.synonyms,
          },
          {
            where: {
              id: sysnonimsData.additiveSynonymId,
            },
          }
        );
      }

      if (sysnonimsData.additiveSynonymId && sysnonimsData.language) {
        await this.additivesSynonymsLanguages.destroy({
          where: {
            additive_synonym_id: sysnonimsData.additiveSynonymId,
          },
        });

        let dbLangSet = [];
        sysnonimsData.language.forEach((id) => {
          dbLangSet.push({
            additive_synonym_id: sysnonimsData.additiveSynonymId,
            language_id: id,
            created_by: sysnonimsData.createdBy,
          });
        });
        await this.additivesSynonymsLanguages.bulkCreate(dbLangSet);
      }

      return callback(error, "ADTIVE0037", sysnonimsData.additiveSynonymId);
    } catch (error) {
      createLog(
        error,
        "updateAdditiveSynonym",
        sysnonimsData,
        "additivesModel"
      );

      return callback(true, "GEN0007");
    }
  }

  public async deleteAdditiveSynonym(
    additiveId: number,
    additiveSynonymId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesSynonymsLanguages.destroy({
        where: { additive_synonym_id: additiveSynonymId },
      });

      await this.additivesSynonyms.destroy({
        where: { id: additiveSynonymId, additive_id: additiveId },
      });

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "deleteAdditiveSynonym",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async updateAdditiveStatus(
    additiveId: number,
    userId,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      let currentStatus = await this.additives.findOne({
        attributes: [
          "comments",
          "status",
          [Sequelize.col("additives_task.assigned_to"), "assignedTo"],
          [Sequelize.col("additives_task.assigned_at"), "assignedAt"],
          [Sequelize.col("additives_task.due_date"), "dueDate"],
          [Sequelize.col("additives_task.updated_by"), "assigner"],
        ],
        include: [
          {
            model: this.additivesTasks,
            as: "additives_task",
            attributes: [],
            required: false,
          },
        ],
        where: { id: additiveId },
      });

      currentStatus = JSON.parse(JSON.stringify(currentStatus));

      if (currentStatus === null) {
        return callback(error, "ADTIVE0007");
      }

      if (currentStatus.status && currentStatus.status <= 1) {
        return callback(error, "ADTIVE0041");
      }

      if (currentStatus.status && currentStatus.status >= 10) {
        return callback(error, "ADTIVE0042");
      }
      let oldStatus = currentStatus.status;

      currentStatus.status++;

      await this.additives.update(
        { status: currentStatus.status, updated_by: userId },
        {
          where: {
            id: additiveId,
          },
        }
      );

      await this.additivesTasks.update(
        { research_stage_id: currentStatus.status, updated_by: userId },
        {
          where: {
            additive_id: additiveId,
          },
        }
      );

      //-------------------------------------------------------------

      let activityLog: { [key: string]: any } = {
        apiCall: "Additive Detail Page",
        taskAssigner: currentStatus.assigner ? currentStatus.assigner : "",
        taskAssignedTo: currentStatus.assignedTo
          ? currentStatus.assignedTo
          : "",
        taskAssignedAt: currentStatus.assignedAt
          ? currentStatus.assignedAt
          : "",
        oldStatus: oldStatus ? oldStatus : "",
        newStatus: currentStatus.status ? currentStatus.status : "",
        taskComment: currentStatus.comments ? currentStatus.comments : "",
        dueDate: currentStatus.dueDate ? currentStatus.dueDate : "",
        createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        createdBy: request.headers.userId || 0,
      };

      let logSet = {
        additive_id: additiveId,
        user_id: request.headers.userId || 0,
        activity_log: activityLog,
        ip:
          request.headers["x-forwarded-for"] ||
          request.connection.remoteAddress,
        user_agent: request.headers["user-agent"].replace(/\//g, " "),
        header_request: request.headers,
      };

      // console.log("logSet ==> ",logSet);

      await this.additivesActivityLog.create(logSet);

      return callback(error, "ADTIVE0043", {
        currentStatus: currentStatus.status,
      });
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateAdditiveStatus",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveTaskList(request: Request, callback: Function): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};

      let sortingSet = ["updated_at", "DESC"];
      if (request.body.sortKey && request.body.sortOrder) {
        if (request.body.sortKey == "additiveName") {
          sortingSet = ["name", request.body.sortOrder];
        }

        if (request.body.sortKey == "enumber") {
          sortingSet = ["enumber", request.body.sortOrder];
        }

        if (request.body.sortKey == "function") {
          sortingSet = ["functionalities.name", request.body.sortOrder];
        }

        if (request.body.sortKey == "currentStatus") {
          sortingSet = ["status", request.body.sortOrder];
        }

        if (request.body.sortKey == "assignedTo") {
          sortingSet = ["additives_task.assigned_to", request.body.sortOrder];
        }

        if (request.body.sortKey == "lastUpdatedBy") {
          sortingSet = ["additives_task.updated_by", request.body.sortOrder];
        }

        if (request.body.sortKey == "dueDate") {
          sortingSet = ["additives_task.due_date", request.body.sortOrder];
        }
      }

      let taskInclude: { [k: string]: any } = {
        model: this.additivesTasks,
        as: "additives_task",
        attributes: [],
        required: false,
        where: {
          ["$additives_task.id$"]: {
            [Op.in]: Sequelize.literal(
              "( SELECT max(id) AS id FROM additives_tasks AS additives_task GROUP BY additive_id)"
            ),
          },
        },
      };

      condition = {
        attributes: [
          ["id", "additiveId"],
          ["name", "additiveName"],
          ["enumber", "enumber"],
          ["status", "currentStatus"],
          ["functionality_id", "functionalityId"],
          ["is_animal_based", "isAnimalBased"],
          ["is_ultraprocessed", "isUltraprocessed"],
          ["created_by", "createdBy"],
          ["created_at", "createdAt"],
          ["updated_by", "updatedBy"],
          [Sequelize.col("functionalities.name"), "functionalityName"],
          [Sequelize.col("researchStages.name"), "statusName"],
          [Sequelize.col("additives_task.assigned_to"), "assignedTo"],
          [Sequelize.col("additives_task.comment"), "comment"],
          [Sequelize.col("additives_task.due_date"), "dueDate"],
          [Sequelize.col("additives_task.status"), "taskStatus"],
          [Sequelize.col("additives_task.created_by"), "taskCreatedBy"],
          [Sequelize.col("additives_task.assigned_at"), "taskAssignedAt"],
          [Sequelize.col("additives_task.created_at"), "taskCreatedAt"],
          [Sequelize.col("additives_task.updated_by"), "taskUpdatedBy"],
          [Sequelize.col("additives_task.updated_at"), "taskUpdatedAt"],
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
            model: this.functionalities,
            as: "functionalities",
            attributes: [],
            required: false,
          },
        ],
        offset: offset,
        limit: parseInt(limit),
        order: [sortingSet],
      };

      let additiveWhereCondition: { [k: string]: any } = {};
      let conditionCheck = false;

      if (request.body.searchColumnList && request.body.searchString) {
        let tempArSet = [];
        request.body.searchColumnList.forEach((columnName) => {

          let tempData: { [k: string]: any } = {};
          if (columnName == "additiveName") {
            tempData.name = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }
          if (columnName == "enumber") {
            tempData.enumber = {
              [Op.eq]: request.body.searchString,
            };
          }

          if (Object.keys(tempData).length) tempArSet.push(tempData);
        });

        if (tempArSet.length) {
          conditionCheck = true;
          additiveWhereCondition = { [Op.or]: tempArSet };
        }
      }

      if (request.body.currentStatus) {
        additiveWhereCondition.status = request.body.currentStatus;
      }

      if (request.body.function) {
        additiveWhereCondition.functionality_id = request.body.function;
      }

      if (request.body.assignedTo) {
        additiveWhereCondition["$additives_task.assigned_to$"] =
          request.body.assignedTo;
      }

      if (request.body.assignedFrom) {
        additiveWhereCondition["$additives_task.created_by$"] =
          request.body.assignedFrom;
      }

      if (request.body.taskStatus) {
        additiveWhereCondition["$additives_task.status$"] =
          request.body.taskStatus;
      }

      if (request.body.lastUpdatedBy) {
        additiveWhereCondition["$additives_task.updated_by$"] =
          request.body.lastUpdatedBy;
      }

      if (Number.isInteger(request.body.categoryStatus)) {
        let [additiveIds, metaData] = await db.query("select DISTINCT additive_id FROM additives_tasks_assignee where workStatus = " + request.body.categoryStatus + " and status = " + IS_ACTIVE);
        additiveIds = additiveIds.map((item: any) => item.additive_id);
        additiveWhereCondition["$additives.id$"] = additiveIds;
      }

      if (request.body.dueDate) {
        request.body.dueDate = request.body.dueDate.split("-");
        if (request.body.dueDate[0] && request.body.dueDate[1]) {
          additiveWhereCondition["$additives_task.due_date$"] = {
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
          additiveWhereCondition["$additives_task.assigned_at$"] = {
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

      if (request.body.lastUpdatedPeriod) {
        request.body.lastUpdatedPeriod =
          request.body.lastUpdatedPeriod.split("-");
        if (
          request.body.lastUpdatedPeriod[0] &&
          request.body.lastUpdatedPeriod[1]
        ) {
          additiveWhereCondition["$additives_task.updated_at$"] = {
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

      // Need to add the filter for the food category and assign To as per the food category 
      let assignmentWhereCondition: { [k: string]: any } = {};
      additiveWhereCondition.enumber = {
          [Op.ne]: ''
        };
      if (request.body.foodCategory) {
        assignmentWhereCondition.food_category_id = request.body.foodCategory;
        //console.log('food category', request.body.foodCategory)
      }
      if (request.body.foodCategoryAssignedTo) {
        assignmentWhereCondition.assigned_to = request.body.foodCategoryAssignedTo;
        //console.log('food category assign to', request.body.foodCategoryAssignedTo)
      }
  
      if (request.params && request.params.type == "ultra-processed") {
        additiveWhereCondition.is_ultraprocessed = 1;
        delete additiveWhereCondition.enumber;
      } 

      if (request.body && request.body.isUltraprocessed && request.body.isUltraprocessed === 1) {
        additiveWhereCondition.is_ultraprocessed = 1;
      } 
      if (request.body && request.body.isUltraprocessed === 0) {
        additiveWhereCondition.is_ultraprocessed = 0;
      }
      // else {
      //   let ultraProcessed = {
      //     [Op.or]: [
      //       { is_ultraprocessed: 0 },
      //       {
      //         [Op.and]: [
      //           { is_ultraprocessed: 1 },
      //           { enumber: { [Op.not]: null } }
      //         ]
      //       }
      //     ]
      //   }


      //   if (additiveWhereCondition[Op.or as any]) {
      //     additiveWhereCondition = {
      //       [Op.and]: [
      //         {
      //           [Op.or]: additiveWhereCondition[Op.or as any]
      //         },
      //         ultraProcessed
      //       ]
      //     }
      //     delete additiveWhereCondition[Op.or as any];
      //   } else {
      //     additiveWhereCondition = {
      //       ...additiveWhereCondition,
      //       ...ultraProcessed
      //     };
      //   }
      // }
      // if (request.body.isAnimalBased || request.params && request.params.type == "animal-based") {
      //   additiveWhereCondition.is_animal_based = request.body && request.body.isAnimalBased ? request.body.isAnimalBased : additiveWhereCondition.is_animal_based = 1;
      // }
      if (request.params && request.params.type == "animal-based") {
        additiveWhereCondition.is_animal_based = 1;
        delete additiveWhereCondition.enumber;
      } 

      if (request.body && request.body.isAnimalBased && request.body.isAnimalBased === 1) {
        additiveWhereCondition.is_animal_based = 1;
      } 
      if (request.body && request.body.isAnimalBased === 0) {
        additiveWhereCondition.is_animal_based = 0;
      }

      if (Object.keys(assignmentWhereCondition).length > 0) {
        assignmentWhereCondition.status = 1;
        let multipleAssignment = await this.additiveTaskAssignee.findAll({
          attributes: ["additive_id"],
          where: assignmentWhereCondition
        })
        multipleAssignment = JSON.parse(JSON.stringify(multipleAssignment));
        let assignmentAdditives: number[] = [];
        multipleAssignment && multipleAssignment.forEach((dataSet) => {
          assignmentAdditives.push(dataSet.additive_id);
        });
        //console.log('assignmentAdditives--->', assignmentAdditives)

        additiveWhereCondition["$additives_task.additive_id$"] = {
          [Op.in]: assignmentAdditives,
        };
      }

      if (Object.keys(additiveWhereCondition).length || conditionCheck) {
        condition.where = additiveWhereCondition;
      }

      let additivesData = await this.additives.findAll(condition);

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;

      let additivesCount = await this.additives.count(condition);

      additivesData = JSON.parse(JSON.stringify(additivesData));

      let replacementCountSet: { [key: string]: any } = {};
      let replacementCounts = await this.additivesReplacements.findAll({
        attributes: [
          ["additive_id", "additiveId"],
          [
            Sequelize.fn("COUNT", "additives_plant_replacements.additive_id"),
            "count",
          ],
        ],
        group: ["additives_plant_replacements.additive_id"],
      });
      replacementCounts = JSON.parse(JSON.stringify(replacementCounts));

      replacementCounts.forEach((element) => {
        replacementCountSet[element.additiveId] = element.count;
      });

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = additivesCount;
      tempData.rowList = [];
      let userIds: number[] = [];

      additivesData.forEach((dataSet) => {
        userIds.push(dataSet.taskUpdatedBy, dataSet.assignedTo);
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

      additivesData.forEach(async (dataSet) => {
        let data: { [k: string]: any } = {};

        data.additiveName = {
          label: dataSet.additiveName,
        };

        data.enumber = {
          label: dataSet.enumber,
        };

        data.function = {
          value: dataSet.functionalityId,
          label: dataSet.functionalityName,
        };

        data.currentStatus = {
          label: dataSet.statusName,
        };

        data.plantReplacement = {
          value: replacementCountSet[dataSet.additiveId]
            ? replacementCountSet[dataSet.additiveId]
            : 0,
          label:
            (replacementCountSet[dataSet.additiveId]
              ? replacementCountSet[dataSet.additiveId]
              : 0) + "",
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

        data.currentComment = {
          label: dataSet.comment,
        };

        data.isUltraprocessed = {
          value: dataSet.isUltraprocessed !== null ? dataSet.isUltraprocessed : '',
          label: dataSet.isUltraprocessed !== null ? dataSet.isUltraprocessed : '',
        };

        data.isAnimalBased = {
          value: dataSet.isAnimalBased !== null ? dataSet.isAnimalBased : '',
          label: dataSet.isAnimalBased !== null ? dataSet.isAnimalBased : '',
        };

        tempData.rowList.push({
          id: dataSet.additiveId,
          data: data,
        });
      });

      return callback(false, tempData);
    } catch (error) {
      console.log(error);
      createLog(error, "getAdditiveTaskList", request.body, "additivesModel");

      return callback(true, error);
    }
  }

  public async getAdditivesynonyms(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additiveSynonyms = await this.additivesSynonymsLanguages.findAll({
        attributes: [
          [Sequelize.col("additive_synonym_id"), "additivesSynonymsId"],
          [Sequelize.col("additivesSynonyms.name"), "additivesSynonymsName"],
          [Sequelize.col("languages.id"), "additivesSynonymsLanguageId"],
          [Sequelize.col("languages.name"), "additivesSynonymsLanguageName"],
          [
            Sequelize.col("languages.short_code"),
            "additivesSynonymsLanguageShortCode",
          ],
        ],
        include: [
          {
            model: this.additivesSynonyms,
            as: "additivesSynonyms",
            attributes: [],
            required: false,
          },
          {
            model: this.languages,
            as: "languages",
            attributes: [],
            required: false,
          },
        ],
        where: { "$additivesSynonyms.additive_id$": additiveId },
        order: [["id", "DESC"]],
      });

      additiveSynonyms = JSON.parse(JSON.stringify(additiveSynonyms));

      let additiveSynonymsUnique: { [k: string]: any } = {};

      additiveSynonyms.forEach((data) => {
        if (!additiveSynonymsUnique[data.additivesSynonymsId]) {
          additiveSynonymsUnique[data.additivesSynonymsId] = [];
        }
        if (!additiveSynonymsUnique[data.additivesSynonymsId].languageSet) {
          additiveSynonymsUnique[data.additivesSynonymsId].languageSet = [];
        }
        if (!additiveSynonymsUnique[data.additivesSynonymsId].languageString) {
          additiveSynonymsUnique[data.additivesSynonymsId].languageString = [];
        }
        additiveSynonymsUnique[data.additivesSynonymsId].id =
          data.additivesSynonymsId;
        additiveSynonymsUnique[data.additivesSynonymsId].name =
          data.additivesSynonymsName;
        additiveSynonymsUnique[data.additivesSynonymsId].languageString.push(
          data.additivesSynonymsLanguageName
        );
        additiveSynonymsUnique[data.additivesSynonymsId].languageSet.push({
          value: data.additivesSynonymsLanguageId,
          label: data.additivesSynonymsLanguageName,
          code: data.additivesSynonymsLanguageShortCode,
        });
      });

      let dataSet: { [k: string]: any } = {};
      dataSet.page = 0;
      dataSet.totalResultCount = Object.keys(additiveSynonymsUnique).length;
      dataSet.rowList = [];

      if (Object.keys(additiveSynonymsUnique).length) {
        for (var key in additiveSynonymsUnique) {
          let tempData: { [k: string]: any } = {};

          tempData.synonyms = {
            value: additiveSynonymsUnique[key].id,
            label: additiveSynonymsUnique[key].name,
          };

          tempData.language = additiveSynonymsUnique[key].languageSet;

          tempData.languageString = {
            label: additiveSynonymsUnique[key].languageString.join(","),
          };

          dataSet.rowList.push({
            id: additiveSynonymsUnique[key].id,
            data: tempData,
          });
        }
      }

      return callback(false, dataSet);
    } catch (error) {
      createLog(
        error,
        "getAdditivesynonyms",
        { additiveId: additiveId },
        "additivesModel"
      );

      console.log(error);

      return callback(true, error);
    }
  }

  private getPropertyObject(dbTableLabel: string) {
    if (dbTableLabel == PHYSICO_CHEMICAL_LABEL) {
      return this.additivesPhysico;
    }
    if (dbTableLabel == ORGANOLEPTIC_LABEL) {
      return this.additivesOrganoleptic;
    }
    if (dbTableLabel == ADDITIVE_DETAIL_LABEL) {
      return this.additives;
    }
    if (dbTableLabel == SUSTAINABILITY_LABEL) {
      return this.additiveSustainabilityProperties;
    }
    if (dbTableLabel == ANIMAL_USE_HEALTH_LABEL) {
      return this.additiveAnimalBasedHealthProperties;
    }
    if (dbTableLabel == ULTRA_PROCESSED_HEALTH_LABEL) {
      return this.additiveUltraprocessedHealthProperties;
    }
    if (dbTableLabel == ADDITIVE_DETAIL_PROPERTY) {
      return this.additiveProperties;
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
      createLog(error, "getStatusList", null, "additivesModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getLanguageList(callback: Function): Promise<any> {
    try {
      let check = false;

      let plantData = await this.languages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
          ["short_code", "code"],
        ],
      });

      plantData = JSON.parse(JSON.stringify(plantData));

      if (plantData === null) {
        check = true;
      }
      return callback(check, plantData, "ADTIVE0039");
    } catch (error) {
      console.log(error);
      createLog(error, "getLanguageList", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async getLastUpdatedBy(callback: Function): Promise<any> {
    try {
      let check = false;

      let additivesData = await this.additivesTasks.findAll({
        attributes: [
          [Sequelize.col("additives_tasks.updated_by"), "userId"],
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
        group: ["additives_tasks.updated_by"],
      });

      additivesData = JSON.parse(JSON.stringify(additivesData));

      if (additivesData === null) {
        check = true;
      }
      return callback(check, additivesData, "GEN0008");
    } catch (error) {
      console.log(error);
      createLog(error, "getLastUpdatedBy", null, "additivesModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getActivityLog(
    additiveId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let additivesActivityLog = await this.additivesActivityLog.findAll({
        attributes: [
          "id",
          "additive_id",
          "user_id",
          "activity_log",
          "ip",
          "user_agent",
          "header_request",
          "created_at",
          [Sequelize.col("additives.name"), "additive_name"],
        ],
        include: [
          {
            model: this.additives,
            as: "additives",
            attributes: [],
            required: false,
          },
        ],
        where: { additive_id: additiveId },
        offset: offset,
        limit: parseInt(limit),
        order: [["id", "DESC"]],
      });

      additivesActivityLog = JSON.parse(JSON.stringify(additivesActivityLog));
      let dataSet: { [k: string]: any } = {};
      dataSet.page = page;
      dataSet.totalResultCount = await this.additivesActivityLog.count({
        where: { additive_id: additiveId },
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

      if (Object.keys(additivesActivityLog).length) {
        additivesActivityLog.forEach((data) => {
          let tempData: { [k: string]: any } = {};

          let activityLog = data.activity_log;

          tempData.additivesActivityLog = {
            value: data.id,
            label: data.id + "",
          };

          tempData.additive = {
            value: data.additive_id,
            label: data.additive_name,
          };

          tempData.ip = {
            label: data.ip,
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
              activityLog.taskAssignedTo && activityLog.taskAssignedTo != ""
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
      createLog(
        error,
        "getLastUpdatedBy",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAssignedToList(callback: Function): Promise<any> {
    try {
      let check = false;

      let additivesData = await this.users.findAll({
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
            [Op.ne]: process.env.DEFAULT_ROLE_ID,
          },
        },
        group: [`users.id`],
      });

      additivesData = JSON.parse(JSON.stringify(additivesData));

      if (additivesData === null) {
        check = true;
      }
      return callback(check, additivesData, "GEN0008");
    } catch (error) {
      console.log(error);
      createLog(error, "getAssignedToList", null, "additivesModel");

      return callback(true, null, "PLANT0002");
    }
  }

  public async getFiltersList(userId: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let productCategory = await this.productCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      productCategory = JSON.parse(JSON.stringify(productCategory));

      if (productCategory !== null) {
        filterOptionsMap.productCategory = { options: productCategory };
      }

      let foodCategory = await this.foodCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      foodCategory = JSON.parse(JSON.stringify(foodCategory));

      if (foodCategory !== null) {
        filterOptionsMap.foodCategory = { options: foodCategory };
      }

      let functionalities = await this.functionalities.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      functionalities = JSON.parse(JSON.stringify(functionalities));

      if (functionalities !== null) {
        filterOptionsMap.function = { options: functionalities };
      }

      let status = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      status = JSON.parse(JSON.stringify(status));

      if (status !== null) {
        filterOptionsMap.currentStatus = { options: status };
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
          if (user.value == userId) {
            user.default = true;
          }
        });
        filterOptionsMap.assignedTo = { options: userData };
        filterOptionsMap.lastUpdatedBy = { options: userData };
        filterOptionsMap.foodCategoryAssignedTo = { options: userData };
      }

      filterOptionsMap.isUltraprocessed = {
        options: IS_ULTRAPROCESSED
      };

      filterOptionsMap.isAnimalBased = {
        options: IS_ANIMAL_BASED
      }

      if (status !== null) {
        filterOptionsMap.categoryStatus = { options: status };
      };

      return callback(check, { filterOptionsMap }, "ADTIVE0034");
    } catch (error) {
      console.log(error);
      createLog(error, "getFiltersList", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async additivesProperties(
    additiveId: number,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let responsedata: { [key: string]: any } = {};

      let additivesData = await this.additives.findOne({
        attributes: [
          ["id", "additiveId"],
          ["name", "additiveName"],
          ["enumber", "eNumber"],
          ["prior_research_ids", "priorResearchIds"],
          ["max_level", "maxLevel"],
          ["remarks", "remarks"],
          ["status", "status"],
          ["comments", "comments"],
          ["functionality_id", "functionalityId"],
          ["product_category_id", "productCategoryId"],
          ["food_category_id", "foodCategoryId"],
          ["is_animal_based", "isAnimalBased"],
          ["is_ultraprocessed", "isUltraprocessed"],
          ["plant_extraction_id", "plantExtractionId"],
          [Sequelize.col("functionalities.name"), "functionalityName"],
          [Sequelize.col("productCategory.name"), "productCategoryName"],
          [Sequelize.col("foodCategory.name"), "foodCategoryName"],
        ],
        include: [
          {
            model: this.functionalities,
            as: "functionalities",
            attributes: [],
            required: false,
          },
          {
            model: this.productCategory,
            as: "productCategory",
            attributes: [],
            required: false,
          },
          {
            model: this.foodCategory,
            as: "foodCategory",
            attributes: [],
            required: false,
          },
        ],
        where: { id: additiveId },
      });

      if (additivesData === null) {
        return callback(true, null, "GEN0012");
      }

      additivesData = JSON.parse(JSON.stringify(additivesData));

      additivesData && additivesData.additiveName
        ? (responsedata.additiveName = additivesData.additiveName)
        : null;
      additivesData && additivesData.functionalityId
        ? (responsedata.additiveFunctionality = additivesData.functionalityId)
        : null;
      additivesData && additivesData.functionalityName
        ? (responsedata.additiveFunctionalityName =
          additivesData.functionalityName)
        : null;
      additivesData && additivesData.status
        ? (responsedata.additiveStatus = additivesData.status)
        : null;
      additivesData && Number.isInteger(additivesData.isAnimalBased)
        ? (responsedata.isAnimalBased = additivesData.isAnimalBased)
        : '';
      additivesData && Number.isInteger(additivesData.isUltraprocessed)
        ? (responsedata.isUltraprocessed = additivesData.isUltraprocessed)
        : '';

      additivesData && Number.isInteger(additivesData.plantExtractionId)
        ? (responsedata.linkPreparationId = additivesData.plantExtractionId)
        : '';

      if (request.body && request.body.additiveDetail) {
        responsedata.additiveDetail = {
          productCategoryId:
            additivesData && additivesData.productCategoryId
              ? additivesData.productCategoryId
              : null,

          productCategoryName:
            additivesData && additivesData.productCategoryName
              ? additivesData.productCategoryName
              : null,

          foodCategoryId:
            additivesData && additivesData.foodCategoryId
              ? additivesData.foodCategoryId
              : null,

          foodCategoryName:
            additivesData && additivesData.foodCategoryName
              ? additivesData.foodCategoryName
              : null,

          functionalityId:
            additivesData && additivesData.functionalityId
              ? additivesData.functionalityId
              : null,

          functionalityName:
            additivesData && additivesData.functionalityName
              ? additivesData.functionalityName
              : null,

          additiveId:
            additivesData && additivesData.additiveId
              ? additivesData.additiveId
              : null,
          additiveName:
            additivesData && additivesData.additiveName
              ? additivesData.additiveName
              : null,

          eNumber:
            additivesData && additivesData.eNumber
              ? additivesData.eNumber
              : null,

          maxLevel:
            additivesData && additivesData.maxLevel
              ? additivesData.maxLevel
              : null,

          comments:
            additivesData && additivesData.comments
              ? additivesData.comments
              : null,

          remarks:
            additivesData && additivesData.remarks
              ? additivesData.remarks
              : null,
        };
      }

      if (request.body && request.body.physicoChemical) {
        let additivesPhysico = await this.additivesPhysico.findOne({
          attributes: [
            ["id", "id"],
            ["additive_id", "additiveId"],
            ["melting_freezing_point", "meltingFreezingPoint"],
            ["boiling_point", "boilingPoint"],
            ["pka", "pka"],
            ["ph_maximum_concentration", "phMaximumConcentration"],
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
            "emulsion_ability",
            "emulsion_stability",
            "titrable_acidity",
            "water_holding_capacity",
            "oil_holding_capacity",
            "relative_sweetness",
            ["hlb", "hlb"],
            "glycemic_index",
            "zeta_potential",
            ["tensile_strength", "tensileStrength"],
            ["shear_resistance", "shearResistance"],
            "emulsion_ability",
            "emulsion_stability",
            "water_holding_capacity",
            "oil_holding_capacity",
            "relative_sweetness",
            ["hlb", "hlb"],
            "glycemic_index",
            ["others", "others"],
          ],
          where: { additive_id: additiveId },
        });

        additivesPhysico = JSON.parse(JSON.stringify(additivesPhysico));

        responsedata.physicoChemical = additivesPhysico;
      }

      if (request.body && request.body.organoleptic) {
        let organoleptic = await this.additivesOrganoleptic.findOne({
          attributes: [
            ["id", "id"],
            ["additive_id", "additiveId"],
            ["form_shape_size", "formShapeSize"],
            ["taste_purge_trap", "tastePurgeTrap"],
            ["juiciness", "juiciness"],
            ["greasiness", "greasiness"],
            ["texture", "texture"],
            ["hardness", "hardness"],
            ["plasticity", "plasticity"],
            ["elasticity", "elasticity"],
            ["smell", "smell"],
            ["color_appearance", "colorAppearance"],
          ],
          where: { additive_id: additiveId },
        });

        organoleptic = JSON.parse(JSON.stringify(organoleptic));

        responsedata.organoleptic = organoleptic;
      };

      if (request.body && request.body.animalIngredient) {
        let data: { [k: string]: any } = {};

        let additiveIngredients = await this.additives.findOne({
          attributes: [
            ["description", "description"],
            [Sequelize.col("additiveProperties.animal_origin"), "animalOrigin"],
            [Sequelize.col("additiveProperties.animal_references"), "animalReferences"]
          ],
          include: [
            {
              model: this.additiveUploadSheets,
              as: "additiveUploadSheets",
              attributes: [
                ["id", "sampleSheetId"],
                ["additive_id", "additiveId"],
                ["animal_ultra", "sampleSheetType"],
                ["file_path", "filePath"],
                ["file_name", "fileName"],
              ],
              required: false,
              where: {
                status: IS_ACTIVE,
                animal_ultra: IS_ANIMAL_BASED_UPLOAD,
                additive_id: additiveId
              }
            },
            {
              model: this.additiveProperties,
              as: "additiveProperties",
              attributes: [],
              required: false,
            }
          ],
          where: { id: additiveId }
        });

        additiveIngredients = JSON.parse(JSON.stringify(additiveIngredients));

        additiveIngredients && additiveIngredients.additiveUploadSheets && additiveIngredients.additiveUploadSheets.length && additiveIngredients.additiveUploadSheets.forEach((file: any) => {
          file.filePath = process.env.S3_BUCKET_URL + ADDITIVE_FILE_PATH + additiveId + '/' + file.filePath
        });

        additiveIngredients && additiveIngredients.description ? (data.description = additiveIngredients.description) : data.description = '';
        additiveIngredients && additiveIngredients.animalReferences ? (data.animalReferences = additiveIngredients.animalReferences) : data.animalReferences = '';
        additiveIngredients && additiveIngredients.animalOrigin ? (data.animalOrigin = additiveIngredients.animalOrigin) : data.animalOrigin = '';
        additiveIngredients && additiveIngredients.additiveUploadSheets ? (data.additiveUploadSheets = additiveIngredients.additiveUploadSheets) : data.additiveUploadSheets = [];

        responsedata.animalIngredient = data;
      };


      if (request.body && request.body.ultraIngredient) {
        let data: { [k: string]: any } = {};

        let ultraIngredient = await this.additives.findOne({
          attributes: [
            ["description", "description"],
            [Sequelize.col("additiveProperties.ultra_references"), "ultraReferences"]
          ],
          include: [
            {
              model: this.additiveUploadSheets,
              as: "additiveUploadSheets",
              attributes: [
                ["id", "sampleSheetId"],
                ["additive_id", "additiveId"],
                ["animal_ultra", "sampleSheetType"],
                ["file_path", "filePath"],
                ["file_name", "fileName"],
              ],
              required: false,
              where: {
                status: IS_ACTIVE,
                animal_ultra: IS_ULTRA_BASED_UPLOAD,
                additive_id: additiveId
              }
            },
            {
              model: this.additiveProperties,
              as: "additiveProperties",
              attributes: [],
              required: false
            }
          ],
          where: { id: additiveId }
        });

        ultraIngredient = JSON.parse(JSON.stringify(ultraIngredient));

        ultraIngredient && ultraIngredient.additiveUploadSheets && ultraIngredient.additiveUploadSheets.length && ultraIngredient.additiveUploadSheets.forEach((file: any) => {
          file.filePath = process.env.S3_BUCKET_URL + ADDITIVE_FILE_PATH + additiveId + '/' + file.filePath
        });

        ultraIngredient && ultraIngredient.description ? (data.description = ultraIngredient.description) : data.description = '';
        ultraIngredient && ultraIngredient.ultraReferences ? (data.ultraReferences = ultraIngredient.ultraReferences) : data.ultraReferences = '';
        ultraIngredient && ultraIngredient.additiveUploadSheets ? (data.additiveUploadSheets = ultraIngredient.additiveUploadSheets) : data.additiveUploadSheets = [];

        responsedata.ultraIngredient = data;
      };

      if (request.body && request.body.sustainability) {
        let data: { [k: string]: any } = {};

        let sustainability = await this.additiveSustainabilityProperties.findOne({
          attributes: [
            ["carbon_foot_print", "carbonFootPrint"],
            ["energy_consumptions", "energyConsumptions"],
            ["land_consumptions", "landConsumptions"],
            ["water_consumptions", "waterConsumptions"],
            ["additional_comments", "additionalComments"],
            ["references", "references"]
          ],
          where: {
            additive_id: additiveId
          }
        }).catch(error => console.log(error));

        sustainability = JSON.parse(JSON.stringify(sustainability));

        sustainability && sustainability.carbonFootPrint ? (data.carbonFootPrint = sustainability.carbonFootPrint) : data.carbonFootPrint = '';
        sustainability && sustainability.energyConsumptions ? (data.energyConsumptions = sustainability.energyConsumptions) : data.energyConsumptions = '';
        sustainability && sustainability.landConsumptions ? (data.landConsumptions = sustainability.landConsumptions) : data.landConsumptions = '';
        sustainability && sustainability.waterConsumptions ? (data.waterConsumptions = sustainability.waterConsumptions) : data.waterConsumptions = '';
        sustainability && sustainability.additionalComments ? (data.additionalComments = sustainability.additionalComments) : data.additionalComments = '';
        sustainability && sustainability.references ? (data.references = sustainability.references) : data.references = '';

        responsedata.sustainability = data;
      };

      if (request.body && request.body.animalUseHealth) {
        let data: { [k: string]: any } = {};

        let animalUseHealth = await this.additiveAnimalBasedHealthProperties.findOne({
          attributes: [
            ["food_uses", "foodUses"],
            ["other_uses", "otherUses"],
            ["health_impact", "healthImpact"],
            //[Sequelize.col("additiveAnimalBasedHealthProperties.references"), "references"]
          ],
          include: [
            {
              model: this.additives,
              as: "additiveAnimalBasedHealthProperties",
              attributes: [],
              required: false,
            }
          ],
          where: {
            additive_id: additiveId
          }
        });

        animalUseHealth = JSON.parse(JSON.stringify(animalUseHealth));

        animalUseHealth && animalUseHealth.foodUses ? (data.foodUses = animalUseHealth.foodUses) : data.foodUses = '';
        animalUseHealth && animalUseHealth.otherUses ? (data.otherUses = animalUseHealth.otherUses) : data.otherUses = '';
        animalUseHealth && animalUseHealth.healthImpact ? (data.healthImpact = animalUseHealth.healthImpact) : data.healthImpact = '';
        //animalUseHealth && animalUseHealth.references ? (data.references = animalUseHealth.references) : data.references = '';

        responsedata.animalUseHealth = data;
      };

      if (request.body && request.body.ultraProcessedHealth) {
        let data: { [k: string]: any } = {};

        let ultraProcessedHealth = await this.additiveUltraprocessedHealthProperties.findOne({
          attributes: [
            ["no_of_prosess_steps", "noOfProsessSteps"],
            ["temperature", "temperature"],
            ["pressure", "pressure"],
            ["nutrition_before_processing", "nutritionBeforeProcessing"],
            ["nutrition_after_processing", "nutritionAfterProcessing"],
            ["food_uses", "foodUses"],
            ["other_uses", "otherUses"],
            ["health_impact", "healthImpact"],
            ["chemical_residues_name", "chemicalResiduesName"],
            ["chemical_residues_amount", "chemicalResiduesAmount"]
          ],
          where: {
            additive_id: additiveId
          }
        }).catch(error => console.log(error));

        ultraProcessedHealth = JSON.parse(JSON.stringify(ultraProcessedHealth));

        ultraProcessedHealth && ultraProcessedHealth.noOfProsessSteps ? (data.noOfProsessSteps = ultraProcessedHealth.noOfProsessSteps) : data.noOfProsessSteps = '';
        ultraProcessedHealth && ultraProcessedHealth.temperature ? (data.temperature = ultraProcessedHealth.temperature) : data.temperature = '';
        ultraProcessedHealth && ultraProcessedHealth.pressure ? (data.pressure = ultraProcessedHealth.pressure) : data.pressure = '';
        ultraProcessedHealth && ultraProcessedHealth.nutritionBeforeProcessing ? (data.nutritionBeforeProcessing = ultraProcessedHealth.nutritionBeforeProcessing) : data.nutritionBeforeProcessing = '';
        ultraProcessedHealth && ultraProcessedHealth.nutritionAfterProcessing ? (data.nutritionAfterProcessing = ultraProcessedHealth.nutritionAfterProcessing) : data.nutritionAfterProcessing = '';
        ultraProcessedHealth && ultraProcessedHealth.foodUses ? (data.foodUses = ultraProcessedHealth.foodUses) : data.foodUses = '';
        ultraProcessedHealth && ultraProcessedHealth.otherUses ? (data.otherUses = ultraProcessedHealth.otherUses) : data.otherUses = '';
        ultraProcessedHealth && ultraProcessedHealth.healthImpact ? (data.healthImpact = ultraProcessedHealth.healthImpact) : data.healthImpact = '';
        ultraProcessedHealth && ultraProcessedHealth.chemicalResiduesName ? (data.chemicalResiduesName = ultraProcessedHealth.chemicalResiduesName) : data.chemicalResiduesName = '';
        ultraProcessedHealth && ultraProcessedHealth.chemicalResiduesAmount ? (data.chemicalResiduesAmount = ultraProcessedHealth.chemicalResiduesAmount) : data.chemicalResiduesAmount = '';

        responsedata.ultraProcessedHealth = data;
      };

      return callback(check, responsedata, "ADTIVE0003");
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "additivesProperties",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, null, "GEN0004");
    }
  }

  public async updateAdditiveTask(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let insertData = [];
      let count = 1;
      request.body.forEach(async (element) => {
        let additiveData = await this.additivesTasks.findOne({
          where: { additive_id: element.additiveId },
        });

        let oldData: { [key: string]: any } = {};

        let createCheck = false;

        if (element.stage) {
          oldData = await this.additives.findOne({
            attributes: ["status"],
            where: {
              id: element.additiveId,
            },
          });
          oldData = JSON.parse(JSON.stringify(oldData));

          if (oldData.status == 9) {
            createCheck = true;
            let tempDataSet: { [k: string]: any } = {
              // status: 2,
              updated_by: request.headers.userId ? request.headers.userId : 0,
            };

            await this.additivesTasks.update(tempDataSet, {
              where: {
                additive_id: element.additiveId,
              },
            });
          }
        }

        if (additiveData == null || createCheck) {
          insertData.push({
            additive_id: element.additiveId ? element.additiveId : null,
            assigned_to: element.assignedTo ? element.assignedTo : null,
            assigned_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            research_stage_id: element.researchStageId
              ? element.researchStageId
              : null,
            comment: element.comment ? element.comment : null,
            due_date: element.dueDate
              ? moment(element.dueDate).format("YYYY-MM-DD HH:mm:ss")
              : null,
            status: element.status ? element.status : 1,
            created_by: request.headers.userId ? request.headers.userId : 0,
            updated_by: request.headers.userId ? request.headers.userId : 0,
          });
        } else {
          let tempDataSet: { [k: string]: any } = {
            additive_id: element.additiveId ? element.additiveId : null,
            updated_by: request.headers.userId ? request.headers.userId : 0,
          };
          if (element.assignedTo) {
            tempDataSet.assigned_to = element.assignedTo;
            tempDataSet.assigned_at = moment(new Date()).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
          if (element.researchStageId) {
            tempDataSet.research_stage_id = element.researchStageId;
          }
          if (element.comment) {
            tempDataSet.comment = element.comment;
          }
          if (element.dueDate) {
            tempDataSet.due_date = element.dueDate
              ? moment(new Date(+element.dueDate)).format("YYYY-MM-DD HH:mm:ss")
              : null;
          }

          await this.additivesTasks.update(tempDataSet, {
            where: {
              additive_id: element.additiveId,
            },
          });
        }

        if (element.researchStageId) {
          await this.additives.update(
            { status: element.researchStageId },
            {
              where: {
                id: element.additiveId,
              },
            }
          );
        }

        let updateSet: { [key: string]: any } = {};

        element.stage ? (updateSet.status = element.stage) : null;

        element.comment ? (updateSet.comments = element.comment) : null;

        if (Object.keys(updateSet).length) {
          await this.additives.update(updateSet, {
            where: {
              id: element.additiveId,
            },
          });
        }

        let activityLog: { [key: string]: any } = {
          apiCall: "Additive List Page",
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
          additive_id: element.additiveId,
          user_id: request.headers.userId || 0,
          activity_log: activityLog,
          ip:
            request.headers["x-forwarded-for"] ||
            request.connection.remoteAddress,
          user_agent: request.headers["user-agent"].replace(/\//g, " "),
          header_request: request.headers,
        };
        console.log("logSet ==> ", logSet);

        await this.additivesActivityLog.create(logSet);

        if (count == request.body.length) {
          if (insertData.length > 0) {
            await this.additivesTasks.bulkCreate(insertData);
          }

          return callback(false);
        }
        count++;
      });
    } catch (error) {
      createLog(error, "updateAdditiveTask", request.body, "additivesModel");

      return callback(true, error);
    }
  }

  public async additiveIdIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id };

      let categoryData = await this.additives.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "additiveIdIsExist",
        { additiveId: id },
        "additivesModel"
      );
      return callback(true, error);
    }
  }

  public async languageIdIsExist(id: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let queryObject = { id: id };

      let categoryData = await this.languages.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "languageIdIsExist",
        { additiveId: id },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async combinationIdIsExist(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let queryObject = { combination_group_id: id };

      let categoryData = await this.additivesReplacements.findOne({
        where: queryObject,
      });

      if (categoryData !== null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "combinationIdIsExist",
        { additiveIds: id },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async uniqueReplacementIsExist(
    additiveId: number,
    plantFunctionalityId: number,
    plantExtractionId: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let queryObject = {
        plant_extraction_id: plantExtractionId,
        additive_id: additiveId,
        plant_functionality_id: plantFunctionalityId,
      };

      let categoryData = await this.additivesReplacements.findOne({
        where: queryObject,
      });

      if (categoryData === null) {
        check = true;
      }
      return callback(check, null);
    } catch (error) {
      createLog(
        error,
        "uniqueReplacementIsExist",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveCount(callback: Function): Promise<any> {
    try {
      let additivesCount = await this.additives.findAll({
        attributes: [
          ["status", "statusId"],
          [Sequelize.col("researchStages.name"), "statusName"],
          [Sequelize.fn("COUNT", "additives.id"), "count"],
        ],
        include: [
          {
            model: this.researchStages,
            as: "researchStages",
            attributes: [],
            required: true,
          },
        ],
        group: ["additives.status"],
      });
      const totalCount = await this.additives.count();

      additivesCount = JSON.parse(JSON.stringify(additivesCount));

      additivesCount.forEach((data) => {
        data.percentage = ((data.count / totalCount) * 100).toFixed(2);
      });

      return callback(false, additivesCount, "ADTIVE0026");
    } catch (error) {
      console.log(error);
      createLog(error, "getAdditiveCount", null, "additivesModel");

      return callback(true, null, "GEN0004");
    }
  }

  public async addAdditivesRegions(
    regionsData: addAdditiveRegions,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        additive_id: regionsData.additiveId,
        region_id: regionsData.regionId,
        created_by: regionsData.createdBy,
      };

      let additivesRegionsData = await this.additivesRegions.create(dbSet);

      if (additivesRegionsData) {
        error = false;
      }

      return callback(error, additivesRegionsData.id);
    } catch (error) {
      createLog(error, "addAdditivesRegions", regionsData, "additivesModel");

      console.log(error);

      return callback(true);
    }
  }

  public async getAdditivesRegionsList(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesRegionsData = await this.additivesRegions.findAll({
        where: { additive_id: additiveId },
      });

      additivesRegionsData = JSON.parse(JSON.stringify(additivesRegionsData));
      return callback(false, additivesRegionsData);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditivesRegionsList",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveRegionsDetail(
    additiveRegionId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesRegionsData = await this.additivesRegions.findOne({
        where: { id: additiveRegionId },
      });

      additivesRegionsData = JSON.parse(JSON.stringify(additivesRegionsData));
      return callback(false, additivesRegionsData);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditiveRegionsDetail",
        { additiveRegionId: additiveRegionId },
        "additivesModel"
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
        additive_id: functionalitiesData.additiveId,
        functionality_id: functionalitiesData.functionalityId,
        additive_sub_part: functionalitiesData.additiveSubPart,
        created_by: functionalitiesData.createdBy,
        created_at: functionalitiesData.createdAt,
      };

      let additivesFunctionalities = await this.additivesFunctionalities.create(
        dbSet
      );

      if (additivesFunctionalities.id) {
        error = false;
      }
      console.log(additivesFunctionalities.id);

      return callback(error, additivesFunctionalities.id);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "addFunctionalities",
        { functionalitiesData: functionalitiesData },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async updateAdditiveFunctionalities(
    functionalitiesData: UpdateFunctionalities,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      let dbSet: { [k: string]: any } = {
        updated_at: functionalitiesData.updatedAt,
        updated_by: functionalitiesData.updatedBy,
      };

      if (functionalitiesData.additiveId) {
        dbSet.additive_id = functionalitiesData.additiveId;
      }

      if (functionalitiesData.functionalityId) {
        dbSet.functionality_id = functionalitiesData.functionalityId;
      }

      if (functionalitiesData.additiveSubPart) {
        dbSet.additive_sub_part = functionalitiesData.additiveSubPart;
      }

      await this.additivesFunctionalities.update(dbSet, {
        where: {
          id: functionalitiesData.additiveFunctionalitiesId,
        },
      });

      return callback(error, functionalitiesData.additiveFunctionalitiesId);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateAdditiveFunctionalities",
        { functionalitiesData: functionalitiesData },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveFunctionalities(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesFunctionalities =
        await this.additivesFunctionalities.findAll({
          where: { additive_id: additiveId },
        });

      additivesFunctionalities = JSON.parse(
        JSON.stringify(additivesFunctionalities)
      );
      return callback(false, additivesFunctionalities);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditiveFunctionalities",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveFunctionalitiesDetail(
    additiveFunctionalitiesId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesFunctionalities =
        await this.additivesFunctionalities.findOne({
          where: { id: additiveFunctionalitiesId },
        });

      additivesFunctionalities = JSON.parse(
        JSON.stringify(additivesFunctionalities)
      );
      return callback(false, additivesFunctionalities);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditiveFunctionalitiesDetail",
        { additiveFunctionalitiesId: additiveFunctionalitiesId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async deleteFunctionalitiesByid(
    additiveFunctionalitiesId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesFunctionalities.destroy({
        where: { id: additiveFunctionalitiesId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFunctionalitiesByid",
        { additiveFunctionalitiesId: additiveFunctionalitiesId },
        "additivesModel"
      );
      return callback(true);
    }
  }

  public async deleteFunctionalities(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesFunctionalities.destroy({
        where: { additive_id: additiveId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFunctionalities",
        { additiveId: additiveId },
        "additivesModel"
      );
      return callback(true);
    }
  }

  public async seachTasks(searchObject, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      condition = {
        attributes: [
          ["id", "additiveId"],
          ["name", "additiveName"],
        ],
        include: [
          {
            model: this.status,
            as: "statusTable",
            attributes: [],
            required: true,
          },
        ],
        order: [[Sequelize.literal("additives.id"), "DESC"]],
      };

      let additivesWhereCondition: { [k: string]: any } = {};

      if (searchObject.name) {
        additivesWhereCondition.name = {
          [Op.like]: "%" + searchObject.name + "%",
        };
      }

      if (!_.isEmpty(additivesWhereCondition)) {
        condition.where = additivesWhereCondition;
      }

      let additivesData = await this.additives.findAll(condition);

      additivesData = JSON.parse(JSON.stringify(additivesData));

      return callback(false, additivesData);
    } catch (error) {
      console.log(error);
      createLog(error, "seachTasks", searchObject, "additivesModel");

      return callback(true, error);
    }
  }

  public async updatePhysicoChemicalAdditives(
    additiveData,
    callback: Function
  ): Promise<any> {
    try {
      let additivesSet = await this.additivesPhysico.findOne({
        where: { additive_id: additiveData.additive_id },
      });

      if (additivesSet !== null) {
        delete additiveData.created_at;
        delete additiveData.created_by;
        await this.additivesPhysico.update(additiveData, {
          where: { additive_id: additiveData.additive_id },
        });
      } else {
        delete additiveData.updated_at;
        delete additiveData.updated_by;
        await this.additivesPhysico.create(additiveData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updatePhysicoChemicalAdditives",
        additiveData,
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async getPhysicoChemicalDetail(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesPhysico = await this.additivesPhysico.findOne({
        where: { additive_id: additiveId },
      });

      additivesPhysico = JSON.parse(JSON.stringify(additivesPhysico));
      return callback(false, additivesPhysico);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPhysicoChemicalDetail",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async updateOrganolepticAdditives(
    additiveData,
    callback: Function
  ): Promise<any> {
    try {
      let additiveSet = await this.additivesOrganoleptic.findOne({
        where: { additive_id: additiveData.additive_id },
      });

      if (additiveSet !== null) {
        delete additiveData.created_at;
        delete additiveData.created_by;
        await this.additivesOrganoleptic.update(additiveData, {
          where: { additive_id: additiveData.additive_id },
        });
      } else {
        delete additiveData.updated_at;
        delete additiveData.updated_by;
        await this.additivesOrganoleptic.create(additiveData);
      }

      return callback(false);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateOrganolepticAdditives",
        { additiveData: additiveData },
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async getOrganolepticDetail(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivePhysico = await this.additivesOrganoleptic.findOne({
        where: { additive_id: additiveId },
      });

      additivePhysico = JSON.parse(JSON.stringify(additivePhysico));
      return callback(false, additivePhysico);
    } catch (error) {
      createLog(
        error,
        "getOrganolepticDetail",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async addAdditiveProductCat(
    additiveSet: AdditiveProductCat,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        additive_id: additiveSet.additiveId,
        product_category_id: additiveSet.productCategoryId,
        status: additiveSet.status,
        created_by: additiveSet.createdBy,
        created_at: additiveSet.createdAt,
      };

      let additiveData = await this.additivesCat.create(dbSet);

      if (additiveData.id) {
        error = false;
      }

      return callback(error, additiveData.id);
    } catch (error) {
      createLog(
        error,
        "addAdditiveProductCat",
        { additiveSet: additiveSet },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveProductCatList(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesCat = await this.additivesCat.findAll({
        where: { additive_id: additiveId },
      });

      additivesCat = JSON.parse(JSON.stringify(additivesCat));
      return callback(false, additivesCat);
    } catch (error) {
      createLog(
        error,
        "getAdditiveProductCatList",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getProductCatDetail(
    additiveProductCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesCat = await this.additivesCat.findOne({
        where: { id: additiveProductCatId },
      });

      additivesCat = JSON.parse(JSON.stringify(additivesCat));
      return callback(false, additivesCat);
    } catch (error) {
      createLog(
        error,
        "getProductCatDetail",
        { additiveProductCatId: additiveProductCatId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async deleteProductCatByid(
    additiveProductCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesCat.destroy({
        where: { id: additiveProductCatId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteProductCatByid",
        { additiveProductCatId: additiveProductCatId },
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async deleteProductCat(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesCat.destroy({
        where: { additive_id: additiveId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteProductCat",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async addAdditiveFoodCat(
    additiveSet: AdditiveFoodCat,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        additive_id: additiveSet.additiveId,
        food_category_id: additiveSet.foodCategoryId,
        status: additiveSet.status,
        created_by: additiveSet.createdBy,
        created_at: additiveSet.createdAt,
      };

      let additiveData = await this.additivesFoodCategories.create(dbSet);

      if (additiveData.id) {
        error = false;
      }

      return callback(error, additiveData.id);
    } catch (error) {
      createLog(
        error,
        "addAdditiveFoodCat",
        { additiveSet: additiveSet },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveFoodCatList(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additiveCat = await this.additivesFoodCategories.findAll({
        where: { additive_id: additiveId },
      });

      additiveCat = JSON.parse(JSON.stringify(additiveCat));
      return callback(false, additiveCat);
    } catch (error) {
      createLog(
        error,
        "getAdditiveFoodCatList",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getFoodCatDetail(
    additiveFoodCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      let additivesCat = await this.additivesFoodCategories.findOne({
        where: { id: additiveFoodCatId },
      });

      additivesCat = JSON.parse(JSON.stringify(additivesCat));
      return callback(false, additivesCat);
    } catch (error) {
      createLog(
        error,
        "getFoodCatDetail",
        { additiveFoodCatId: additiveFoodCatId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async deleteFoodCatByid(
    additiveFoodCatId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesFoodCategories.destroy({
        where: { id: additiveFoodCatId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFoodCatByid",
        { additiveFoodCatId: additiveFoodCatId },
        "additivesModel"
      );

      return callback(true);
    }
  }

  public async deleteFoodCat(
    additiveId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesFoodCategories.destroy({
        where: { additive_id: additiveId },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteFoodCat",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true);
    }
  }
  public async addBulkReplacement(
    additiveSet: AdditiveReplacement,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;
      let functionalityData = await this.additives.findOne({
        attributes: [["functionality_id", "functionalityId"]],
        where: {
          id: additiveSet.additiveId,
        },
        raw: true
      }).catch(err => console.log(err));
      if (additiveSet.additiveId) {
        let nonTagadditiveId = await db.query("Select id from additives where id !=" + additiveSet.additiveId + " and functionality_id=" + functionalityData.functionalityId + "  and id not in (Select additive_id from additives_plant_replacements where plant_extraction_id=" + additiveSet.plantExtractionId + ") ");
        let additiveIdFoundInReplacemetns = await db.query("Select  additives.id as additive_id,additives_plant_replacements.id as replacement_id"+
        " from additives"+
        " left outer join additives_plant_replacements on additives_plant_replacements.additive_id=additives.id"+
        " left outer join additives_replacements_tag on additives_replacements_tag.additive_id=additives.id"+
                " and additives_replacements_tag.additives_plant_replacement_id != additives_plant_replacements.id"+      
        " where  additives.id !=" + additiveSet.additiveId + " and functionality_id=" + functionalityData.functionalityId + 
         " and additives_plant_replacements.plant_extraction_id = "+ additiveSet.plantExtractionId + " group by additives.id,replacement_id ");
        let nonTagadditiveIds = JSON.parse(JSON.stringify(nonTagadditiveId));
        let additiveIdFoundInReplacemetnsIds = JSON.parse(JSON.stringify(additiveIdFoundInReplacemetns));
        console.log(nonTagadditiveIds);
        console.log(additiveIdFoundInReplacemetnsIds);
        // additiveSet.foodCategory.length > 0 &&       
        for (const key of additiveSet.foodCategory) {

          if (key.value !== undefined && key.value == process.env.FOOD_CATEGORY_REPLACE_ID) {
            let tagOutput = [];

            for (const additiveId of nonTagadditiveIds[0]) {
              let obj: { [key: string]: any } = {};
              let dbSet: { [key: string]: any } = {};
              //console.log(additiveId["id"]); 
              //console.log(additiveId);
              dbSet = {
                additive_id: additiveId["id"],
                plant_functionality_id: additiveSet.plantFunctionalityId,
                plant_extraction_id: additiveSet.plantExtractionId,
                replacement_type: additiveSet.replacementType,
                replacement_status: additiveSet.replacementStatus,
                created_by: process.env.SYSTEM_ADMIN,
              };
              let additiveData = await this.additivesReplacements.create(dbSet);

              obj = {
                additive_id: additiveId["id"],
                additives_plant_replacement_id: additiveData.id,
                food_category: key.value,
                product_category: process.env.PRODUCT_CATEGORY_REPLACE_ID,
                comment: key.comment ? key.comment : '',
                replacement_status: key.status ? key.status : null,
                created_by: process.env.SYSTEM_ADMIN,
                updated_by: process.env.SYSTEM_ADMIN,

              };
              tagOutput.push(obj);
            }
            if(additiveIdFoundInReplacemetnsIds.length && additiveIdFoundInReplacemetnsIds.length>1){
                for (const nonReplaceAdditiveId of additiveIdFoundInReplacemetnsIds[0]) {
                  let obj: { [key: string]: any } = {};
                  obj = {
                    additive_id: nonReplaceAdditiveId["additive_id"],
                    additives_plant_replacement_id: nonReplaceAdditiveId["replacement_id"],
                    food_category: key.value,
                    product_category: process.env.PRODUCT_CATEGORY_REPLACE_ID,
                    comment: key.comment ? key.comment : '',
                    replacement_status: key.status ? key.status : null,
                    created_by: process.env.SYSTEM_ADMIN,
                    updated_by: process.env.SYSTEM_ADMIN,
    
                  };
                  tagOutput.push(obj);
    
                }
            }
           
            let additiveData = this.additiveReplacementTags.bulkCreate(tagOutput);
          }

        }

        error = false;
      }
      console.log(error);
      return callback(error, additiveSet.additiveId);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "addBulkReplacement",
        { additiveSet: additiveSet },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async addReplacement(
    additiveSet: AdditiveReplacement
  ): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        let error = true;
        let functionalityData = await this.additives.findOne({
          attributes: [["functionality_id", "functionalityId"]],
          where: {
            id: additiveSet.additiveId,
          },
          raw: true
        }).catch(error => console.log(error));


        let plantExtractionValidate = await db.query(
          `SELECT id, preparation FROM plants_extractions WHERE id = ? LIMIT 1`,
          {
            replacements: [additiveSet?.plantExtractionId],
            type: QueryTypes.SELECT,
            plain: true
          }
        ) as PlantExtractionValidate;

        if (!plantExtractionValidate || (plantExtractionValidate.preparation?.length || 0) <= 20) {
          return reject({ code: 'ADTIVE0109' });
        }

        let dbSet = {
          additive_id: additiveSet.additiveId,
          plant_functionality_id: additiveSet.plantFunctionalityId,
          plant_extraction_id: additiveSet.plantExtractionId,
          replacement_type: additiveSet.replacementType,
          replacement_status: additiveSet.replacementStatus,
          created_by: additiveSet.createdBy,
        };

        let additiveData = await this.additivesReplacements.create(dbSet);


        let extractionId: number;

        if (additiveData.id) {
          if (
            additiveSet.productCategory.length ||
            additiveSet.foodCategory.length
          ) {
            extractionId = additiveData.plant_extraction_id;

            let output = [];
            let foodCategoryIds = [];
            let productCategoryIds = [];
            let productCheck = false;
            let foodCheck = false;
            additiveSet.productCategory.length > 0 &&
              additiveSet.productCategory.forEach((key) => {
                let obj: { [key: string]: any } = {};
                if (key.status == COMPLETED_STATUS && key.value !== undefined) {
                  productCategoryIds.push(key.value);
                  productCheck = true;
                };
                if (key.value !== undefined && key.value !== "") {
                  obj = {
                    additive_id: additiveSet.additiveId,
                    additives_plant_replacement_id: additiveData.id,
                    product_category: key.value !== undefined ? key.value : null,
                    comment: key.comment ? key.comment : '',
                    replacement_status: key.status ? key.status : null,
                    created_by: additiveSet.createdBy,
                    updated_by: additiveSet.createdBy,
                  };
                  output.push(obj);
                }

              });
            additiveSet.foodCategory.length > 0 &&
              additiveSet.foodCategory.forEach((key) => {
                let obj: { [key: string]: any } = {};
                if (key.status == COMPLETED_STATUS && key.value !== undefined) {
                  foodCategoryIds.push(key.value);
                  foodCheck = true;
                };
                if (key.value !== undefined && key.value !== "") {
                  obj = {
                    additive_id: additiveSet.additiveId,
                    additives_plant_replacement_id: additiveData.id,
                    food_category: key.value !== undefined ? key.value : null,
                    comment: key.comment ? key.comment : '',
                    replacement_status: key.status ? key.status : null,
                    created_by: additiveSet.createdBy,
                    updated_by: additiveSet.createdBy,
                  };
                  output.push(obj);
                }
              });

            if (additiveSet.comment) {
              await this.additivesReplacements.update({ comment: additiveSet.comment }, {
                where: {
                  additive_id: additiveSet.additiveId,
                  id: additiveData.id,
                }
              }).catch((err) => console.log(err));

             await this.additivesReplacementsComments.create({
              additives_plant_replacement_id: +additiveData?.id,
              comment: additiveSet?.comment,
              status: IS_ACTIVE,
              created_by: additiveSet.createdBy,
              updated_by: additiveSet.createdBy
             }).catch((err) => console.log(err));
            }

            await this.additiveReplacementTags
              .bulkCreate(output).then(async () => {

                if (foodCheck || productCheck && foodCategoryIds.length || productCategoryIds.length) {
                  let repacementIds = await this.additivesReplacements.findAll({
                    attributes: ["id"],
                    raw: true,
                    include: [
                      {
                        model: this.additiveReplacementTags,
                        as: "additiveReplacementTags1",
                        required: false,
                        attributes: [],
                      },
                      {
                        model: this.additives,
                        as: "additiveTaskAssigneAdditives",
                        required: false,
                        attributes: [],
                      },
                    ],
                    where: {
                      plant_extraction_id: extractionId,
                      id: { [Op.ne]: additiveData.id },
                      "$additiveTaskAssigneAdditives.functionality_id$": functionalityData.functionalityId,
                      "$additiveReplacementTags1.replacement_status$": {
                        [Op.or]: [
                          { [Op.ne]: COMPLETED_STATUS },
                          null
                        ]
                      },
                      [Op.or]: {
                        '$additiveReplacementTags1.product_category$': productCategoryIds,
                        '$additiveReplacementTags1.food_category$': foodCategoryIds
                      }
                    },
                  }).then((replacementData: any) => replacementData.map((data: any) => data.id)).catch(error => console.log(error));

                  await this.additiveReplacementTags.update({
                    replacement_status: COMPLETED_STATUS,
                    updated_by: process.env.SYSTEM_ADMIN
                  }, {
                    where: {
                      additives_plant_replacement_id: repacementIds,
                      [Op.or]: {
                        product_category: productCheck ? productCategoryIds : [],
                        food_category: foodCheck ? foodCategoryIds : [],
                      }
                    }
                  }).catch(error => console.log(error));
                }
              })
              .catch((err) => console.log(err));
          }

          error = false;
        }

        //return callback(error, additiveData.id);
        resolve(additiveData.id);
      } catch (error) {
        createLog(
          error,
          "addReplacement",
          { additiveSet: additiveSet },
          "additivesModel"
        );

        //return callback(true, error);
        reject(error);
      }
    });
  }

  public async updateReplacement(
    additiveSet: AdditiveUpdateReplacement,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet: { [key: string]: any } = {
        updated_by: additiveSet.updatedBy,
      };

      if (additiveSet.plantFunctionalityId) {
        dbSet.plant_functionality_id = additiveSet.plantFunctionalityId;
      }

      if (additiveSet.plantExtractionId) {
        dbSet.plant_extraction_id = additiveSet.plantExtractionId;
      }

      if (additiveSet.replacementType) {
        dbSet.replacement_type = additiveSet.replacementType;
      }

      if (additiveSet.replacementStatus) {
        dbSet.replacement_status = additiveSet.replacementStatus;
      }

      let additiveData = await this.additivesReplacements.updated(dbSet, {
        where: {
          id: additiveSet.additiveReplacementId,
        },
      });

      if (additiveData.id) {
        error = false;
      }

      return callback(error, additiveData.id);
    } catch (error) {
      createLog(
        error,
        "updateReplacement",
        { additiveSet: additiveSet },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveReplacement(additiveId: number, request: Request, callback: Function
  ): Promise<any> {
    console.log("getAdditiveReplacement Start --- ");
    try {
      let limit = request && request.body.limit ? request.body.limit : 0;
      let page = request && request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let responseData: { [key: string]: any } = {};
      let additiveReplacement;
      let condition: { [key: string]: any } = {};
      let additiveWhereCondition: { [key: string]: any } = {};
      let replacementIds = [];
      let check = false;
      console.log("getAdditiveReplacement try --- ");
      if (request && request.body.replacementType !== undefined && request.body.replacementType !== null) {
        additiveWhereCondition.replacement_type = request.body.replacementType;
      };
      console.log("getAdditiveReplacement foodCategoryIds --- ");
      createLog("error", "getAdditiveReplacement", { additiveId: additiveId }, "additivesModel" );
      const { productCategoryIds, foodCategoryIds } = await this.getProductAndFoodCategoryIds(additiveId, request);
      console.log("getAdditiveReplacement foodCategoryIds ++ ");
      createLog("error", "getAdditiveReplacement foodCategoryIds", { additiveId: additiveId }, "additivesModel" );
      if (request?.body?.productCategory !== undefined && request?.body?.foodCategory !== undefined) {
        const commonIds = foodCategoryIds.filter((foodId) => productCategoryIds.includes(foodId));
        check = true
        replacementIds = [...commonIds];
      } else {
        if (request?.body?.productCategory !== undefined || request?.body?.foodCategory !== undefined) {
          check = true
          replacementIds = productCategoryIds.length ? [...productCategoryIds] : [...foodCategoryIds];
        }
      }

      if (request && request.body.status !== undefined && request.body.status !== null) {
        additiveWhereCondition.replacement_status = request.body.status;
      };

      if (replacementIds.length || check) {
        additiveWhereCondition.id = replacementIds.length ? replacementIds : null;
      }

      condition.order = [["id", "DESC"]];
      condition.group = ['id'];
      limit ? condition.limit = parseInt(limit) : '';
      offset ? condition.offset = offset : '';
      console.log("getAdditiveReplacement additiveReplacement ++ ");
      createLog("error", "getAdditiveReplacement additiveReplacement", { additiveId: additiveId }, "additivesModel" );
      additiveReplacement = await this.additivesReplacements.findAll({
        attributes: [
          ["id", "id"],
          ["plant_extraction_id", "plant_extraction_id"],
          ["additive_id", "additive_id"],
          ["plant_functionality_id", "plant_functionality_id"],
          ["comment", "comment"],
          ["replacement_type", "replacement_type"],
          ["replacement_status", "status"],
          [Sequelize.col("additiveReplacementStatus.name"), "replacement_status"],
          [Sequelize.fn(
            "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("additiveReplacementCreatedByUsers.first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("additiveReplacementCreatedByUsers.last_name"), "")
            ),
            "userName",
          ],
          ["updated_at", "updated_at"],
          ["created_by", "created_by"],
          ["updated_by", "updated_by"],
          ["created_at", "created_at"]
        ],
        include: [
          {
            model: this.status,
            as: "additiveReplacementStatus",
            attributes: [],
            required: false,
          },
          {
            model: this.additiveReplacementTags,
            as: "additiveReplacementTags1",
            attributes: [],
            required: false
          },
          {
            model: this.users,
            as: "additiveReplacementCreatedByUsers",
            attributes: [],
            required: false,
          },
        ],
        where: {
          additive_id: additiveId,
          ...additiveWhereCondition
        },
        order: [["id", "DESC"]],
        group: ["id"],
        ...condition
      });
      console.log("getAdditiveReplacement additiveReplacement done ");
      createLog("error", "getAdditiveReplacement additiveReplacement done", { additiveId: additiveId }, "additivesModel" );
      additiveReplacement = JSON.parse(JSON.stringify(additiveReplacement));

      condition.offset ? delete condition.offset : '';
      condition.limit ? delete condition.limit : '';
      condition.order;

      responseData.page = page;
      responseData.totalResultCount = await this.additivesReplacements.count({
        where: { additive_id: additiveId, ...additiveWhereCondition },
      });
      responseData.rowList = [];

      if (additiveReplacement !== null) {
        for (const key in additiveReplacement) {
          console.log("getAdditiveReplacement  "+ additiveReplacement[key].plant_extraction_id);
          createLog("error", "getAdditiveReplacement "+ additiveReplacement[key].plant_extraction_id, { additiveId: additiveId }, "additivesModel" );
          let replacementData = await plantsModel.getReplacementDataFromPlant(
            additiveReplacement[key].plant_extraction_id
          );
          replacementData = JSON.parse(JSON.stringify(replacementData));
          console.log("getAdditiveReplacement functionalityData "+ additiveReplacement[key].plant_extraction_id);
          createLog("error", "getAdditiveReplacement functionalityData "+ additiveReplacement[key].plant_extraction_id, { additiveId: additiveId }, "additivesModel" );  
          let functionalityData =
            await plantsModel.getReplacementfunctionalityData(
              additiveReplacement[key].plant_functionality_id
            );
          functionalityData = JSON.parse(JSON.stringify(functionalityData));

          responseData.rowList.push({
            id: additiveReplacement[key].id,
            data: {
              replacementId: {
                value: additiveReplacement[key].id,
                label: additiveReplacement[key].id + "",
              },
              plantName: {
                value:
                  replacementData && replacementData.plantId
                    ? replacementData.plantId
                    : 0,
                label:
                  replacementData && replacementData.plantName
                    ? replacementData.plantName
                    : "",
              },
              plantPart: {
                value:
                  replacementData && replacementData.plantPartId
                    ? replacementData.plantPartId
                    : 0,
                label:
                  replacementData && replacementData.plantPartName
                    ? replacementData.plantPartName
                    : "",
              },
              plantForm: {
                value:
                  replacementData && replacementData.formId
                    ? replacementData.formId
                    : 0,
                label:
                  replacementData && replacementData.formName
                    ? replacementData.formName
                    : "",
              },
              preparation: {
                value: additiveReplacement[key].plant_extraction_id,
                label:
                  replacementData && replacementData.preparation
                    ? replacementData.preparation
                    : "",
                sourceLink:
                    replacementData && replacementData.sourceLink
                      ? replacementData.sourceLink
                      : "",    
              },
              functionality: {
                value:
                  functionalityData && functionalityData.functionalityId
                    ? functionalityData.functionalityId
                    : 0,
                label:
                  functionalityData && functionalityData.functionalityName
                    ? functionalityData.functionalityName
                    : "",
              },
              source: {
                value:
                  functionalityData && functionalityData.sourceId
                    ? functionalityData.sourceId
                    : 0,
                label:
                  functionalityData && functionalityData.sourceName
                    ? functionalityData.sourceName
                    : "",
              },
              sourceLink: {
                label:
                  functionalityData && functionalityData.sourceLink
                    ? functionalityData.sourceLink
                    : "",
              },
              explanation: {
                label:
                  functionalityData && functionalityData.explanation
                    ? functionalityData.explanation
                    : "",
              },
              bioActiveCompounds: {
                label:
                  functionalityData && functionalityData.bioActiveCompounds
                    ? functionalityData.bioActiveCompounds
                    : "",
              },
              plantImage: {
                value:
                  replacementData && replacementData.imageId
                    ? replacementData.imageId
                    : 0,
                label:
                  replacementData && replacementData.plantImage
                    ? replacementData.plantImage
                    : "",
              },
              comment: {
                label:
                  additiveReplacement[key] && additiveReplacement[key].comment
                    ? additiveReplacement[key].comment
                    : "",
              },
              replacementType: {
                value:
                  additiveReplacement[key] && additiveReplacement[key].replacement_type
                    ? additiveReplacement[key].replacement_type
                    : 0,
                label: additiveReplacement[key] && additiveReplacement[key].replacement_type && additiveReplacement[key].replacement_type == PRIMARY_REPLACEMENT_TYPE
                  ? PRIMARY_REPLACEMENT_TYPE_LABEL
                  : additiveReplacement[key] && additiveReplacement[key].replacement_type && additiveReplacement[key].replacement_type == SECONDARY_REPLACEMENT_TYPE
                    ? SECONDARY_REPLACEMENT_TYPE_LABEL : '',
              },
              status: {
                value: additiveReplacement[key] && additiveReplacement[key].status
                  ? additiveReplacement[key].status
                  : 0,
                label: additiveReplacement[key] && additiveReplacement[key].replacement_status
                  ? additiveReplacement[key].replacement_status
                  : "",
              },
              scientificName: {
                label:
                  replacementData && replacementData.scientificName
                    ? replacementData.scientificName
                    : "",
              },
              family: {
                label:
                  replacementData && replacementData.family
                    ? replacementData.family
                    : "",
              },
              edibleUse: {
                label:
                  replacementData && replacementData.edibleUse
                    ? replacementData.edibleUse
                    : "",
              },
              edibleParts: {
                label:
                  replacementData && replacementData.edibleParts
                    ? replacementData.edibleParts
                    : "",
              },
              plantSubPart: {
                value:
                  replacementData && replacementData.subPartId
                    ? replacementData.subPartId
                    : 0,
                label:
                  replacementData && replacementData.subPartName
                    ? replacementData.subPartName
                    : "",
              },
              createdBy: {
                label:
                  additiveReplacement[key] && additiveReplacement[key].created_by && additiveReplacement[key].created_by == process.env.SYSTEM_ADMIN
                   ? "Admin" : additiveReplacement[key].userName,
              },
            },
          });
        }
      }
      console.log("getAdditiveReplacement All done ");
      createLog("error", "getAdditiveReplacement All done ", { additiveId: additiveId }, "additivesModel" );  

      return callback(false, responseData);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditiveReplacement",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async deleteReplacementById(
    additiveReplacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesReplacements.destroy({
        where: { id: additiveReplacementId },
      });

      return callback(false);
    } catch (error) {
      return callback(true);
    }
  }

  public async addReplacementRegions(
    additiveSet: AdditiveReplacementRegions,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let dbSet = {
        combination_id: additiveSet.combinationId,
        region_id: additiveSet.regionId,
        created_by: additiveSet.createdBy,
        created_at: additiveSet.createdAt,
      };

      let additiveData = await this.additivesReplacementsRegions.create(dbSet);

      if (additiveData.id) {
        error = false;
      }

      return callback(error, additiveData.id);
    } catch (error) {
      createLog(
        error,
        "addReplacementRegions",
        { additiveSet: additiveSet },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async getAdditiveReplacementRegions(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      console.log(id);

      let additiveReplacementRegions =
        await this.additivesReplacementsRegions.findOne({
          where: { id: id },
        });

      additiveReplacementRegions = JSON.parse(
        JSON.stringify(additiveReplacementRegions)
      );
      return callback(false, additiveReplacementRegions);
    } catch (error) {
      createLog(
        error,
        "getAdditiveReplacementRegions",
        { id: id },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async deleteReplacementRegionsById(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      await this.additivesReplacementsRegions.destroy({
        where: { id: id },
      });

      return callback(false);
    } catch (error) {
      createLog(
        error,
        "deleteReplacementRegionsById",
        { id: id },
        "additivesModel"
      );

      return callback(true);
    }
  }
  public async getAdditivesListWithPagination(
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
            "functionality_id",
            "product_category_id",
            "food_category_id",
            "public_id",
            "enumber",
            "prior_research_ids",
            "max_level",
            "remarks",
            "comments",
          ],
          where: {
            name: {
              [Op.like]: `%${keyword}%`,
            },
          },
          include: [
            {
              model: this.foodCategory,
              as: "foodCategory",
              attributes: ["id", "name", "description", "status"],
              required: false,
            },
          ],
          order: [["id", "DESC"]],
          limit,
          offset,
        }
        : {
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
            "remarks",
            "comments",
          ],
          include: [
            {
              model: this.foodCategory,
              as: "foodCategory",
              attributes: ["id", "name", "description", "status"],
              required: false,
            },
          ],
          order: [["id", "DESC"]],
          limit,
          offset,
        };
      let additivesData = await this.additives.findAndCountAll(queryCheck);
      additivesData = JSON.parse(JSON.stringify(additivesData));
      if (additivesData === null) {
        check = true;
      }
      return callback(check, additivesData, "ADTIVE0004");
    } catch (error) {
      createLog(
        error,
        "getAdditivesListWithPagination",
        { keyword: keyword },
        "additivesModel"
      );

      return callback(true, null, "GEN0004");
    }
  }

  public async getAdditivesReportDailyDataFromLog(
    objData,
    userCondition,
    callback: Function
  ): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};
      let userWhereCondition: { [k: string]: any } = {};
      if (userCondition && userCondition.startDate && userCondition.endDate) {
        userWhereCondition = Sequelize.literal(`(additives_activity_logs.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND additives_activity_logs.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)

      } else {
        let createdAtTime = moment()
          .subtract(1, "month")
          .format("YYYY-MM-DD 00:00:00");
        userWhereCondition = Sequelize.literal(`(additives_activity_logs.created_at >= '${createdAtTime}')`)
      }


      condition.attributes = [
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
        ]
      ];

      condition.include = [
        {
          model: this.users,
          as: "users",
          attributes: [],
          required: true,
        },
      ];

      condition.where = {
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
        }
      };

      if (Object.keys(userWhereCondition).length) {
        condition.where = {
          ...condition.where,
          userWhereCondition
        };
      }

      condition.group = [
        Sequelize.literal("JSON_EXTRACT(activity_log, '$.newStatus')"),
        "user_id",
        Sequelize.fn(
          "date_format",
          Sequelize.col("additives_activity_logs.created_at"),
          "%Y-%m-%d"
        ),
      ];

      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      }

      let additivesData = await this.additivesActivityLog.findAll(condition).catch(err => console.log(err));

      if (condition.offset) {
        delete condition.offset;
      }

      if (condition.limit) {
        delete condition.limit;
      }

      let additiveCount;
      if (userCondition) {
        additiveCount = await this.additivesActivityLog.count(condition).catch(err => console.log(err));
      }


      additivesData = JSON.parse(JSON.stringify(additivesData));
      // console.log("additivesData",additivesData);

      additivesData.forEach((element) => {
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
          ]["additives"]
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
        ][element.userId]["additives"]["reviewed"]
          ? objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
          ]["additives"]["reviewed"]
          : 0;
        objData[moment(element.reportingDate).format("DD-MM-YYYY")][
          element.userId
        ]["additives"]["reviewed"] = reviewCount + element.count;

        // if(element.status == 4){
        // 	objData[moment(element.reportingDate).format("DD-MM-YYYY")][element.userId]['additives']["reviewed"] = element.count;
        // }
        if (element.status == 5) {
          objData[moment(element.reportingDate).format("DD-MM-YYYY")][
            element.userId
          ]["additives"]["reviewApproved"] = element.count;
        }
      });

      let responseSet = {
        totalResultCount: additiveCount ? additiveCount : 0,
        objData: objData,
      }

      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditivesReportDailyDataFromLog",
        { objData: objData },
        "additivesModel"
      );
      return callback(true, error);
    }
  }

  public async reworkStatusAdditive(
    additiveId: number,
    userId,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;

      let currentStatus = await this.additives.findOne({
        attributes: [
          "comments",
          "status",
          [Sequelize.col("additives_task.assigned_to"), "assignedTo"],
          [Sequelize.col("additives_task.assigned_at"), "assignedAt"],
          [Sequelize.col("additives_task.due_date"), "dueDate"],
          [Sequelize.col("additives_task.updated_by"), "assigner"],
        ],
        include: [
          {
            model: this.additivesTasks,
            as: "additives_task",
            attributes: [],
            required: false,
          },
        ],
        where: { id: additiveId, "$additives_task.status$": 1 },
      });

      if (currentStatus === null) {
        return callback(error, "ADTIVE0007", null);
      }

      currentStatus = JSON.parse(JSON.stringify(currentStatus));
      let oldStatus = currentStatus.status;

      if (currentStatus.status === 9) {
        return callback(false, "ADTIVE0049", null);
      }

      currentStatus.status = 9;

      await this.additives.update(
        { status: currentStatus.status, updated_by: userId },
        {
          where: {
            id: additiveId,
          },
        }
      ).catch(error => console.log(error));
      await this.additivesTasks.update(
        { research_stage_id: currentStatus.status, updated_by: userId },
        {
          where: {
            additive_id: additiveId,
            status: 1,
          },
        }
      ).catch(error => console.log(error));

      let additiveActivity = await this.additivesActivityLog.findOne({
        attributes: [
          [Sequelize.literal("activity_log->>'$.taskAssignedTo'"), "userId"],
        ],
        where: {
          additive_id: additiveId,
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
      }).catch(error => console.log(error));

      additiveActivity = JSON.parse(JSON.stringify(additiveActivity));

      await this.additivesTasks.update(
        {
          assigned_to: additiveActivity.userId,
          updated_by: userId,
        },
        { where: { additive_id: additiveId, status: 1 } }
      ).catch(error => console.log(error))

      // -------------------------------------------------------------

      let activityLog: { [key: string]: any } = {
        apiCall: "Additive Detail Page",
        taskAssigner: currentStatus.assigner ? currentStatus.assigner : "",
        taskAssignedTo: additiveActivity.userId ? additiveActivity.userId : "",
        taskAssignedAt: currentStatus.assignedAt
          ? currentStatus.assignedAt
          : "",
        oldStatus: oldStatus ? oldStatus : "",
        newStatus: currentStatus.status ? currentStatus.status : "",
        taskComment: currentStatus.comments ? currentStatus.comments : "",
        dueDate: currentStatus.dueDate ? currentStatus.dueDate : "",
        createdAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        createdBy: request.headers.userId || 0,
      };
      let logSet = {
        additive_id: additiveId,
        user_id: request.headers.userId || 0,
        activity_log: activityLog,
        ip:
          request.headers["x-forwarded-for"] ||
          request.connection.remoteAddress,
        user_agent: request.headers["user-agent"].replace(/\//g, " "),
        header_request: request.headers,
      };

      await this.additivesActivityLog.create(logSet).catch(error => console.log(error));;

      return callback(error, "ADTIVE0048", {
        currentStatus: currentStatus.status,
      });
    } catch (error) {
      createLog(
        error,
        "reworkStatusAdditive",
        { additiveId: additiveId },
        "additivesModel"
      );

      return callback(true, error);
    }
  }

  public async saveAdditiveBulkuploadData(
    bulkDataList: AddAdditives,
    userId,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let data: { [key: string]: any } = {};
      let fields: { [key: string]: any } = {};
      let dbSet = [];
      let errorType = false;

      let functionalitityId = await this.functionalities.findAll({
        attributes: ["id", "name"],
      });

      let productCategoryId = await this.productCategory.findAll({
        attributes: ["id", "name"],
      });

      let foodCategoryId = await this.foodCategory.findAll({
        attributes: ["id", "name"],
      });

      for (let index in bulkDataList) {
        let validationObj: { [key: string]: any } = {};
        let fieldSet = [];

        let functionalitiesIndex = functionalitityId.find(
          (functionalitity) =>
            functionalitity.name.trim().toLowerCase() ==
            bulkDataList[index].functionality.toString().trim().toLowerCase()
        );

        let productCategoryIndex = productCategoryId.find(
          (productCategory) =>
            productCategory.name.trim().toLowerCase() ==
            bulkDataList[index].productCategory.toString().trim().toLowerCase()
        );

        let foodCategoryIndex = foodCategoryId.find(
          (foodCategory) =>
            foodCategory.name.trim().toLowerCase() ==
            bulkDataList[index].foodCategory.toString().trim().toLowerCase()
        );

        if (functionalitiesIndex == null) {
          validationObj.functionality = "Invalid Functionlity.";
          fieldSet.push("functionality");
        }

        if (productCategoryIndex == null) {
          validationObj.productCategory = "Invalid Product Category.";
          fieldSet.push("productCategory");
        }

        if (foodCategoryIndex == null) {
          validationObj.foodCategory = "Invalid Food Category";
          fieldSet.push("foodCategory");
        }

        if (Object.keys(validationObj).length === 0) {
          let additiveIndex = await this.additives.findOne({
            attributes: ["id"],
            where: {
              [Op.and]: [
                { name: bulkDataList[index].name.toString().trim() },
                { functionality_id: functionalitiesIndex.id },
                { product_category_id: productCategoryIndex.id },
                { food_category_id: foodCategoryIndex.id },
              ],
            },
          });

          if (additiveIndex !== null) {
            validationObj.name =
              validationObj.functionality =
              validationObj.productCategory =
              validationObj.foodCategory =
              "Combination of name, functionality, product category, food category already exist.";
            fieldSet.push(
              "name",
              "functionality",
              "productCategory",
              "foodCategory"
            );
            data[index] = validationObj;
            fields[index] = fieldSet;
            errorType = true;
          }
          let tempSet: { [key: string]: any } = {
            name: bulkDataList[index].name.toString().trim(),
            status: 1,
            created_by: userId,
          };

          bulkDataList[index].functionality
            ? (tempSet.functionality_id = functionalitityId
              ? functionalitiesIndex.id
              : null)
            : null;
          bulkDataList[index].productCategory
            ? (tempSet.product_category_id = productCategoryId
              ? productCategoryIndex.id
              : null)
            : null;
          bulkDataList[index].foodCategory
            ? (tempSet.food_category_id = foodCategoryId
              ? foodCategoryIndex.id
              : null)
            : null,
            bulkDataList[index].comments
              ? (tempSet.comments = bulkDataList[index].comments)
              : null;
          bulkDataList[index].remarks
            ? (tempSet.remarks = bulkDataList[index].remarks)
            : null;
          bulkDataList[index].eNumber
            ? (tempSet.enumber = bulkDataList[index].eNumber)
            : null;
          bulkDataList[index].maxLevel
            ? (tempSet.max_level = bulkDataList[index].maxLevel)
            : null;

          dbSet.push(tempSet);
        } else {
          data[index] = validationObj;
          fields[index] = fieldSet;
        }
      }
      if (Object.keys(data).length) {
        return callback(
          error,
          { data, fields },
          errorType ? "VAL0013" : "VAL0012",
          3
        );
      }

      let additiveData = await this.additives.bulkCreate(dbSet);
      error = false;
      return callback(error, additiveData, "GEN0013", null);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "saveAdditiveBulkuploadData",
        { bulkDataList: bulkDataList },
        "additivesModel"
      );

      return callback(true, null, "GEN0004", null);
    }
  }

  public async additiveFieldsLookup(callback: Function): Promise<any> {
    try {
      let check = false;

      let functionalitityId = await this.functionalities.findAll({
        attributes: ["id", "name"],
      });

      let productCategoryId = await this.productCategory.findAll({
        attributes: ["id", "name"],
      });

      let foodCategoryId = await this.foodCategory.findAll({
        attributes: ["id", "name"],
      });

      let functionalitityLookup = functionalitityId.map((obj) => {
        return {
          value: obj["name"],
          label: obj["name"],
        };
      });
      let productCategoryIdLookup = productCategoryId.map((obj) => {
        return {
          value: obj["name"],
          label: obj["name"],
        };
      });
      let foodCategoryIdLookup = foodCategoryId.map((obj) => {
        return {
          value: obj["name"],
          label: obj["name"],
        };
      });
      let lookup: { [key: string]: any } = {};

      lookup = {
        functionality: functionalitityLookup,
        productCategory: productCategoryIdLookup,
        foodCategory: foodCategoryIdLookup,
      };

      return callback(check, lookup, "ADTIVE0050");
    } catch (error) {
      console.log(error);
      createLog(error, "additiveFieldsLookup", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async deleteAdditiveReplacement(additiveReplacementId, callback: Function): Promise<any> {
    try {
      if (additiveReplacementId) {
        let replacementGroupCheck =
          await this.additiveReplacementGroupDetails.findAll({
            attributes: ["id"],
            where: {
              additives_plant_replacement_id: additiveReplacementId,
            },
            raw: true,
          });
        console.log(replacementGroupCheck, "replacementGroupCheck");

        if (!replacementGroupCheck.length) {
          await this.additivesReplacements
            .destroy({
              where: {
                id: additiveReplacementId,
              },
            })
            .then(async () => {
              await this.additiveReplacementTags.destroy({
                where: {
                  additives_plant_replacement_id: additiveReplacementId,
                },
              });
            })
            .then(() => {
              return callback(false, null, "ADTIVE0051");
            })
            .catch((err) => console.log(err));
        } else {
          return callback(true, null, "ADTIVE0085");
        }
      } else {
        return callback(true, null, "ADTIVE0052");
      }
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "deleteAdditiveReplacement",
        additiveReplacementId,
        "additivesModel"
      );

      return callback(true, null, "GEN0007");
    }
  }


  public async getFoodCategories(callback: Function): Promise<any> {
    try {
      let check = false;

      let foodData = await this.foodCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      foodData = JSON.parse(JSON.stringify(foodData));

      if (foodData === null) {
        check = true;
      }
      return callback(check, "ADTIVE0069", foodData);
    } catch (error) {
      createLog(error, "getFoodCategories", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async getProductCategories(callback: Function): Promise<any> {
    try {
      let check = false;

      let productData = await this.productCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      productData = JSON.parse(JSON.stringify(productData));

      if (productData === null) {
        check = true;
      }
      return callback(check, "ADTIVE0068", productData);
    } catch (error) {
      console.log(error);
      createLog(error, "getProductCategories", null, "additivesModel");
      return callback(true, null, "GEN0007");
    }
  }

  public async updateAdditiveReplacementTags(
    additiveId: number,
    replacementId: number,
    userId: number,
    dataSet,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      await this.additivesReplacements
        .findOne({
          where: {
            id: replacementId,
            additive_id: additiveId,
          },
          raw: true,
        })
        .then(async (data) => {
          if (data && data.id) {
            await this.additiveReplacementTags.destroy({
              where: {
                additive_id: additiveId,
                additives_plant_replacement_id: replacementId,
              },
            });
            if (dataSet.productCategory.length || dataSet.foodCategory.length) {
              let output = [];
              dataSet.productCategory.length > 0 &&
                dataSet.productCategory.forEach((key) => {
                  let obj: { [key: string]: any } = {};
                  obj = {
                    additive_id: additiveId,
                    additives_plant_replacement_id: data.id,
                    product_category:
                      key.value !== undefined ? key.value : null,
                    created_by: userId,
                    updated_by: userId,
                  };
                  output.push(obj);
                });
              dataSet.foodCategory.length > 0 &&
                dataSet.foodCategory.forEach((key) => {
                  let obj: { [key: string]: any } = {};
                  obj = {
                    additive_id: additiveId,
                    additives_plant_replacement_id: data.id,
                    food_category: key.value !== undefined ? key.value : null,
                    created_by: userId,
                    updated_by: userId,
                  };
                  output.push(obj);
                });

              console.log(output);
              await this.additiveReplacementTags
                .bulkCreate(output)
                .then((data) => {
                  if (!data) return callback(true, null);
                })
                .catch((err) => console.log(err));
            }

            error = false;
          }
        })
        .catch((err) => console.log(err));

      if (!error) {
        return callback(error, "ADTIVE0081", "successfull");
      } else {
        return callback(error, "ADTIVE0082", "successfull");
      }
    } catch (error) {
      console.log(error);
      createLog(error, "updateAdditiveReplacementTags", null, "additivesModel");

      return callback(true, "GEN0007", null);
    }
  }

  public async getAdditivePlantReplacementTags(
    additiveId: number,
    replacementId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let additiveReplacementTags: { [k: string]: any } =
        await this.additiveReplacementTags
          .findAll({
            attributes: [
              "id",
              ["additive_id", "additiveId"],
              ["additives_plant_replacement_id", "additivesPlantReplacementId"],
              ["product_category", "productCategory"],
              ["food_category", "foodCategory"],
            ],
            where: {
              additive_id: additiveId,
              additives_plant_replacement_id: replacementId,
            },
          })
          .catch((err) => console.log(err));

      let productCategory = [];
      let foodCategory = [];
      let responseSet: { [k: string]: any } = {};
      additiveReplacementTags = JSON.parse(
        JSON.stringify(additiveReplacementTags)
      );

      additiveReplacementTags.length &&
        additiveReplacementTags.forEach((data) => {
          responseSet.id = data.id;
          responseSet.additiveId = data.additiveId;
          responseSet.additivesPlantReplacementId =
            data.additivesPlantReplacementId;
          data.productCategory
            ? productCategory.push(data.productCategory)
            : null;
          data.foodCategory ? foodCategory.push(data.foodCategory) : null;
        });

      responseSet.productCategory = productCategory;
      responseSet.foodCategory = foodCategory;

      return callback(false, "ADTIVE0080", responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditivePlantReplacementTags",
        null,
        "additivesModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

  public async getAdditiveReplacementGroupDetails(
    additiveId,
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let page = request.body.page || 1;

      let replacementGroupList = await this.additiveReplacementGroupDetails
        .findAll({
          attributes: [
            "percentage",
            ["additives_plant_replacement_id", "additivesPlantReplacementId"],
            ["plant_extraction_id", "extractionId"],
            ["additives_group_replacement_id", "groupId"],
            [Sequelize.col("additiveReplacementGroup.group_name"), "groupName"],
            [Sequelize.col("plantsExtraction.plants.name"), "plantName"],
          ],
          include: [
            {
              model: this.additiveReplacementGroup,
              as: "additiveReplacementGroup",
              attributes: [],
              required: false,
            },
            {
              model: this.plantsExtraction,
              as: "plantsExtraction",
              attributes: [],
              include: [
                {
                  model: this.plants,
                  as: "plants",
                  attributes: [],
                  include: [],
                  required: false,
                },
              ],
              required: false,
            },
          ],
          where: {
            "$additiveReplacementGroup.additive_id$": additiveId,
          },
        })
        .catch((err) => console.log(err));

      replacementGroupList = JSON.parse(JSON.stringify(replacementGroupList));

      let additivesCount = replacementGroupList.length;

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = additivesCount;
      tempData.rowList = [];

      let replacementGroupListOutput = [];

      let groupLabelData = [];

      if (replacementGroupList.length > 0) {
        replacementGroupList.forEach((data: any) => {
          data.percentage = parseInt(data.percentage);
          let index =
            replacementGroupListOutput.length > 0 &&
            replacementGroupListOutput.findIndex((object) => {
              return object.id == data.groupId;
            });
          let group: { [k: string]: any } = {
            value: data.groupId,
            label: data.groupName,
          };

          if (Number.isInteger(index) && index > -1) {
            replacementGroupListOutput[index].replacement +=
              ", " + `${data.plantName}` + ` ${data.percentage}` + "%";
            replacementGroupListOutput[index].groupData.push(data);
          } else {
            let obj: { [k: string]: any } = {};
            let groupData = [data];

            obj = {
              groupName: data.groupName,
              id: data.groupId,
              replacement: `${data.plantName} ` + `${data.percentage} ` + "%",
              groupData: groupData,
            };

            replacementGroupListOutput.push(obj);
            groupLabelData.push(group);
          }
        });
      }

      replacementGroupListOutput.length &&
        replacementGroupListOutput.forEach((data, i) => {
          let detailObj: { [k: string]: any } = {};
          let groupDetails: { [k: string]: any } = {};
          let replacementData: { [k: string]: any } = {};
          groupDetails.groupData = [];

          replacementData = {
            value: data.replacement,
            label: data.replacement,
          };
          detailObj.id = data.id;
          groupDetails.group = groupLabelData[i];
          groupDetails.replacement = replacementData;
          groupDetails.groupData.push(...data.groupData);
          detailObj.data = groupDetails;

          tempData.rowList.push(detailObj);
        });

      return callback(false, "ADTIVE0071", tempData);
    } catch (error) {
      createLog(
        error,
        "getReplacementGroupsForProduct",
        { additiveId: additiveId },
        "additivesModel"
      );
      return callback(true, "GEN0004", null);
    }
  }

  public async AddAdditiveReplacementGroupLog(
    replacementGroupLogData: any,
    userId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let additiveReplacementGroupLogObj: any = {};

      const additiveReplacementGroup = await this.additiveReplacementGroup
        .findOne({
          attributes: ["id"],
          where: {
            id: replacementGroupLogData.additiveReplacementGroupId,
            additive_id: replacementGroupLogData.additiveId,
          },
        })
        .catch((err) => console.log(err));

      const additiveReplacementGroupLog =
        await this.additiveReplacementGroupLogs
          .findOne({
            where: {
              [Op.and]: [
                {
                  additive_id: replacementGroupLogData.additiveId,
                  additive_replacement_group_id:
                    replacementGroupLogData.additiveReplacementGroupId,
                  status: replacementGroupLogData.status,
                },
              ],
            },
          })
          .catch((err) => console.log(err));
      if (!additiveReplacementGroup) {
        error = !additiveReplacementGroup;
      } else if (additiveReplacementGroupLog) {
        error = true;
      } else {
        additiveReplacementGroupLogObj = await this.additiveReplacementGroupLogs
          .create({
            additive_id: replacementGroupLogData.additiveId,
            additive_replacement_group_id:
              replacementGroupLogData.additiveReplacementGroupId,
            comment: replacementGroupLogData.comment,
            status: replacementGroupLogData.status,
            created_by: userId,
            updated_by: userId,
          })
          .catch((err) => console.log(err));
      }
      return callback(
        error,
        additiveReplacementGroupLogObj,
        !additiveReplacementGroup
          ? "ADTIVE0072"
          : additiveReplacementGroupLog
            ? "ADTIVE0073"
            : "ADTIVE0074"
      );
    } catch (error) {
      createLog(
        error,
        "AddAdditiveReplacementGroupLog",
        {
          replacementGroupLogData: replacementGroupLogData,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async saveDataForReplacementGroupFilesAndTags(
    replacementGroupLogId: number,
    files: Array<any>,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForAdditiveReplacementGroup(files);
        await this.saveTagsForAdditiveReplacementGroup(
          replacementGroupLogId,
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
          await this.saveFilesDataForAdditiveReplacementGroup(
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
          await this.saveTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          return callback(false, null, "ADTIVE0074");
        }
      }
    } catch (error) {
      createLog(
        error,
        "saveDataForReplacementGroupFilesAndTags",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForAdditiveReplacementGroup(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "ADTIVE0074");
    } catch (error) {
      createLog(
        error,
        "saveFilesDataForAdditiveReplacementGroup",
        {
          files: files,
        },
        "additivesModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async saveTagsForAdditiveReplacementGroup(
    replacementGroupLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      const findLogTag = await this.additiveReplacementLogTags.findAll({
        where: {
          [Op.and]: [
            {
              additives_group_replacement_id: replacementGroupLogId,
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
        additives_group_replacement_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.additiveReplacementLogTags.bulkCreate(TagsDataObj);
      return callback(false, null, "ADTIVE0074");
    } catch (error) {
      createLog(
        error,
        "saveTagsForAdditiveReplacementGroup",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async getAdditiveReplacementGroupLogDetail(
    additiveId: number,
    additiveReplacementGroupId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let getAdditiveReplacementGroupData: { [k: string]: any } = {};

      let additiveReplacementGroup = await this.additiveReplacementGroup
        .findOne({
          attributes: ["id", "is_approved"],
          where: {
            [Op.and]: [
              {
                id: additiveReplacementGroupId,
                additive_id: additiveId,
              },
            ],
          },
          raw: true,
        })
        .catch((err) => console.log(err));

      if (!additiveReplacementGroup) {
        error = !additiveReplacementGroup;
      } else {
        getAdditiveReplacementGroupData =
          await this.additiveReplacementGroupLogs
            .findOne({
              attributes: [
                "id",
                ["additive_id", "additiveId"],
                ["additive_replacement_group_id", "additiveReplacementGroupId"],
                "comment",
                "status",
                ["created_at", "createdAt"],
                ["updated_at", "updatedAt"],
              ],
              where: {
                [Op.and]: [
                  {
                    additive_id: additiveId,
                    additive_replacement_group_id: additiveReplacementGroupId,
                    status: 1,
                  },
                ],
              },
              include: [
                {
                  model: this.additiveReplacementGroupLogsFiles,
                  as: "additiveReplacementGroupLogsFiles",
                  where: { status: 1 },
                  required: false,
                },
                {
                  model: this.additiveReplacementLogTags,
                  as: "additiveReplacementGroupLogsTags",
                  where: { status: 1 },
                  required: false,
                },
              ],
            })
            .catch((err) => console.log(err));

        getAdditiveReplacementGroupData = JSON.parse(
          JSON.stringify(getAdditiveReplacementGroupData)
        );
        getAdditiveReplacementGroupData.isApproved =
          additiveReplacementGroup.is_approved;
      }
      return callback(
        error,
        getAdditiveReplacementGroupData,
        !additiveReplacementGroup ? "PRODUCT0053" : "PRODUCT0057"
      );
    } catch (error) {
      createLog(
        error,
        "getAdditiveReplacementGroupLogDetail",
        {
          additiveId: additiveId,
          additiveReplacementGroupId: additiveReplacementGroupId,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateAdditiveReplacementGroupLog(
    replacementGroupLogData: any,
    userId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let updateAdditiveReplacementGroupLogObj: any = {};

      const findAdditiveReplacementGroupLog =
        await this.additiveReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.id,
                additive_id: replacementGroupLogData.additiveId,
                additive_replacement_group_id:
                  replacementGroupLogData.additiveReplacementGroupId,
                status: 1,
              },
            ],
          },
        });

      const findAdditivesReplacementGroup = await this.additiveReplacementGroup
        .findOne({
          attributes: ["id"],
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.additiveReplacementGroupId,
                additive_id: replacementGroupLogData.additiveId,
              },
            ],
          },
        })
        .catch((err) => console.log(err));
      if (!findAdditiveReplacementGroupLog) {
        error = !findAdditiveReplacementGroupLog;
      } else if (!findAdditivesReplacementGroup) {
        error = !findAdditivesReplacementGroup;
      } else {
        let productreplacementGroupLogDataObj: { [k: string]: any } = {};

        if (replacementGroupLogData.comment) {
          productreplacementGroupLogDataObj.comment =
            replacementGroupLogData.comment;
        }
        updateAdditiveReplacementGroupLogObj =
          await this.additiveReplacementGroupLogs
            .update(
              {
                comment: productreplacementGroupLogDataObj.comment,
                updated_by: userId,
                updated_at: new Date()
                  .toISOString()
                  .replace("T", " ")
                  .substring(0, 19),
              },

              {
                where: {
                  [Op.and]: [
                    {
                      id: replacementGroupLogData.id,
                      additive_id: replacementGroupLogData.additiveId,
                      additive_replacement_group_id:
                        replacementGroupLogData.additiveReplacementGroupId,
                      status: 1,
                    },
                  ],
                },
              }
            )
            .catch((err) => console.log(err));
      }
      return callback(
        error,
        updateAdditiveReplacementGroupLogObj,
        !findAdditiveReplacementGroupLog
          ? "ADTIVE0077"
          : !findAdditivesReplacementGroup
            ? "ADTIVE0072"
            : "ADTIVE0078"
      );
    } catch (error) {
      createLog(
        error,
        "updateAdditiveReplacementGroupLog",
        {
          replacementGroupLogData: replacementGroupLogData,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateDataForReplacementGroupFilesAndTags(
    replacementGroupLogId: number,
    files: Array<any>,
    tags: string[],
    fileIds: number[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForAdditiveReplacementGroup(files);
        await this.deleteAdditiveReplacementGroupFilesOnUpdate(
          replacementGroupLogId,
          fileIds
        );
        await this.updateTagsForAdditiveReplacementGroup(
          replacementGroupLogId,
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
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateFilesDataForAdditiveReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (
          replacementGroupLogId &&
          tags.length > 0 &&
          fileIds.length > 0
        ) {
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          await this.updateFilesDataForAdditiveReplacementGroup(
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
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length === 0) {
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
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
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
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
          return callback(false, null, "PRODUCT0058");
        }
      }
    } catch (error) {
      createLog(
        error,
        "updateDataForReplacementGroupFilesAndTags",
        {
          replacementGroupLogId: replacementGroupLogId,
          fileIds: fileIds,
          tags: tags,
          files: files,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForAdditiveReplacementGroup(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "updateFilesDataForAdditiveReplacementGroup",
        {
          files: files,
        },
        "additivesModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async deleteAdditiveReplacementGroupFilesOnUpdate(
    replacementGroupLogId: number,
    fileIds: number[],
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                additive_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "deleteAdditiveReplacementGroupFilesOnUpdate",
        {
          replacementGroupLogId: replacementGroupLogId,
          fileIds: fileIds,
        },
        "additivesModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateTagsForAdditiveReplacementGroup(
    replacementGroupLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementLogTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                additives_group_replacement_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.additiveReplacementLogTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                additives_group_replacement_id: replacementGroupLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.additiveReplacementLogTags.findAll({
        where: {
          [Op.and]: [
            {
              additives_group_replacement_id: replacementGroupLogId,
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
        additives_group_replacement_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.additiveReplacementLogTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "updateTagsForAdditiveReplacementGroup",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  }


  public async getReplacementGroupLogTags(callback: Function): Promise<any> {
    try {
      let check = false;

      let uniqueTags = await this.additiveReplacementLogTags.findAll({
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],

        where: { status: 1 },
      });
      let tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
            return data.tag;
          })
          : [];

      return callback(check, "ADTIVE0070", tags);
    } catch (error) {
      console.log(error);
      createLog(error, "getReplacementGroupLogTags", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async approveAdditiveReplacementGroup(
    additiveId: number,
    replacementGroupId: number,
    userId: number,
    approvedStatus: boolean,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      if (approvedStatus != undefined) {
        await this.additiveReplacementGroup
          .findAll({
            attributes: ["id"],
            where: {
              id: replacementGroupId,
              additive_id: additiveId,
            },
          })
          .then(async (data) => {
            if (data) {
              await this.additiveReplacementGroup
                .update(
                  {
                    is_approved: approvedStatus,
                    updated_by: userId,
                  },
                  {
                    where: {
                      id: replacementGroupId,
                      additive_id: additiveId,
                    },
                  }
                )
                .catch((err) => console.log(err));
              error = false;
            }
          });
      }

      if (!error && approvedStatus) {
        return callback(error, "ADTIVE0076", null);
      } else if (!error && !approvedStatus) {
        return callback(error, "ADTIVE0078", null);
      } else {
        return callback(error, "ADTIVE0079", null);
      }
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "approveAdditiveReplacementGroup",
        null,
        "additivesModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

  public async getReplacementGroupProperties(
    replacementGroupId: number,
    functionalityId: number,
    functionalityName: string,
    callback: Function
  ): Promise<any> {
    try {
      let propertyObj = REPLACEMENT_FUNCTIONALITY_PROPERTIES.find((property) =>
        property.FunctionalityName.includes(functionalityName.trim().toLowerCase())
      );

      if (propertyObj) {
        let additivePropertyData =
          await this.additiveGroupReplacementProperties.findOne({
            attributes: [
              ["melting_freezing_point", "freezingPoint"],
              ["ph_maximum_concentration", "ph"],
              ["emulsion_stability", "emulsionStability"],
              ["emulsion_ability", "emulsionAbility"],
              ["hlb", "hlb"],
              ["zeta_potential", "zetaPotential"],
              ["antioxidant_acitivity", "antioxidantActivity"],
              ["viscosity", "viscosity"],
              ["water_holding_capacity", "waterHoldingCapacity"],
              ["oil_holding_capacity", "oilHoldingCapacity"],
              ["relative_sweetness", "relativeSweetness"],
              ["glycemic_index", "glycemicIndex"],
              "moisture",
              ["titrable_acidity", "titrableAcidity"],
            ],
            raw: true,
            where: {
              additives_group_replacement_id: replacementGroupId,
            },
          });
        return callback(false, additivePropertyData, "ADTIVE0086");
      } else {
        return callback(true, null, "GEN0009");
      }
    } catch (error) {
      console.log(error);
      createLog(error, "getReplacementGroupProperties", null, "additivesModel");

      return callback(true, "GEN0007", null);
    }
  }

  public async updateReplacementGroupProperties(
    request: Request,
    replacementGroupId: Number,
    userId: Number,
    functionalityId,
    callback: Function
  ): Promise<any> {
    try {
      if (!request.body && !request.body.propertyName)
        return callback(true, "GEN0007");

      let propertyObj = REPLACEMENT_FUNCTIONALITY_PROPERTIES.find(
        (property) => property.DbName == request.body.propertyName
      );

      if (propertyObj && propertyObj.Functionality.includes(functionalityId)) {
        let additiveReplacementGroup = await this.additiveReplacementGroup
          .findOne({
            attributes: ["id"],
            where: {
              id: replacementGroupId,
            },
            raw: true,
          })
          .catch((err) => console.log(err));

        if (!additiveReplacementGroup) return callback(true, "ADTIVE0072");

        let propertyDetails = await this.additiveGroupReplacementProperties
          .findOne({
            where: {
              additives_group_replacement_id: replacementGroupId,
            },
            raw: true,
          })
          .catch((err) => console.log(err));

        if (!propertyDetails) {
          let createAdditiveProperty =
            await this.additiveGroupReplacementProperties
              .create({
                additives_group_replacement_id: replacementGroupId,
                [request.body.propertyName]: request.body.propertyValue,
                created_by: userId,
                updated_by: userId,
              })
              .catch((err) => console.log(err));

          if (!createAdditiveProperty) return callback(true, "ADTIVE0084");
        } else {
          let updateProperty = await this.additiveGroupReplacementProperties
            .update(
              {
                [request.body.propertyName]: request.body.propertyValue,
                updated_by: userId,
              },
              {
                where: {
                  additives_group_replacement_id: replacementGroupId,
                },
              }
            )
            .catch((err) => console.log(err));

          if (!updateProperty.length) return callback(false, "ADTIVE0084");
        }

        return callback(false, "ADTIVE0083");
      } else {
        return callback(false, "ADTIVE0087");
      }
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateReplacementGroupProperties",
        null,
        "additivesModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

  public async getPreAdditiveTaskAssignee(additiveId: Number, food_category_id: [], workStatus: Number, callback: Function): Promise<any> {
    let preAdditiveTaskAssignee = await this.additiveTaskAssignee.findOne({
      attributes: [
        ["workStatus", "workStatus"],
        // ["assigned_to", "assignedTo"],
        // ["due_date", "dueDate"]
      ],
      where: {
        additive_id: additiveId,
        food_category_id:{ [Op.in]:food_category_id} ,
        workStatus: {
          [Op.ne]: workStatus
        }
      },
      order: [
        ["id", "DESC"]
      ]
    });

    preAdditiveTaskAssignee = JSON.parse(JSON.stringify(preAdditiveTaskAssignee));

    if (preAdditiveTaskAssignee) {
      return callback(false, preAdditiveTaskAssignee);
    } else {
      return callback(true);
    }
  }
  public async assignTaskWithCategory(request: Request, callback: Function): Promise<any> {
    try {
      let insertData = [];
      let additiveIds = [];
      let foodCategory = 0;

      // request.body.forEach(async (element) => {
      for (const element of request.body) {
        let previous_workStatus = null;
        if (element.additiveId) {
          if (element.foodCategory) {
            await this.getPreAdditiveTaskAssignee(element.additiveId, element.foodCategory, element.workStatus, function (error: boolean, data: any) {
              if (!error) {
                previous_workStatus = data.workStatus;
                //assignedTo = data.assignedTo;
                //dueDate = data.dueDate;
              }
            })
          };

          if (element.workStatus == QUALITY_REVIEW_COMPLETE) {
            for (const oneFoodCategory of element.foodCategory) {
              insertData.push({
                additive_id: element.additiveId,
                food_category_id: oneFoodCategory ? oneFoodCategory : null,
                assigned_to: request.headers.userId || 0,
                comments: element.comment ? element.comment : null,
                due_date: Date.now(),
                workStatus: element.workStatus ? element.workStatus : null,
                previous_workStatus: previous_workStatus ? previous_workStatus : null,
                status: IS_ACTIVE,
                created_by: request.headers.userId,
                updated_by: request.headers.userId
              });
            }
            
          } else {
            if (!element.assignedTo || !element.workStatus || !element.foodCategory) {
              return callback(true, "ADTIVE0102")
            };
            for (const oneFoodCategory of element.foodCategory) {
              insertData.push({
                additive_id: element.additiveId,
                food_category_id: oneFoodCategory ? oneFoodCategory : null,
                assigned_to: element.assignedTo,
                comments: element.comment ? element.comment : null,
                workStatus: element.workStatus,
                previous_workStatus: previous_workStatus ? previous_workStatus : null,
                status: IS_ACTIVE,
                due_date: element.dueDate ? element.dueDate : null,
                created_by: request.headers.userId,
                updated_by: request.headers.userId
              });
            }
            
          }
          additiveIds.push(element.additiveId)
          foodCategory = element.foodCategory
        };
      };

      let taskPresent = await this.additivesTasks.findAll({
        attributes: [
          ["id", "id"],
          ["additive_id", "additiveId"]
        ],
        where: {
          additive_id: additiveIds
        },
        raw: true
      }).catch(err => console.log(err));

      let additiveIdsWithTask = taskPresent.map((task) => task.additiveId);

      let additiveWithoutTask = additiveIds.filter(additiveId => !additiveIdsWithTask.includes(additiveId));

      if (insertData.length > 0) {

        request.body && request.body.length && request.body.forEach(async (element) => {
          if (additiveWithoutTask.includes(element.additiveId)) {
            element.stage = element.workStatus;
            await this.updateAdditiveTask(request, function (error) { // if additive task not created, we first are creating task
              if (error) return callback(true, "ADTIVE0092");
            })
          }
        });

        //Need to update the status as 0 for older assigneement for the same food category
        await this.additiveTaskAssignee.update({ 'status': 0 }, {
          where: {
            food_category_id:{ [Op.in]:foodCategory} ,
            additive_id: {
              [Op.in]: _.uniq(additiveIds),
            },
          },
        });
        await this.additiveTaskAssignee.bulkCreate(insertData).catch(err => console.log(err));

        return callback(false, "ADTIVE0005");
      }
    } catch (error) {
      createLog(error, "assignTaskWithCategory", request.body, "additivesModel");
      return callback(true, error);
    }
  }


  public async assignTaskWithCategoryList(additiveId: number, request: Request, callback: Function): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};
      let additiveWhereCondition: { [k: string]: any } = {};
      let replacementCountSet: { [key: string]: any } = {};
      let conditionCheck = false;

      condition.attributes = [
        ["id", "assignmentId"],
        ["workStatus", "workStatus"],
        ["food_category_id", "foodCategoryId"],
        ["status", "userStatus"],
        [Sequelize.col("researchStages2.name"), "workStatusName"],
        [Sequelize.col("foodCategory2.name"), "foodCategory"],
        ["assigned_to", "taskAssignedTo"],
        ["comments", "comment"],
        ["created_by", "createdBy"],
        ["created_at", "taskcreatedAt"],
        ["updated_by", "taskUpdatedBy"],
        ["updated_at", "taskUpdatedAt"]
      ];

      condition.include = [
        {
          model: this.researchStages,
          as: "researchStages2",
          attributes: [],
          required: false,
        },
        {
          model: this.foodCategory,
          as: "foodCategory2",
          attributes: [],
          required: false,
        },
      ];

      if (additiveId) {
        additiveWhereCondition.additive_id = additiveId;
      } else {
        condition.include.push(
          {
            model: this.additives,
            as: "assignedToAdditive",
            attributes: [],
            required: false,
            include: [
              {
                model: this.functionalities,
                as: "functionalities",
                attributes: [],
                required: false,
              }
            ]
          },
        );

        condition.attributes.push(
          ["status", "currentStatus"],
          [Sequelize.col("assignedToAdditive.id"), "additiveId"],
          [Sequelize.col("assignedToAdditive.name"), "additiveName"],
          [Sequelize.col("assignedToAdditive.enumber"), "eNumber"],
          [Sequelize.col("assignedToAdditive.functionality_id"), "functionalityId"],
          [Sequelize.col("assignedToAdditive->functionalities.name"), "functionalityName"]
        );

        additiveWhereCondition.status = IS_ACTIVE;
        if (request.body.searchColumnList && request.body.searchString) {
          let tempArSet = [];
          request.body.searchColumnList.forEach((columnName) => {

            let tempData: { [k: string]: any } = {};
            if (columnName == "additiveName") {
              tempData["$assignedToAdditive.name$"] = {
                [Op.like]: "%" + request.body.searchString + "%",
              };
            }
            if (columnName == "enumber") {
              tempData["$assignedToAdditive.enumber$"] = {
                [Op.eq]: request.body.searchString,
              };
            }

            if (Object.keys(tempData).length) tempArSet.push(tempData);
          });

          if (tempArSet.length) {
            conditionCheck = true;
            additiveWhereCondition = { [Op.or]: tempArSet };
          }
        };

        let replacementCounts = await this.additivesReplacements.findAll({
          attributes: [
            ["additive_id", "additiveId"],
            [
              Sequelize.fn("COUNT", "additives_plant_replacements.additive_id"),
              "count",
            ],
          ],
          group: ["additives_plant_replacements.additive_id"],
        });
        replacementCounts = JSON.parse(JSON.stringify(replacementCounts));

        replacementCounts.forEach((element) => {
          replacementCountSet[element.additiveId] = element.count;
        });
      }

      if (Number.isInteger(request.body.userStatus)) {
        if (request.body.userStatus !== IS_ACTIVE_OR_INACTIVE) { //If Status is 2 is not to apply filter to display all Active and Inactive, 
          additiveWhereCondition.status = request.body.userStatus;
        }
      };

      if (Number.isInteger(request.body.foodCategory)) {
        additiveWhereCondition.food_category_id = request.body.foodCategory
      };

      if (!additiveId && Number.isInteger(request.body.assignedBy)) {
        additiveWhereCondition.created_by = request.body.assignedBy
      };

      if (Number.isInteger(request.body.workStatus)) {
        additiveWhereCondition.workStatus = request.body.workStatus;
      };

      if (Number.isInteger(request.body.function)) {
        additiveWhereCondition["$assignedToAdditive.functionality_id$"] = request.body.function;
      };

      if (Number.isInteger(request.body.assignedTo)) {
        additiveWhereCondition.assigned_to = request.body.assignedTo;
      };

      if (Number.isInteger(request.body.lastUpdatedBy)) {
        additiveWhereCondition.updated_by = request.body.lastUpdatedBy;
      };

      condition.offset = offset;
      condition.limit = limit;
      if (Object.keys(additiveWhereCondition).length || conditionCheck) {
        condition.where = additiveWhereCondition;
      };

      condition.order = [['updated_at', 'DESC']];

      let additiveAssineData
      let taskCount = 0;

      additiveAssineData = await this.additiveTaskAssignee.findAll(condition).catch(err => console.log(err));
      additiveAssineData = JSON.parse(JSON.stringify(additiveAssineData));

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;
      taskCount = await this.additiveTaskAssignee.count(condition);


      let userIds = [];
      additiveAssineData && additiveAssineData.length && additiveAssineData.forEach((dataSet) => {
        userIds.push(dataSet.taskUpdatedBy, dataSet.taskAssignedTo, dataSet.createdBy);
      });

      let usersDetail = await this.users.findAll({
        attributes: [
          "id",
          "first_name",
          "last_name",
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

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = taskCount;
      tempData.rowList = [];

      additiveAssineData && additiveAssineData.forEach(data => {
        let dataSet: { [k: string]: any } = {};

        dataSet.workStatus = {
          value: data.workStatus ? data.workStatus : 0,
          label: data.workStatusName ? data.workStatusName : ''
        };

        dataSet.userStatus = {
          value: data.userStatus ? data.userStatus : 0,
          label: data.userStatus == 1 ? 'Active' : 'Inactive'
        };

        dataSet.foodCategory = {
          value: data.foodCategoryId ? data.foodCategoryId : 0,
          label: data.foodCategory ? data.foodCategory : ''
        };

        dataSet.currentComment = {
          label: data.comment ? data.comment : '',
        };

        dataSet.assignedTo = {
          label: userObj[data.taskAssignedTo] ? userObj[data.taskAssignedTo].first_name + (userObj[data.taskAssignedTo].last_name
            ? " " + userObj[data.taskAssignedTo].last_name
            : "")
            : '',
          date: data.taskcreatedAt
            ? moment(data.taskcreatedAt).format("x")
            : data.taskcreatedAt,
          avatar:
            userObj[data.taskAssignedTo] && userObj[data.taskAssignedTo].avatar
              ? userObj[data.taskAssignedTo].avatar
              : '',
        };

        dataSet.additiveName = {
          value: data.additiveId ? data.additiveId : '',
          label: data.additiveName ? data.additiveName : ''
        };

        dataSet.enumber = {
          value: data.eNumber ? data.eNumber : '',
          label: data.eNumber ? data.eNumber : ''
        };

        dataSet.function = {
          value: data.functionalityId ? data.functionalityId : '',
          label: data.functionalityName ? data.functionalityName : ''
        };

        dataSet.plantReplacement = {
          value: replacementCountSet && replacementCountSet[data.additiveId]
            ? replacementCountSet[data.additiveId]
            : 0,
          label:
            replacementCountSet && (replacementCountSet[data.additiveId]
              ? replacementCountSet[data.additiveId]
              : 0) + "",
        };

        dataSet.lastUpdatedBy = {
          label: userObj[data.createdBy]
            ? userObj[data.createdBy].first_name +
            (userObj[data.createdBy].last_name
              ? " " + userObj[data.createdBy].last_name
              : "")
            : null,
          date: data.taskcreatedAt
            ? moment(data.taskcreatedAt).format("x")
            : data.taskcreatedAt,
          avatar:
            userObj[data.createdBy] &&
              userObj[data.createdBy].avatar
              ? userObj[data.createdBy].avatar
              : '',
        };

        tempData.rowList.push({
          id: additiveId ? data.assignmentId : data.additiveId,
          data: dataSet,
        })
      });

      return callback(false, "ADTIVE0089", tempData);

    } catch (error) {
      createLog(error, "assignTaskWithCategoryList", request.body, "additivesModel");

      return callback(true, error);
    }
  }

  public async getFoodAndProductcatFromReplacement(replacementIds, additiveId: number): Promise<any> {

    try {


      let returnSet = await this.additiveReplacementTags.findAll({
        attributes: [
          ["additives_plant_replacement_id", "additivePlantReplacementId"],
          ["food_category", "foodCategory"],
          ["product_category", "productCategory"],
          [Sequelize.col("additiveReplacementFood.name"), "foodcategoryName"],
          [Sequelize.col("additiveReplacementProduct.name"), "productcategoryName"]
        ],
        include: [
          {
            model: this.foodCategory,
            as: "additiveReplacementFood",
            attributes: [],
            required: false,
          },
          {
            model: this.productCategory,
            as: "additiveReplacementProduct",
            attributes: [],
            required: false,
          },
        ],
        where: {
          additives_plant_replacement_id: _.uniq(replacementIds),
          additive_id: additiveId
        },
        raw: true
      }).catch(err => console.log(err));

      return returnSet;

    } catch (error) {
      createLog(
        error,
        "getFoodAndProductcatFromReplacement",
        { replacementIds: replacementIds },
        "additivesModel"
      );
      return error;
    }
  };


  public async updateWorkStatusForAssignedWithCategories(request: Request, additiveAssignmentId: number, assignData, callback: Function): Promise<any> {
    try {

      let assignDataUpdate: { [k: string]: any } = {};
      let previous_workStatus = null;

      let additiveTaskAssigneeData = await this.additiveTaskAssignee.findOne({
        where: {
          id: additiveAssignmentId
        }
      }).catch(err => console.log(err));

      additiveTaskAssigneeData = JSON.parse(JSON.stringify(additiveTaskAssigneeData));

      if (assignData.comment !== '') {
        assignDataUpdate.comments = assignData.comment
      } else {
        assignDataUpdate.comments = "";
      };

      if (assignData.workStatus) {
        assignDataUpdate.assigned_to = additiveTaskAssigneeData.assigned_to
        if (assignData.workStatus == REWORK_PENDING_STATUS) {
          let assingeCurrentData = await this.additiveTaskAssignee.findOne({
            attribute: ["assigned_to", "workStatus", "food_category_id"],
            where: {
              additive_id: assignData.additiveId,
              food_category_id: additiveTaskAssigneeData.food_category_id,
              status: IS_INACTIVE
            },
            limit: 1,
            order: [["id", "DESC"]]
          }).catch(err => console.log(err));

          assingeCurrentData = JSON.parse(JSON.stringify(assingeCurrentData));
          if (assingeCurrentData) {
            assignDataUpdate.assigned_to = assingeCurrentData.assigned_to
          }
        }
        assignDataUpdate.workStatus = assignData.workStatus

      };

      if (!additiveTaskAssigneeData) return callback(true, 'ADTIVE0090');
      previous_workStatus = null;
      if (assignData.workStatus && assignData.workStatus != additiveTaskAssigneeData.workStatus) {
        await this.getPreAdditiveTaskAssignee(assignData.additiveId, additiveTaskAssigneeData.food_category_id, assignDataUpdate.workStatus, function (error: boolean, data: any) {
          if (!error) {
            previous_workStatus = data.workStatus;
          }
        });
        let insertData = {
          additive_id: assignData.additiveId,
          food_category_id: additiveTaskAssigneeData.food_category_id,
          assigned_to: assignDataUpdate.assigned_to,
          comments: assignDataUpdate.comments,
          workStatus: assignDataUpdate.workStatus,
          previous_workStatus: previous_workStatus,
          status: 1,
          created_by: request.headers.userId,
          updated_by: request.headers.userId
        };

        await this.additiveTaskAssignee.update({ 'status': 0 }, {
          where: {
            food_category_id: additiveTaskAssigneeData.food_category_id,
            additive_id: assignData.additiveId,
          },
        });
        await this.additiveTaskAssignee.create(insertData).catch(err => console.log(err));
      } else {
        await this.additiveTaskAssignee.update(assignDataUpdate, {
          where: {
            id: additiveAssignmentId,
            additive_id: assignData.additiveId
          }
        }).catch(err => console.log(err));
      }


      return callback(false, 'ADTIVE0091');
    } catch (error) {
      createLog(error, "updateWorkStatusForAssignedWithCategories", { additiveAssignmentId: additiveAssignmentId, workStatus: assignData.workStatus }, "additivesModel");
      return callback(true, error);
    }
  };


  public async getReplacementFiltersList(callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let productCategory = await this.productCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      productCategory = JSON.parse(JSON.stringify(productCategory));

      if (productCategory !== null) {
        filterOptionsMap.productCategory = { options: productCategory };
      }

      let foodCategory = await this.foodCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      foodCategory = JSON.parse(JSON.stringify(foodCategory));

      if (foodCategory !== null) {
        filterOptionsMap.foodCategory = { options: foodCategory };
      }

      let status = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      status = JSON.parse(JSON.stringify(status));

      if (status !== null) {
        filterOptionsMap.status = { options: status };
      }

      filterOptionsMap.replacementType = [
        {
          value: PRIMARY_REPLACEMENT_TYPE,
          label: PRIMARY_REPLACEMENT_TYPE_LABEL
        },
        {
          value: SECONDARY_REPLACEMENT_TYPE,
          label: SECONDARY_REPLACEMENT_TYPE_LABEL
        }
      ]

      return callback(check, { filterOptionsMap }, "ADTIVE0034");
    } catch (error) {
      console.log(error);
      createLog(error, "getReplacementFiltersList", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };


  private async getProductAndFoodCategoryIds(additiveId: number, request: Request): Promise<{ productCategoryIds: number[], foodCategoryIds: number[] }> {

    let productCategoryIds = request?.body?.productCategory !== undefined && request?.body?.productCategory !== null
      ? await this.additiveReplacementTags.findAll({
        attributes: [["additives_plant_replacement_id", "id"]],
        where: {
          additive_id: additiveId,
          product_category: request.body.productCategory,
        },
      }).then((productCategory) => productCategory.map((product) => product.id))
      : [];

    let foodCategoryIds = request?.body?.foodCategory !== undefined && request?.body?.foodCategory !== null
      ? await this.additiveReplacementTags.findAll({
        attributes: [["additives_plant_replacement_id", "id"]],
        where: {
          additive_id: additiveId,
          food_category: request.body.foodCategory,
        },
      }).then((foodCategory) => foodCategory.map((food) => food.id))
      : [];

    return { productCategoryIds, foodCategoryIds };
  };



  public async additiveAssignmentStatusChanges(userCondition, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let userWhereCondition: { [k: string]: any } = {};
      let createdAtWhere;
      let totalResultCount;

      const lastWeekStart = moment().subtract(1, 'weeks').startOf('week').format('YYYY-MM-DD 00:00:00');
      const lastWeekEnd = moment().subtract(1, 'weeks').endOf('week').format('YYYY-MM-DD 23:59:59');

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        createdAtWhere = Sequelize.literal(`(additives_tasks_assignee.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND additives_tasks_assignee.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
      } else {
        createdAtWhere = Sequelize.literal(`(additives_tasks_assignee.created_at >= '${lastWeekStart}' AND additives_tasks_assignee.created_at <= '${lastWeekEnd}')`)
      };

      userWhereCondition.previous_workStatus = userCondition.fromResearchStage;
      userWhereCondition.workStatus = userCondition.toResearchStage;
      //userWhereCondition.status = IS_ACTIVE;

      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      };

      condition.order = [["ReportingDate", "ASC"]];
      condition.group = ["ReportingDate", "reviewerId", "foodCategoryId", "additiveId"];

      condition.attributes = [
        ["id", "id"],
        ["assigned_to", "reviewerId"],
        ["additive_id", "additiveId"],
        ["food_category_id", "foodCategoryId"],
        ["workStatus", "workStatus"],
        ["previous_workStatus", "previousWorkStatus"],
        ["created_by", "assignedBy"],
        ["status", "status"],
        [Sequelize.literal('DATE_FORMAT(`additives_tasks_assignee`.`created_at`, "%Y-%m-%d")'), 'ReportingDate'],
        [Sequelize.col("foodCategory2.name"), "foodCategoryName"],
        [Sequelize.col("assignedToAdditive.name"), "additiveName"],
        [Sequelize.col("assignedToAdditive.functionality_id"), "functionalityId"],
        [Sequelize.col('assignedToAdditive->functionalities.name'), 'functionalityName'],
        [Sequelize.col('assigneeResearchStages.name'), 'workStatusName'],
        [Sequelize.col('assigneePreviousResearchStatus.name'), 'previousWorkStatusName'],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.last_name"), "")
          ),
          "name",
        ],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.last_name"), "")
          ),
          "assignedByName",
        ],
      ];

      condition.include = [
        {
          model: this.users,
          as: "assigneeUser",
          attributes: [],
          required: false,
        },
        {
          model: this.users,
          as: "assigneeCreatedBy",
          attributes: [],
          required: false,
        },
        {
          model: this.additives,
          as: "assignedToAdditive",
          attributes: [],
          required: false,
          include: [
            {
              model: this.functionalities,
              as: "functionalities",
              attributes: [],
              required: false,
            },
          ]
        },
        {
          model: this.foodCategory,
          as: "foodCategory2",
          attributes: [],
          required: false,
        },
        {
          model: this.researchStages,
          as: "assigneeResearchStages",
          attributes: [],
          required: false,
        },
        {
          model: this.researchStages,
          as: "assigneePreviousResearchStatus",
          attributes: [],
          required: false,
        },
      ];

      if (userWhereCondition && Object.keys(userWhereCondition).length) {
        condition.where = { [Op.and]: [userWhereCondition, createdAtWhere] };
      };

      let researchData = await this.additiveTaskAssignee.findAll(condition).catch(err => console.log(err));
      researchData = JSON.parse(JSON.stringify(researchData));

      if (researchData) {
        totalResultCount = researchData.length;
      };

      let responseSet = {
        totalResultCount: totalResultCount ? totalResultCount : 0,
        researchData: researchData
      };

      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(error, "additiveAssignmentStatusChanges", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };

  public async additiveStatusChanges(userCondition, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let userWhereCondition: { [k: string]: any } = {};
      let createdAtWhere;
      let totalResultCount;

      const lastWeekStart = moment().subtract(1, 'weeks').startOf('week').format('YYYY-MM-DD 00:00:00');
      const lastWeekEnd = moment().subtract(1, 'weeks').endOf('week').format('YYYY-MM-DD 23:59:59');

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        createdAtWhere = Sequelize.literal(`(date(JSON_EXTRACT(activity_log, "$.createdAt")) >= '${userCondition.startDate + ' ' + '00:00:00'}' AND date(JSON_EXTRACT(activity_log, "$.createdAt")) <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
      } else {
        createdAtWhere = Sequelize.literal(`(date(JSON_EXTRACT(activity_log, "$.createdAt")) >= '${lastWeekStart}' AND date(JSON_EXTRACT(activity_log, "$.createdAt")) <= '${lastWeekEnd}')`)
      };

      userWhereCondition.preWorkStatus = Sequelize.literal(`JSON_EXTRACT(activity_log, "$.oldStatus") = (${userCondition.fromResearchStage})`) ;
      userWhereCondition.toWorkStatus = Sequelize.literal(`JSON_EXTRACT(activity_log, "$.newStatus") IN (${userCondition.toResearchStage})`) ;
      //userWhereCondition.status = IS_ACTIVE;

      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      };

      condition.order = [["ReportingDate", "ASC"]];
      condition.group = ["ReportingDate", "reviewerId", "additiveId"];

      condition.attributes = [
        ["id", "id"],
        [Sequelize.literal('JSON_EXTRACT(activity_log, "$.taskAssignedTo")'), 'reviewerId'],
        ["additive_id", "additiveId"],
        [Sequelize.literal('JSON_EXTRACT(activity_log, "$.newStatus")'), 'workStatus'],
        [Sequelize.literal('JSON_EXTRACT(activity_log, "$.oldStatus")'), 'previousWorkStatus'],
        ["user_id", "assignedBy"],
        [Sequelize.literal('DATE_FORMAT(`additives_activity_logs`.`created_at`, "%Y-%m-%d")'), 'ReportingDate'],
        [Sequelize.col("assignedToAdditive.name"), "additiveName"],
        [Sequelize.col('assigneeResearchStages.name'), 'workStatusName'],
        [Sequelize.col('assigneePreviousResearchStatus.name'), 'previousWorkStatusName'],
        [Sequelize.col("assignedToAdditive->functionalities.id"), "functionalityId"],
        [Sequelize.col("assignedToAdditive->functionalities.name"), "functionalityName"],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.last_name"), "")
          ),
          "name",
        ],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.last_name"), "")
          ),
          "assignedByName",
        ],
      ];

      condition.include = [
        {
          model: this.users,
          as: "assigneeUser",
          attributes: [],
          required: false,
          on: [Sequelize.where(Sequelize.literal('JSON_EXTRACT(activity_log, "$.taskAssignedTo")'), "=", Sequelize.col("assigneeUser.id")) ]
        },
        {
          model: this.users,
          as: "assigneeCreatedBy",
          attributes: [],
          required: false,
        },
        {
          model: this.additives,
          as: "assignedToAdditive",
          attributes: [],
          required: false,
          include: [
            {
              model: this.functionalities,
              as: "functionalities",
              attributes: [],
              required: false,
            },
          ]
        },
        {
          model: this.researchStages,
          as: "assigneeResearchStages",
          attributes: [],
          required: false,
          on: [
            Sequelize.where(Sequelize.literal('JSON_EXTRACT(activity_log, "$.newStatus")'), "=", Sequelize.col("assigneeResearchStages.id"))
           ]
        },
        {
          model: this.researchStages,
          as: "assigneePreviousResearchStatus",
          attributes: [],
          required: false,
          on: [
            Sequelize.where(Sequelize.literal('JSON_EXTRACT(activity_log, "$.oldStatus")'), "=", Sequelize.col("assigneePreviousResearchStatus.id"))
           ]
        },
      ];

      if (userWhereCondition && Object.keys(userWhereCondition).length) {
        condition.where = { [Op.and]: [userWhereCondition, createdAtWhere] };
      };

      let researchData = await this.additivesActivityLog.findAll(condition).catch(err => console.log(err));
      researchData = JSON.parse(JSON.stringify(researchData));

      if (researchData) {
        totalResultCount = researchData.length;
      };

      let responseSet = {
        totalResultCount: totalResultCount ? totalResultCount : 0,
        researchData: researchData
      };

      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(error, "additiveAssignmentStatusChanges", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };

  public async getResearchPendingToQualityReviewData(userCondition, callback: Function): Promise<any> {
    try {
      let condition: { [k: string]: any } = {};
      let userWhereCondition: { [k: string]: any } = {};
      let createdAtWhere;

      const lastWeekStart = moment().subtract(1, 'weeks').startOf('week').format('YYYY:MM:DD 00:00:00');
      const lastWeekEnd = moment().subtract(1, 'weeks').endOf('week').format('YYYY:MM:DD : 23:59:59');

      if (userCondition && userCondition.startDate && userCondition.endDate) {
        createdAtWhere = Sequelize.literal(`(additives_tasks_assignee.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND additives_tasks_assignee.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
      } else {
        createdAtWhere = Sequelize.literal(`(additives_tasks_assignee.created_at >= '${lastWeekStart}' AND additives_tasks_assignee.created_at <= '${lastWeekEnd}')`)
      };

      if (userCondition && userCondition.limit) {
        condition.limit = userCondition.limit;
      };

      if (userCondition && userCondition.offset) {
        condition.offset = userCondition.offset;
      };

      userWhereCondition.previous_workStatus = RESEARCH_PENDING;
      userWhereCondition.workStatus = QUALITY_REVIEW_PENDING;
      //userWhereCondition.status = IS_ACTIVE;
      condition.order = [["reportingDate", "DESC"]]

      condition.group = ["reportingDate", "userId", "foodCategoryId", "additiveId"];

      condition.attributes = [
        ["id", "id"],
        ["additive_id", "additiveId"],
        ["assigned_to", "userId"],
        ["food_category_id", "foodCategoryId"],
        [Sequelize.literal('DATE_FORMAT(`additives_tasks_assignee`.`created_at`, "%Y-%m-%d")'), 'reportingDate'],
        ["created_by", "createdById"],
        [Sequelize.col("assignedToAdditive.name"), "additiveName"],
        [Sequelize.col("foodCategory2.name"), "foodCategoryName"],
        [Sequelize.col("assignedToAdditive->functionalities.id"), "functionalityId"],
        [Sequelize.col("assignedToAdditive->functionalities.name"), "functionalityName"],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeUser.last_name"), "")
          ),
          "name",
        ],
        [
          Sequelize.fn(
            "CONCAT",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.first_name"), ""),
            " ",
            Sequelize.fn("COALESCE", Sequelize.col("assigneeCreatedBy.last_name"), "")
          ),
          "createdByName",
        ],
      ];

      condition.include = [
        {
          model: this.users,
          as: "assigneeUser",
          attributes: [],
          required: false,
        },
        {
          model: this.users,
          as: "assigneeCreatedBy",
          attributes: [],
          required: false,
        },
        {
          model: this.additives,
          as: "assignedToAdditive",
          attributes: [],
          required: false,
          include: [
            {
              model: this.functionalities,
              as: "functionalities",
              attributes: [],
              required: false,
            },
          ]
        },
        {
          model: this.foodCategory,
          as: "foodCategory2",
          attributes: [],
          required: false,
        },
      ];

      condition.where = { [Op.and]: [userWhereCondition, createdAtWhere] };

      let additiveData = await this.additiveTaskAssignee.findAll(condition).catch(error => console.log(error));
      additiveData = JSON.parse(JSON.stringify(additiveData));

      let additiveIds = additiveData && additiveData.map(data => data.additiveId);
      let userIds = additiveData && additiveData.map(data => data.userId);
      let foodCategoryIds = additiveData && additiveData.map(data => data.foodCategoryId);

      foodCategoryIds = _.uniq(foodCategoryIds);
      userIds = _.uniq(userIds);

      let replacementData;

      if (additiveIds.length) {
        replacementData = await this.additivesReplacements.findAll({
          attributes: [
            ["additive_id", "additiveId"],
            ["replacement_type", "replacementType"],
            ["created_at", "createdAt"],
            [Sequelize.literal('DATE_FORMAT(`additives_plant_replacements`.`created_at`, "%Y-%m-%d")'), 'createdAtReplacement'],
          ],
          include: [
            {
              model: this.additiveReplacementTags,
              as: "additiveReplacementFoodCategory",
              attributes: [
                ["food_category", "foodCategory"],
                ["created_by", "createdBy"],
                ["created_at", "createdAt"],
              ],
              required: true,
              where: {
                [Op.and]: [
                  {
                    additive_id: additiveIds,
                    food_category: foodCategoryIds,
                  },
                  Sequelize.literal(`(additiveReplacementFoodCategory.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND additiveReplacementFoodCategory.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
                ]

                // created_at: userWhereCondition.created_at
              },
            },
          ],
          where: {
            [Op.and]: [{
              [Op.or]: {
                created_by: userIds,
                updated_by: userIds
              },
              additive_id: additiveIds,
            },
            Sequelize.literal(`(additives_plant_replacements.created_at >= '${userCondition.startDate + ' ' + '00:00:00'}' AND additives_plant_replacements.created_at <= '${userCondition.endDate + ' ' + '23:59:59'}')`)
            ]
            //created_at: userWhereCondition.created_at
          },
          //group: ["additiveReplacementFoodCategory.food_category"]
        });

        replacementData = JSON.parse(JSON.stringify(replacementData));

      };

      additiveData && additiveData.map(data => {

        let secondaryCount = 0;
        let primaryCount = 0;
        const datetime = data.reportingDate;

        replacementData && replacementData.length && replacementData.map((replacementData) => {

          let foodIndex = replacementData.additiveReplacementFoodCategory.length && replacementData.additiveReplacementFoodCategory.findIndex((category: any) => category.foodCategory == data.foodCategoryId);
          let userIndex = replacementData.additiveReplacementFoodCategory.length && replacementData.additiveReplacementFoodCategory.findIndex((category: any) => category.createdBy == data.userId);

          if (replacementData.additiveId == data.additiveId
            && replacementData.replacementType == SECONDARY_REPLACEMENT_TYPE // condition to match data with same food category, userid and is required time
            && data.reportingDate <= replacementData.createdAtReplacement
            && replacementData.createdAtReplacement <= userCondition.endDate
          ) {
            if (Number.isInteger(foodIndex) && Number.isInteger(userIndex) && foodIndex > -1 && userIndex > -1) {
              secondaryCount++
            }
          }
          if (replacementData.additiveId == data.additiveId
            && replacementData.replacementType == PRIMARY_REPLACEMENT_TYPE
            && data.reportingDate <= replacementData.createdAtReplacement
            && replacementData.createdAtReplacement <= userCondition.endDate
          ) {
            if (Number.isInteger(foodIndex) && Number.isInteger(userIndex) && foodIndex > -1 && userIndex > -1) {
              primaryCount++
            }
          }
        });
        data.secondaryCount = secondaryCount;
        data.primaryCount = primaryCount;
      });


      let totalResultCount;

      if (userCondition) {
        delete condition.attributes;
        delete condition.include;
        //condition.group = ["additive_id"]; // Delete this after test
        delete condition.group;
        delete condition.order;

        if (userWhereCondition.offset) delete condition.offset;
        if (userWhereCondition.limit) delete condition.limit;

        totalResultCount = await this.additiveTaskAssignee.count(condition).catch(err => console.log(err))
      };

      let responseSet = {
        totalResultCount: totalResultCount ? totalResultCount : 0,
        additiveData: additiveData
      };

      return callback(false, responseSet);
    } catch (error) {
      console.log(error);
      createLog(error, "getResearchCompleteReportData", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };


  public async additiveAssignmentFilterList(userId: number, callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let foodCategory = await this.foodCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      foodCategory = JSON.parse(JSON.stringify(foodCategory));

      if (foodCategory !== null) {
        filterOptionsMap.foodCategory = { options: foodCategory };
      };

      filterOptionsMap.userStatus = { options: STATUS_OPTION };

      let workStatus = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      workStatus = JSON.parse(JSON.stringify(workStatus));

      if (workStatus !== null) {
        filterOptionsMap.workStatus = { options: workStatus };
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
          if (user.value == userId) {
            user.default = true;
          }
        });
        filterOptionsMap.assignedBy = { options: userData };
        filterOptionsMap.assignedTo = { options: userData };
        filterOptionsMap.lastUpdatedBy = { options: userData };
      };

      let functionalities = await this.functionalities.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      functionalities = JSON.parse(JSON.stringify(functionalities));

      if (functionalities !== null) {
        filterOptionsMap.function = { options: functionalities };
      }

      return callback(check, { filterOptionsMap }, "ADTIVE0034");
    } catch (error) {
      console.log(error);
      createLog(error, "additiveAssignmentFilterList", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };


  public async addAdditivesSampleSheet(additiveId: any, files: Array<any>, callback: Function): Promise<any> {
    try {
      let error = false;

      let addedFiles = await this.additiveUploadSheets.bulkCreate(files);

      if (!addedFiles) {
        return callback(error, "GEN0014");
      }
      return callback(error, "ADTIVE0094", addedFiles);

    } catch (error) {
      console.log(error)
      createLog(error, "addAdditivesSampleSheet",
        {
          additiveId: additiveId,
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  };

  private getPropertyMappingObject(propertyType: string) {

    if (propertyType == PHYSICO_CHEMICAL_LABEL) {
      return PHYSICO_CHEMICAL;
    };
    if (propertyType == ORGANOLEPTIC_LABEL) {
      return ORGANOLEPTIC;
    }
    if (propertyType == SUSTAINABILITY_LABEL) {
      return SUSTAINABILITY;
    }
    if (propertyType == ANIMAL_USE_HEALTH_LABEL) {
      return ANIMAL_USE_HEALTH;
    }
    if (propertyType == ULTRA_PROCESSED_HEALTH_LABEL) {
      return ULTRA_PROCESSED_HEALTH
    }
    if (propertyType == ANIMAL_INGREDIENT_LABEL) {
      return ANIMAL_INGREDIENT
    }
    if (propertyType == ULTRA_INGREDIENT_LABEL) {
      return ULTRA_INGREDIENT
    }
    if (propertyType == ADDITIVE_DETAIL_LABEL) {
      return ADDITIVE_DETAIL
    }
  };


  public async deleteAdditiveSheets(sheetId: number, callback: Function): Promise<any> {
    try {

      let validateFile = await this.additiveUploadSheets.findOne({
        where: {
          id: sheetId,
          status: IS_ACTIVE,
        }
      });

      validateFile = JSON.parse(JSON.stringify(validateFile));
      if (!validateFile) return callback(true, "GEN0021");

      await this.additiveUploadSheets.destroy({
        where: {
          id: sheetId,
          status: IS_ACTIVE,
        }
      });

      return callback(false, "ADTIVE0099");

    } catch (error) {
      console.log(error)
      createLog(error, "deleteAdditiveSheets",
        {
          sheetId: sheetId
        },
        "additivesModel"
      );
      return callback(true, null, "GEN0004");
    }
  };


  public async getAdditiveTypeCount(additiveType: String, callback: Function): Promise<any> {
    try {

      let condition: { [k: string]: any } = {};
      let additiveWhereCondition: { [k: string]: any } = {};

      condition.attributes = [
        ["status", "statusId"],
        [Sequelize.col("researchStages.name"), "statusName"],
        [Sequelize.fn("COUNT", "additives.id"), "count"]
      ];

      condition.include = [
        {
          model: this.researchStages,
          as: "researchStages",
          attributes: [],
          required: true,
        },
      ];

      condition.group = ["additives.status"];

      if (additiveType && additiveType == "ultra-processed") {
        additiveWhereCondition.is_ultraprocessed = 1;
      };

      if (additiveType && additiveType == "animal-based") {
        additiveWhereCondition.is_animal_based = 1;
      };

      if (Object.keys(additiveWhereCondition).length) {
        condition.where = additiveWhereCondition;
      }

      let additivesCount = await this.additives.findAll(condition);
      const totalCount = await this.additives.count();

      additivesCount = JSON.parse(JSON.stringify(additivesCount));

      additivesCount.forEach((data) => {
        data.percentage = ((data.count / totalCount) * 100).toFixed(2);
      });

      return callback(false, additivesCount, "ADTIVE0026");
    } catch (error) {
      console.log(error);
      createLog(error, "getAdditiveTypeCount", null, "additivesModel");

      return callback(true, null, "GEN0004");
    }
  };

  public async getAnimalUltraFiltersList(userId: number, additiveType: string, callback: Function): Promise<any> {
    try {
      let check = false;
      let filterOptionsMap: { [k: string]: any } = {};

      let productCategory = await this.productCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      productCategory = JSON.parse(JSON.stringify(productCategory));

      if (productCategory !== null) {
        filterOptionsMap.productCategory = { options: productCategory };
      }

      let foodCategory = await this.foodCategory.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      foodCategory = JSON.parse(JSON.stringify(foodCategory));

      if (foodCategory !== null) {
        filterOptionsMap.foodCategory = { options: foodCategory };
      }

      let functionalities = await this.functionalities.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      functionalities = JSON.parse(JSON.stringify(functionalities));

      if (functionalities !== null) {
        filterOptionsMap.function = { options: functionalities };
      }

      let status = await this.researchStages.findAll({
        attributes: [
          ["id", "value"],
          ["name", "label"],
        ],
        where: { status: 1 },
      });

      status = JSON.parse(JSON.stringify(status));

      if (status !== null) {
        filterOptionsMap.currentStatus = { options: status };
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
          if (user.value == userId) {
            user.default = true;
          }
        });
        filterOptionsMap.assignedTo = { options: userData };
        filterOptionsMap.lastUpdatedBy = { options: userData };
        filterOptionsMap.foodCategoryAssignedTo = { options: userData };
      }

      if (status !== null) {
        filterOptionsMap.categoryStatus = { options: status };
      };


      return callback(check, { filterOptionsMap }, "ADTIVE0034");
    } catch (error) {
      console.log(error);
      createLog(error, "getAnimalFiltersList", null, "additivesModel");

      return callback(true, null, "GEN0007");
    }
  };

  public async extractionLinkToAdditive(additiveId: Number, plantExtractionId: number, unlinkPreparation: Boolean, callback: Function): Promise<any> {
    try {
      let check = false;
      let code = "";
      console.log(unlinkPreparation,'unlinkPreparation')
      if (unlinkPreparation) {
        plantExtractionId = null;
        code = "ADTIVE0107";
      } else {

        await plantsModel.plantExtractionIsExist(plantExtractionId, function (err, data) {
          if (!err) {
            code = "PLANT0051";
            check = true;
          } else {
            code = "ADTIVE0104";
          }

        }).catch(error => console.log(error));
      }
      if (check) {
        return callback(check, code);
      }

      await this.additives.update({
        plant_extraction_id: plantExtractionId
      }, {
        where: {
          id: additiveId
        }
      }).catch((error: any) => {
        check = true;
        console.log(error);
      });

      return callback(check, code);
    } catch (error) {
      console.log(error);
      createLog(error, "extractionLinkToAdditive", null, "additivesModel");
  
      return callback(true, null, "GEN0007");
    }
  };
  

  public async getPlantExtractionByAdditiveId(
    extractionId: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;

      let plantData = await this.plantsExtraction.findOne({
        attributes: [
          ["id", "preparationId"],
          ["plant_id", "plantId"],
          ["preparation", "preparation"],
          [Sequelize.col("plantForms.name"), "plantForm"],
          [Sequelize.col("subParts.name"), "plantSubPart"],
          [Sequelize.col("plantsParts.name"), "plantPart"],
          [Sequelize.col("plants.name"), "plantName"],
          [Sequelize.col("plantsImages1.file_path"), "plantImage"],
        ],
        include: [
          {
            model: this.forms,
            as: "plantForms",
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
        where: {
          status: IS_ACTIVE,
          id: extractionId
        },
      }).catch(error => console.log(error));

      plantData = JSON.parse(JSON.stringify(plantData));

      let responseSet: { [k: string]: any } = {};

      responseSet.preparationId = extractionId;
      responseSet.plantId = plantData?.plantId ? plantData.plantId : '';
      responseSet.plantName = plantData?.plantName ? plantData.plantName : '';
      responseSet.plantForm = plantData?.plantForm ? plantData.plantForm : '';
      responseSet.plantSubPart = plantData?.plantSubPart ? plantData.plantSubPart : '';
      responseSet.plantPart = plantData?.plantPart ? plantData.plantPart : '';
      responseSet.preparation = plantData?.preparation ? plantData.preparation : '';
      responseSet.plantImage = plantData?.plantImage ? plantData?.plantImage : '';

      return callback(check, "ADTIVE0105", responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getPlantExtractionByAdditiveId",
        { extractionId: extractionId },
        "additivesModel"
      );
      return callback(true, "GEN0007", null);
    }
  };
}

export default new Additives();
