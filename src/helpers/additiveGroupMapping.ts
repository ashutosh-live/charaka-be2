import {
  ADDITIVE_DETAIL_LABEL, PHYSICO_CHEMICAL_LABEL,
  ORGANOLEPTIC_LABEL, SUSTAINABILITY_LABEL, ANIMAL_USE_HEALTH_LABEL, ULTRA_PROCESSED_HEALTH_LABEL,
  ANIMAL_INGREDIENT_LABEL, ULTRA_INGREDIENT_LABEL, ADDITIVE_DETAIL_PROPERTY
} from "../helpers/constant"


export const REPLACEMENT_FUNCTIONALITY_PROPERTIES = [
  {
    ID: 'emulsionAbility',
    Functionality: [211],
    FunctionalityName: ['emulsifier'],
    DbName: 'emulsion_ability',
    Label: 'Emulsion Ability',
    Type: 'decimalNegativePositive',
    Unit: '%',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'emulsionStability',
    Functionality: [211, 214],
    FunctionalityName: ['emulsifier', 'stabilizer'],
    DbName: 'emulsion_stability',
    Label: 'Emulsion Stability',
    Type: 'decimalNegativePositive',
    Unit: '%',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'waterHoldingCapacity',
    Functionality: [214, 217, 220],
    FunctionalityName: ['stabilizer', 'thickener', 'bulking agent'],
    DbName: 'water_holding_capacity',
    Label: 'Water Holding Capacity',
    Type: 'decimalNegativePositive',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'ph',
    Functionality: [211, 214, 215, 223, 213, 228, 236, 218],
    FunctionalityName: [
      'emulsifier',
      'stabilizer',
      'antioxidant',
      'acidity regulator',
      'sweetener',
      'humectant',
      'color',
      'flavour enhancer',
    ],
    DbName: 'ph_maximum_concentration',
    Label: 'pH',
    Type: 'decimalNegativePositive',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'hlb',
    Functionality: [211],
    FunctionalityName: ['emulsifier'],
    DbName: 'hlb',
    Label: 'HLB',
    Type: 'number',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'freezingPoint',
    Functionality: [211, 214, 215, 223, 217, 220, 213],
    FunctionalityName: [
      'emulsifier',
      'stabilizer',
      'antioxidant',
      'acidity regulator',
      'thickener',
      'bulking agent',
      'sweetener',
    ],
    DbName: 'melting_freezing_point',
    Label: 'Freezing Point',
    Type: 'decimalNegativePositive',
    Unit: 'Degree C',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'zetaPotential',
    Functionality: [211],
    FunctionalityName: ['emulsifier'],
    DbName: 'zeta_potential',
    Label: 'Zeta Potential',
    Type: 'decimalNegativePositive',
    Unit: 'mV',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'titrableAcidity',
    Functionality: [223],
    FunctionalityName: ['acidity regulator'],
    DbName: 'titrable_acidity',
    Label: 'Titrable acidity',
    Type: 'text',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'antioxidantActivity',
    Functionality: [215],
    FunctionalityName: ['antioxidant'],
    DbName: 'antioxidant_acitivity',
    Label: 'Antioxidant activity',
    Type: 'text',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'viscosity',
    Functionality: [217, 220],
    FunctionalityName: ['thickener', 'bulking agent'],
    DbName: 'viscosity',
    Label: 'Viscosity',
    Type: 'decimalNegativePositive',
    Unit: 'Cp/mPa.s',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'oilHoldingCapacity',
    Functionality: [217],
    FunctionalityName: ['thickener'],
    DbName: 'oil_holding_capacity',
    Label: 'OHC',
    Type: 'decimalNegativePositive',
    Unit: '%',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'relativeSweetness',
    Functionality: [213],
    FunctionalityName: ['sweetener'],
    DbName: 'relative_sweetness',
    Label: 'Relative Sweetness',
    Type: 'decimalNegativePositive',
    Unit: 'DE',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'glycemicIndex',
    Functionality: [213],
    FunctionalityName: ['sweetener'],
    DbName: 'glycemic_index',
    Label: 'Glycemic Index',
    Type: 'decimalNegativePositive',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
  {
    ID: 'moisture',
    Functionality: [228, 236, 218],
    FunctionalityName: ['humectant', 'color', 'flavour enhancer'],
    DbName: 'moisture',
    Label: 'Moisture Content',
    Type: 'text',
    Unit: '',
    ReadOnly: false,
    Required: false,
  },
];



export const SUSTAINABILITY = [
  {
    dbName: "carbon_foot_print",
    propertyName: "carbonFootPrint",
    dbTabel: SUSTAINABILITY_LABEL
  },
  {
    dbName: "additional_comments",
    propertyName: "additionalComments",
    dbTabel: SUSTAINABILITY_LABEL
  },
  {
    dbName: "energy_consumptions",
    propertyName: "energyConsumptions",
    dbTabel: SUSTAINABILITY_LABEL
  },
  {
    dbName: "water_consumptions",
    propertyName: "waterConsumptions",
    dbTabel: SUSTAINABILITY_LABEL
  },
  {
    dbName: "land_consumptions",
    propertyName: "landConsumptions",
    dbTabel: SUSTAINABILITY_LABEL
  }
];

export const ANIMAL_USE_HEALTH = [
  {
    dbName: "food_uses",
    propertyName: "foodUses",
    dbTabel: ANIMAL_USE_HEALTH_LABEL
  },
  {
    dbName: "other_uses",
    propertyName: "otherUses",
    dbTabel: ANIMAL_USE_HEALTH_LABEL
  },
  {
    dbName: "health_impact",
    propertyName: "healthImpact",
    dbTabel: ANIMAL_USE_HEALTH_LABEL
  }
];

export const ULTRA_PROCESSED_HEALTH = [
  {
    dbName: "no_of_prosess_steps",
    propertyName: "noOfProsessSteps",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "temperature",
    propertyName: "temperature",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "pressure",
    propertyName: "pressure",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "chemical_residues_name",
    propertyName: "chemicalResiduesName",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "chemical_residues_amount",
    propertyName: "chemicalResiduesAmount",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "nutrition_before_processing",
    propertyName: "nutritionBeforeProcessing",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "nutrition_after_processing",
    propertyName: "nutritionAfterProcessing",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "food_uses",
    propertyName: "foodUses",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "other_uses",
    propertyName: "otherUses",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
  {
    dbName: "health_impact",
    propertyName: "healthImpact",
    dbTabel: ULTRA_PROCESSED_HEALTH_LABEL
  },
];


export const ADDITIVE_DETAIL = [
  {
    dbName: "name",
    propertyName: "additiveName",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "description",
    propertyName: "description",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "enumber",
    propertyName: "eNumber",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "max_level",
    propertyName: "maxLevel",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "remarks",
    propertyName: "remarks",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "comments",
    propertyName: "comments",
    dbTabel: ADDITIVE_DETAIL_LABEL
  }
];

export const ULTRA_INGREDIENT = [
  {
    dbName: "description",
    propertyName: "description",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "ultra_references",
    propertyName: "ultraReferences",
    dbTabel: ADDITIVE_DETAIL_PROPERTY
  },
];

export const ANIMAL_INGREDIENT = [
  {
    dbName: "description",
    propertyName: "description",
    dbTabel: ADDITIVE_DETAIL_LABEL
  },
  {
    dbName: "animal_references",
    propertyName: "animalReferences",
    dbTabel: ADDITIVE_DETAIL_PROPERTY
  },
  {
    dbName: "animal_origin",
    propertyName: "animalOrigin",
    dbTabel: ADDITIVE_DETAIL_PROPERTY
  }
];

export const ORGANOLEPTIC = [
  {
    dbName: "form_shape_size",
    propertyName: "formShapeSize",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "taste_purge_trap",
    propertyName: "tastePurgeTrap",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "juiciness",
    propertyName: "juiciness",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "greasiness",
    propertyName: "greasiness",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "texture",
    propertyName: "texture",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "hardness",
    propertyName: "hardness",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "plasticity",
    propertyName: "plasticity",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "elasticity",
    propertyName: "elasticity",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "smell",
    propertyName: "smell",
    dbTabel: ORGANOLEPTIC_LABEL
  },
  {
    dbName: "color_appearance",
    propertyName: "colorAppearance",
    dbTabel: ORGANOLEPTIC_LABEL
  },
];

export const PHYSICO_CHEMICAL = [
  {
    dbName: "melting_freezing_point",
    propertyName: "meltingFreezingPoint",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "boiling_point",
    propertyName: "boilingPoint",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "pka",
    propertyName: "pka",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "ph_maximum_concentration",
    propertyName: "phMaximumConcentration",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "moisture",
    propertyName: "moisture",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "coefficent_of_expansion",
    propertyName: "coefficentOfExpansion",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "porosity",
    propertyName: "porosity",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "density",
    propertyName: "density",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "flammability",
    propertyName: "flammability",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "thermal_stability",
    propertyName: "thermalStability",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "viscosity",
    propertyName: "viscosity",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "gelification_emulsification",
    propertyName: "gelificationEmulsification",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "crystallization",
    propertyName: "crystallization",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "adhesive_strength",
    propertyName: "adhesiveStrength",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "cohesive_strength",
    propertyName: "cohesiveStrength",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "leavening_power",
    propertyName: "leaveningPower",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "mic_mlc_microbial",
    propertyName: "micMlcMicrobial",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "oxidation",
    propertyName: "oxidation",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "compressive_strength",
    propertyName: "compressiveStrength",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "tensile_strength",
    propertyName: "tensileStrength",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "shear_resistance",
    propertyName: "shearResistance",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "relative_sweetness",
    propertyName: "relativeSweetness",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "glycemic_index",
    propertyName: "glycemicIndex",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "zeta_potential",
    propertyName: "zetaPotential",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "hlb",
    propertyName: "HLB",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "emulsion_ability",
    propertyName: "emulsionAbility",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "emulsion_stability",
    propertyName: "emulsionStability",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "titrable_acidity",
    propertyName: "titrableAcidity",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "water_holding_capacity",
    propertyName: "waterHoldingCapacity",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "oil_holding_capacity",
    propertyName: "oilHoldingCapacity",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  },
  {
    dbName: "others",
    propertyName: "others",
    dbTabel: PHYSICO_CHEMICAL_LABEL
  }
];