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
      propertyName: "carbonFootPrint"
  },
  {
      dbName: "additional_comments",
      propertyName: "additionalComments"
  },
  {
      dbName: "energy_consumptions",
      propertyName: "energyConsumptions"
  },
  {
      dbName: "water_consumptions",
      propertyName: "waterConsumptions"
  },
  {
      dbName: "land_consumptions",
      propertyName: "landConsumptions"
  }
];

export const ANIMAL_USE_HEALTH = [
  {
      dbName: "food_uses",
      propertyName: "foodUses"
  },
  {
      dbName: "other_uses",
      propertyName: "otherUses"
  },
  {
      dbName: "health_impact",
      propertyName: "healthImpact"
  }
];

export const ULTRA_PROCESSED_HEALTH = [
  {
      dbName: "no_of_prosess_steps",
      propertyName: "noOfProsessSteps"
  },
  {
      dbName: "temperature",
      propertyName: "temperature"
  },
  {
      dbName: "pressure",
      propertyName: "pressure"
  },
  {
      dbName: "chemical_residues_name",
      propertyName: "chemicalResiduesName"
  },
  {
      dbName: "chemical_residues_amount",
      propertyName: "chemicalResiduesAmount"
  },
  {
      dbName: "nutrition_before_processing",
      propertyName: "nutritionBeforeProcessing"
  },
  {
      dbName: "nutrition_after_processing",
      propertyName: "nutritionAfterProcessing"
  },
  {
      dbName: "food_uses",
      propertyName: "foodUses"
  },
  {
      dbName: "other_uses",
      propertyName: "otherUses"
  },
  {
      dbName: "health_impact",
    propertyName: "healthImpact"
  },
];


export const ADDITIVE_DETAIL = [
  {
    dbName: "name",
    propertyName: "name"
  },
  {
    dbName: "description",
    propertyName: "description"
  },
  {
    dbName: "enumber",
    propertyName: "enumber"
  },
  {
    dbName: "max_level",
    propertyName: "maxLevel"
  },
  {
    dbName: "remarks",
    propertyName: "remarks"
  },
  {
    dbName: "references",
    propertyName: "references"
  },
  {
    dbName: "animal_origin",
    propertyName: "animalOrigin"
  },
  {
    dbName: "comments",
    propertyName: "comments"
  }
];

export const ORGANOLEPTIC = [
  {
      dbName: "form_shape_size",
      propertyName: "formShapeSize"
  },
  {
      dbName: "taste_purge_trap",
      propertyName: "tastePurgeTrap"
  },
  {
      dbName: "juiciness",
      propertyName: "juiciness"
  },
  {
      dbName: "greasiness",
      propertyName: "greasiness"
  },
  {
      dbName: "texture",
      propertyName: "texture"
  },
  {
      dbName: "hardness",
      propertyName: "hardness"
  },
  {
      dbName: "plasticity",
      propertyName: "plasticity"
  },
  {
      dbName: "elasticity",
      propertyName: "elasticity"
  },
  {
      dbName: "smell",
      propertyName: "smell"
  },
  {
      dbName: "color_appearance",
      propertyName: "colorAppearance"
  },
];

export const PHYSICO_CHEMICAL = [
  {
      dbName: "melting_freezing_point",
      propertyName: "meltingFreezingPoint"
  },
  {
      dbName: "boiling_point",
      propertyName: "boilingPoint"
  },
  {
      dbName: "pka",
      propertyName: "PKA"
  },
  {
      dbName: "ph_maximum_concentration",
      propertyName: "phMaximumConcentration"
  },
  {
      dbName: "moisture",
      propertyName: "moisture"
  },
  {
      dbName: "coefficent_of_expansion",
      propertyName: "coefficentOfExpansion"
  },
  {
      dbName: "porosity",
      propertyName: "porosity"
  },
  {
      dbName: "density",
      propertyName: "density"
  },
  {
      dbName: "flammability",
      propertyName: "flammability"
  },
  {
      dbName: "thermal_stability",
      propertyName: "thermalStability"
  },
  {
      dbName: "viscosity",
      propertyName: "viscosity"
  },
  {
      dbName: "gelification_emulsification",
      propertyName: "gelificationEmulsification"
  },
  {
      dbName: "crystallization",
      propertyName: "crystallization"
  },
  {
      dbName: "adhesive_strength",
      propertyName: "adhesiveStrength"
  },
  {
      dbName: "cohesive_strength",
      propertyName: "cohesiveStrength"
  },
  {
      dbName: "leavening_power",
      propertyName: "leaveningPower"
  },
  {
      dbName: "mic_mlc_microbial",
      propertyName: "micMlcMicrobial"
  },
  {
      dbName: "oxidation",
      propertyName: "oxidation"
  },
  {
      dbName: "compressive_strength",
      propertyName: "compressiveStrength"
  },
  {
      dbName: "tensile_strength",
      propertyName: "tensileStrength"
  },
  {
      dbName: "shear_resistance",
      propertyName: "shearResistance"
  },
  {
      dbName: "relative_sweetness",
      propertyName: "relativeSweetness"
  },
  {
      dbName: "glycemic_index",
      propertyName: "glycemicIndex"
  },
  {
      dbName: "zeta_potential",
      propertyName: "zetaPotential"
  },
  {
      dbName: "hlb",
      propertyName: "HLB"
  },
  {
      dbName: "emulsion_ability",
      propertyName: "emulsionAbility"
  },
  {
      dbName: "emulsion_stability",
      propertyName: "emulsionStability"
  },
  {
      dbName: "titrable_acidity",
      propertyName: "titrableAcidity"
  },
  {
      dbName: "water_holding_capacity",
      propertyName: "waterHoldingCapacity"
  },
  {
      dbName: "oil_holding_capacity",
      propertyName: "oilHoldingCapacity"
  },
  {
      dbName: "others",
      propertyName: "others"
  },
];