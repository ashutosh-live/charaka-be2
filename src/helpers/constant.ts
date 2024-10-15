// constants.js

export const REWORK_PENDING_STATUS = 9
export const COMPLETED_STATUS = 8

export const PRIMARY_REPLACEMENT_TYPE = 1
export const SECONDARY_REPLACEMENT_TYPE = 2
export const PRIMARY_REPLACEMENT_TYPE_LABEL = "Primary"
export const SECONDARY_REPLACEMENT_TYPE_LABEL = "Secondary"
export const IS_ACTIVE = 1
export const IS_INACTIVE = 0
export const IS_ACTIVE_OR_INACTIVE = 2

export const STATUS_OPTION = [
    {
        "value": 1,
        "label": "Active"
    },
    {
        "value": 0,
        "label": "Inactive"
    },
    {
        "value": 2,
        "label": "All"
    }
];

export const IS_ULTRAPROCESSED = [
    {
        "value": 1,
        "label": "Yes"
    },
    {
        "value": 0,
        "label": "No"
    }
];

export const IS_ANIMAL_BASED = [
    {
        "value": 1,
        "label": "Yes"
    },
    {
        "value": 0,
        "label": "No"
    }
];

export const PLANT_ACTIVITY_LOG_REPORT = "logReport"
export const ENERGY_DRINK_REPORT = "energyDrink"
export const FORMULATION_REPORT = "formulationReport"
export const ADDITIVE_ASSIGNMENT_STATUS_CHANGES = "additive-assignment-status-change"
export const ADDITIVE_STATUS_CHANGES = "additive-status-change"
export const RESEARCH_PENDING_TO_QUALITY_REVIEW_PENDING_REPORT = "research-pending-to-quality-review-pending"
export const ADMIN_REPORT = "admin_report"


export const QUALITY_REVIEW_PENDING = 4
export const QUALITY_REVIEW_COMPLETE = 5
export const RESEARCH_PENDING = 2

export const FORMULATION_RESULT_REPORT = "formulationResult";

export const ADDITIVE_DETAIL_LABEL = "additiveDetail";
export const PHYSICO_CHEMICAL_LABEL = "physicoChemical";
export const ORGANOLEPTIC_LABEL = "organoleptic";
export const SUSTAINABILITY_LABEL = "sustainability";
export const ANIMAL_USE_HEALTH_LABEL = "animalUseHealth";
export const ULTRA_PROCESSED_HEALTH_LABEL = "ultraProcessedHealth";
export const ANIMAL_INGREDIENT_LABEL = "animalIngredient";
export const ULTRA_INGREDIENT_LABEL = "ultraIngredient";
export const ADDITIVE_DETAIL_PROPERTY = "additiveProperty"

export const IS_ANIMAL_BASED_UPLOAD = 1;
export const IS_ULTRA_BASED_UPLOAD = 2;
export const ADDITIVE_FILE_PATH = '/additiveSheet/files/'


export const CREDIT = 'credit';
export const DEBIT = 'debit';
