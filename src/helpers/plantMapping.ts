export const PLANT_PROPERTY = [
    {
        ID: 'meltingFreezingPoint',
        DbName: 'melting_freezing_point',
        DbTable: "plants_physicochemical_properties",
        Label: 'Melting Freezing Point (degree C)',
        type: 'number'
    },
    {
        ID: 'boilingPoint',
        DbName: 'boiling_point',
        DbTable: "plants_physicochemical_properties",
        Label: 'Boiling Point (degree C)',
        type: 'number'
    },
    {
        ID: 'phMaximumConcentration',
        DbName: 'ph_maximum_concentration',
        DbTable: "plants_physicochemical_properties",
        Label: 'Ph Maximum Concentration',
        type: 'number'
    },
    {
        ID: 'hlb',
        DbName: 'hlb',
        DbTable: "plants_physicochemical_properties",
        Label: 'HLB',
        type: 'number'
    },
    {
        ID: 'moisture',
        DbName: 'moisture',
        DbTable: "plants_physicochemical_properties",
        Label: 'Moisture (%)',
        type: 'number'
    },
    {
        ID: 'porosity',
        DbName: 'porosity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Porosity (%)',
        type: 'number'
    },
    {
        ID: 'density',
        DbName: 'density',
        DbTable: "plants_physicochemical_properties",
        Label: 'Density (g/L)',
        type: 'number'
    },
    {
        ID: 'flammability',
        DbName: 'flammability',
        DbTable: "plants_physicochemical_properties",
        Label: 'Flammability',
        type: 'number'
    },
    {
        ID: 'thermalStability',
        DbName: 'thermal_stability',
        DbTable: "plants_physicochemical_properties",
        Label: 'Thermal Stability',
        type: 'number'
    },
    {
        ID: 'viscosity',
        DbName: 'viscosity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Viscosity (cp)',
        type: 'string'
    },
    {
        ID: 'crystallization',
        DbName: 'crystallization',
        DbTable: "plants_physicochemical_properties",
        Label: 'Crystallization',
        type: 'number'
    },
    {
        ID: 'adhesiveStrength',
        DbName: 'adhesive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'Adhesive Strength',
        type: 'number'
    },
    {
        ID: 'cohesiveStrength',
        DbName: 'cohesive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'Cohesive Strength',
        type: 'number'
    },
    {
        ID: 'micMlcMicrobial',
        DbName: 'mic_mlc_microbial',
        DbTable: "plants_physicochemical_properties",
        Label: 'Mic Mlc Microbial',
        type: 'number'
    },
    {
        ID: 'compressiveStrength',
        DbName: 'compressive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'Compressive Strength',
        type: 'number'
    },
    {
        ID: 'tensileStrength',
        DbName: 'tensile_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'Tensile Strength',
        type: 'number'
    },
    {
        ID: 'shearResistance',
        DbName: 'shear_resistance',
        DbTable: "plants_physicochemical_properties",
        Label: 'Shear Resistance',
        type: 'number'
    },
    {
        ID: 'impact',
        DbName: 'impact',
        DbTable: "plants_physicochemical_properties",
        Label: 'Impact',
        type: 'number'
    },
    {
        ID: 'antioxidantAcitivity',
        DbName: 'antioxidant_acitivity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Antioxidant Acitivity',
        type: 'number'
    },
    {
        ID: 'emulsionStability',
        DbName: 'emulsion_stability',
        DbTable: "plants_physicochemical_properties",
        Label: 'Emulsion Stability (%)',
        type: 'number'
    },
    {
        ID: 'emulsionAbility',
        DbName: 'emulsion_ability',
        DbTable: "plants_physicochemical_properties",
        Label: 'Emulsion ability (%)',
        type: 'number'
    },
    {
        ID: 'foamAbility',
        DbName: 'foam_ability',
        DbTable: "plants_physicochemical_properties",
        Label: 'Foam Stability (%)',
        type: 'number'
    },
    {
        ID: 'foamCapacity',
        DbName: 'foam_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Foam Capacity (%)',
        type: 'number'
    },
    {
        ID: 'waterHoldingCapacity',
        DbName: 'water_holding_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Water Holding Capacity (%)',
        type: 'number'  
    },
    {
        ID: 'oilHoldingCapacity',
        DbName: 'oil_holding_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Oil Holding Capacity (%)',
        type: 'number'
    },
    {
        ID: 'leastGelationConcentration',
        DbName: 'least_gelation_concentration',
        DbTable: "plants_physicochemical_properties",
        Label: 'Least Gelation Concentration',
        type: 'number'
    },
    {
        ID: 'others',
        DbName: 'others',
        DbTable: "plants_physicochemical_properties",
        Label: 'Others',
        type: 'number'
    },
    {
        ID: 'zetaPotential',
        DbName: 'zeta_potential',
        DbTable: "plants_physicochemical_properties",
        Label: 'Zeta Potential',
        Type: 'decimalNegativePositive',
    },
    {
        ID: 'formShapeSize',
        DbName: 'form_shape_size',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Form Shape Size',
        type: 'string'
    },
    {
        ID: 'tastePurgeTrap',
        DbName: 'taste_purge_trap',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Taste Purge Trap',
        type: 'string'
    },
    {
        ID: 'smell',
        DbName: 'smell',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Smell',
        type: 'string'
    },
    {
        ID: 'colorAppearance',
        DbName: 'color_appearance',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Color Appearance',
        type: 'string'
    },
    {
        ID: 'juiciness',
        DbName: 'juiciness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Juiciness (0-5)',
        type: 'number'
    },
    {
        ID: 'greasiness',
        DbName: 'greasiness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Greasiness',
        type: 'number'
    },
    {
        ID: 'texture',
        DbName: 'texture',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Texture',
        type: 'string'
    },
    {
        ID: 'hardness',
        DbName: 'hardness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Hardness (0-5)',
        type: 'number'
    },
    {
        ID: 'plasticity',
        DbName: 'plasticity',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Plasticity',
        type: 'string'
    },
    {
        ID: 'elasticity',
        DbName: 'elasticity',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'Elasticity',
        type: 'number'
    },
    {
        ID: 'calories',
        DbName: 'calories',
        DbTable: "plants_nutrional_properties",
        Label: 'Calories  (Kcal/100G)',
        type: 'number'
    },
    {
        ID: 'proteins',
        DbName: 'proteins',
        DbTable: "plants_nutrional_properties",
        Label: 'Proteins (g/100G)',
        type: 'number'
    },
    {
        ID: 'netCarbohydrates',
        DbName: 'net_carbohydrates',
        DbTable: "plants_nutrional_properties",
        Label: 'Net Carbohydrates (g/100G)',
        type: 'number'
    },
    {
        ID: 'freeSugars',
        DbName: 'free_sugars',
        DbTable: "plants_nutrional_properties",
        Label: 'Free Sugars (g/100G)',
        type: 'number'
    },
    {
        ID: 'sodium',
        DbName: 'sodium',
        DbTable: "plants_nutrional_properties",
        Label: 'Sodium (mg/100G)',
        type: 'number'
    },
    {
        ID: 'totalFats',
        DbName: 'total_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'Total Fats (g/100G)',
        type: 'number'
    },
    {
        ID: 'saturatedFats',
        DbName: 'saturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'Saturated Fats (g/100G)',
        type: 'number'
    },
    {
        ID: 'monoInsaturatedFats',
        DbName: 'mono_insaturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'Mono Unsaturated Fats (g/100G)',
        type: 'number'
    },
    {
        ID: 'polyInsaturatedFats',
        DbName: 'poly_insaturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'Poly Unsaturated Fats (g/100G)',
        type: 'number'
    },
    {
        ID: 'transFats',
        DbName: 'trans_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'Trans Fats (g/100G)',
        type: 'number'
    },
    {
        ID: 'cholesterol',
        DbName: 'cholesterol',
        DbTable: "plants_nutrional_properties",
        Label: 'Cholesterol (g/100G)',
        type: 'number'
    },
    {
        ID: 'totalFiber',
        DbName: 'total_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'Total Fiber (g/100G)',
        type: 'number'
    },
    {
        ID: 'solubleFiber',
        DbName: 'soluble_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'Soluble Fiber (g/100G)',
        type: 'number'
    },
    {
        ID: 'insolubleFiber',
        DbName: 'insoluble_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'Insoluble Fiber (g/100G)',
        type: 'number'
    },
    {
        ID: 'vitamins',
        DbName: 'vitamins',
        DbTable: "plants_nutrional_properties",
        Label: 'Vitamins',
        type: 'string'
    },
    {
        ID: 'minerals',
        DbName: 'minerals',
        DbTable: "plants_nutrional_properties",
        Label: 'Minerals',
        type: 'string'
    },
    {
        ID: 'sourceLink',
        DbName: 'sourceLink',
        DbTable: "plants_nutrional_properties",
        Label: 'Source Link',
        type: 'string'
    },    
    {
        ID: 'zoneAvailability',
        DbName: 'zone_availability',
        DbTable: "plants_sustainabilities",
        Label: 'Zone Availability',
        type: 'string'
    },
    {
        ID: 'landConsumption',
        DbName: 'land_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'Land Consumption (Hectare)',
        type: 'number'
    },
    {
        ID: 'waterConsumption',
        DbName: 'water_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'Water Consumption (Litre)',
        type: 'number'
    },
    {
        ID: 'energyConsumption',
        DbName: 'energy_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'Energy Consumption',
        type: 'number'
    },
    {
        ID: 'timeConsumption',
        DbName: 'time_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'Time Consumption (Months)',
        type: 'number'
    },
    {
        ID: 'carbonFootprint',
        DbName: 'carbon_footprint',
        DbTable: "plants_sustainabilities",
        Label: 'Carbon Footprint',
        type: 'number'
    },
    {
        ID: 'socialConcerns',
        DbName: 'social_concerns',
        DbTable: "plants_sustainabilities",
        Label: 'Social Concerns',
        type: 'number'
    },
    {
        ID: 'socialConcernsExplanation',
        DbName: 'social_concerns_explanation',
        DbTable: "plants_sustainabilities",
        Label: 'Social Concerns Explanation',
        type: 'string'
    },
    {
        ID: 'SourcesOfInfo',
        DbName: 'Sources_of_info',
        DbTable: "plants_sustainabilities",
        Label: 'Sources Of Information',
        type: 'string'
    },
    {
        ID: 'rasa',
        DbName: 'rasa',
        DbTable: "plants_ayurvedas",
        Label: 'Rasa',
        type: 'string'
    },
    {
        ID: 'guna',
        DbName: 'guna',
        DbTable: "plants_ayurvedas",
        Label: 'Guna',
        type: 'string'
    },
    {
        ID: 'dosha',
        DbName: 'dosha',
        DbTable: "plants_ayurvedas",
        Label: 'Dosha',
        type: 'string'
    },
    {
        ID: 'panchabuta',
        DbName: 'panchabuta',
        DbTable: "plants_ayurvedas",
        Label: 'Panchabuta',
        type: 'string'
    },
    {
        ID: 'temperature',
        DbName: 'temperature',
        DbTable: "plants_ayurvedas",
        Label: 'Temperature',
        type: 'number'
    },
    {
        ID: 'toxicity',
        DbName: 'toxicity',
        DbTable: "plants_toxicologies",
        Label: 'Toxicity',
        type: 'number'
    },
    {
        ID: 'healthRelatedConcern',
        DbName: 'health_related_concern',
        DbTable: "plants_toxicologies",
        Label: 'Health Related Concern',
        type: 'string'
    },
    {
        ID: 'explanation',
        DbName: 'explanation',
        DbTable: "plants_toxicologies",
        Label: 'Explanation',
        type: 'string'
    },
    {
        ID: 'titrableAcidity',
        DbName: 'titrable_acidity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Titrable acidity',
        type: 'number'
    },
    {
        ID: 'relativeSweetness',
        DbName: 'relative_sweetness',
        DbTable: "plants_physicochemical_properties",
        Label: 'Relative Sweetness',
        type: 'number'
    },
    {
        ID: 'glycemicIndex',
        DbName: 'glycemic_index',
        DbTable: "plants_physicochemical_properties",
        Label: 'Glycemic Index',
        type: 'number'
    },
    {
        ID: 'chelatingActivity',
        DbName: 'chelating_activity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Chelating Activity',
        type: 'number'
    },
    {
        ID: 'swellingCapacity',
        DbName: 'swelling_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Swelling Capacity',
        type: 'number'
    },
    {
        ID: 'waterActivity',
        DbName: 'water_activity',
        DbTable: "plants_physicochemical_properties",
        Label: 'Water Activity',
        type: 'number'
    },
];


export const PLANT_PROPERTY_SOURCE_LINK = [
    {
        ID: 'meltingFreezingPointSourceLink',
        DbName: 'melting_freezing_point',
        DbTable: "plants_physicochemical_properties",
        Label: 'meltingFreezingPoint',
        type: 'number'
    },
    {
        ID: 'boilingPointSourceLink',
        DbName: 'boiling_point',
        DbTable: "plants_physicochemical_properties",
        Label: 'boilingPoint',
        type: 'number'
    },
    {
        ID: 'pkaSourceLink',
        DbName: 'pka',
        DbTable: "plants_physicochemical_properties",
        Label: 'pka',
        type: 'number'
    },
    {
        ID: 'phMaximumConcentrationSourceLink',
        DbName: 'ph_maximum_concentration',
        DbTable: "plants_physicochemical_properties",
        Label: 'phMaximumConcentration',
        type: 'number'
    },
    {
        ID: 'ecSourceLink',
        DbName: 'ec',
        DbTable: "plants_physicochemical_properties",
        Label: 'ec',
        type: 'number'
    },
    {
        ID: 'hlbSourceLink',
        DbName: 'hlb',
        DbTable: "plants_physicochemical_properties",
        Label: 'hlb',
        type: 'number'
    },
    {
        ID: 'moistureSourceLink',
        DbName: 'moisture',
        DbTable: "plants_physicochemical_properties",
        Label: 'moisture',
        type: 'number'
    },
    {
        ID: 'coefficentOfExpansionSourceLink',
        DbName: 'coefficent_of_expansion',
        DbTable: "plants_physicochemical_properties",
        Label: 'coefficentOfExpansion',
        type: 'number'
    },
    {
        ID: 'porositySourceLink',
        DbName: 'porosity',
        DbTable: "plants_physicochemical_properties",
        Label: 'porosity',
        type: 'number'
    },
    {
        ID: 'densitySourceLink',
        DbName: 'density',
        DbTable: "plants_physicochemical_properties",
        Label: 'density',
        type: 'number'
    },
    {
        ID: 'flammabilitySourceLink',
        DbName: 'flammability',
        DbTable: "plants_physicochemical_properties",
        Label: 'flammability',
        type: 'number'
    },
    {
        ID: 'thermalStabilitySourceLink',
        DbName: 'thermal_stability',
        DbTable: "plants_physicochemical_properties",
        Label: 'thermalStability',
        type: 'number'
    },
    {
        ID: 'viscositySourceLink',
        DbName: 'viscosity',
        DbTable: "plants_physicochemical_properties",
        Label: 'viscosity',
        type: 'string'
    },
    {
        ID: 'gelificationEmulsificationSourceLink',
        DbName: 'gelification_emulsification',
        DbTable: "plants_physicochemical_properties",
        Label: 'gelificationEmulsification',
        type: 'string'
    },
    {
        ID: 'crystallizationSourceLink',
        DbName: 'crystallization',
        DbTable: "plants_physicochemical_properties",
        Label: 'crystallization',
        type: 'number'
    },
    {
        ID: 'adhesiveStrengthSourceLink',
        DbName: 'adhesive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'adhesiveStrength',
        type: 'number'
    },
    {
        ID: 'cohesiveStrengthSourceLink',
        DbName: 'cohesive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'cohesiveStrength',
        type: 'number'
    },
    {
        ID: 'leaveningPowerSourceLink',
        DbName: 'leavening_power',
        DbTable: "plants_physicochemical_properties",
        Label: 'leaveningPower',
        type: 'number'
    },
    {
        ID: 'micMlcMicrobialSourceLink',
        DbName: 'mic_mlc_microbial',
        DbTable: "plants_physicochemical_properties",
        Label: 'micMlcMicrobial',
        type: 'number'
    },
    {
        ID: 'oxidationSourceLink',
        DbName: 'oxidation',
        DbTable: "plants_physicochemical_properties",
        Label: 'oxidation',
        type: 'number'
    },
    {
        ID: 'compressiveStrengthSourceLink',
        DbName: 'compressive_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'compressiveStrength',
        type: 'number'
    },
    {
        ID: 'tensileStrengthSourceLink',
        DbName: 'tensile_strength',
        DbTable: "plants_physicochemical_properties",
        Label: 'tensileStrength',
        type: 'number'
    },
    {
        ID: 'shearResistanceSourceLink',
        DbName: 'shear_resistance',
        DbTable: "plants_physicochemical_properties",
        Label: 'shearResistance',
        type: 'number'
    },
    {
        ID: 'impactSourceLink',
        DbName: 'impact',
        DbTable: "plants_physicochemical_properties",
        Label: 'impact',
        type: 'number'
    },
    {
        ID: 'antioxidantAcitivitySourceLink',
        DbName: 'antioxidant_acitivity',
        DbTable: "plants_physicochemical_properties",
        Label: 'antioxidant_acitivity',
        type: 'number'
    },
    {
        ID: 'emulsionStabilitySourceLink',
        DbName: 'emulsion_stability',
        DbTable: "plants_physicochemical_properties",
        Label: 'emulsion_stability',
        type: 'number'
    },
    {
        ID: 'emulsionAbilitySourceLink',
        DbName: 'emulsion_ability',
        DbTable: "plants_physicochemical_properties",
        Label: 'emulsion_ability',
        type: 'number'
    },
    {
        ID: 'foamAbilitySourceLink',
        DbName: 'foam_ability',
        DbTable: "plants_physicochemical_properties",
        Label: 'foam_ability',
        type: 'number'
    },
    {
        ID: 'foamCapacitySourceLink',
        DbName: 'foam_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'foam_capacity',
        type: 'number'
    },
    {
        ID: 'waterHoldingCapacitySourceLink',
        DbName: 'water_holding_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'water_holding_capacity',
        type: 'number'  
    },
    {
        ID: 'oilHoldingCapacitySourceLink',
        DbName: 'oil_holding_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'oil_holding_capacity',
        type: 'number'
    },
    {
        ID: 'leastGelationConcentrationSourceLink',
        DbName: 'least_gelation_concentration',
        DbTable: "plants_physicochemical_properties",
        Label: 'least_gelation_concentration',
        type: 'number'
    },
    {
        ID: 'othersSourceLink',
        DbName: 'others',
        DbTable: "plants_physicochemical_properties",
        Label: 'others',
        type: 'number'
    },
    {
        ID: 'zetaPotentialSourceLink',
        DbName: 'zeta_potential',
        DbTable: "plants_physicochemical_properties",
        Label: 'zeta_potential',
        Type: 'decimalNegativePositive',
    },
    {
        ID: 'formShapeSizeSourceLink',
        DbName: 'form_shape_size',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'formShapeSize',
        type: 'string'
    },
    {
        ID: 'tastePurgeTrapSourceLink',
        DbName: 'taste_purge_trap',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'tastePurgeTrap',
        type: 'string'
    },
    {
        ID: 'smellSourceLink',
        DbName: 'smell',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'smell',
        type: 'string'
    },
    {
        ID: 'soundSourceLink',
        DbName: 'sound',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'sound',
        type: 'string'
    },
    {
        ID: 'colorAppearanceSourceLink',
        DbName: 'color_appearance',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'colorAppearance',
        type: 'string'
    },
    {
        ID: 'juicinessSourceLink',
        DbName: 'juiciness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'juiciness',
        type: 'number'
    },
    {
        ID: 'greasinessSourceLink',
        DbName: 'greasiness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'greasiness',
        type: 'number'
    },
    {
        ID: 'textureSourceLink',
        DbName: 'texture',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'texture',
        type: 'string'
    },
    {
        ID: 'hardnessSourceLink',
        DbName: 'hardness',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'hardness',
        type: 'number'
    },
    {
        ID: 'plasticitySourceLink',
        DbName: 'plasticity',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'plasticity',
        type: 'string'
    },
    {
        ID: 'elasticitySourceLink',
        DbName: 'elasticity',
        DbTable: "plants_organoleptic_sensory_properties",
        Label: 'elasticity',
        type: 'number'
    },
    {
        ID: 'caloriesSourceLink',
        DbName: 'calories',
        DbTable: "plants_nutrional_properties",
        Label: 'calories',
        type: 'number'
    },
    {
        ID: 'proteinsSourceLink',
        DbName: 'proteins',
        DbTable: "plants_nutrional_properties",
        Label: 'proteins',
        type: 'number'
    },
    {
        ID: 'netCarbohydratesSourceLink',
        DbName: 'net_carbohydrates',
        DbTable: "plants_nutrional_properties",
        Label: 'netCarbohydrates',
        type: 'number'
    },
    {
        ID: 'freeSugarsSourceLink',
        DbName: 'free_sugars',
        DbTable: "plants_nutrional_properties",
        Label: 'freeSugars',
        type: 'number'
    },
    {
        ID: 'sodiumSourceLink',
        DbName: 'sodium',
        DbTable: "plants_nutrional_properties",
        Label: 'sodium',
        type: 'number'
    },
    {
        ID: 'totalFatsSourceLink',
        DbName: 'total_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'totalFats',
        type: 'number'
    },
    {
        ID: 'saturatedFatsSourceLink',
        DbName: 'saturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'saturatedFats',
        type: 'number'
    },
    {
        ID: 'monoInsaturatedFatsSourceLink',
        DbName: 'mono_insaturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'monoInsaturatedFats',
        type: 'number'
    },
    {
        ID: 'polyInsaturatedFatsSourceLink',
        DbName: 'poly_insaturated_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'polyInsaturatedFats',
        type: 'number'
    },
    {
        ID: 'transFatsSourceLink',
        DbName: 'trans_fats',
        DbTable: "plants_nutrional_properties",
        Label: 'transFats',
        type: 'number'
    },
    {
        ID: 'cholesterolSourceLink',
        DbName: 'cholesterol',
        DbTable: "plants_nutrional_properties",
        Label: 'cholesterol',
        type: 'number'
    },
    {
        ID: 'totalFiberSourceLink',
        DbName: 'total_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'totalFiber',
        type: 'number'
    },
    {
        ID: 'solubleFiberSourceLink',
        DbName: 'soluble_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'solubleFiber',
        type: 'number'
    },
    {
        ID: 'insolubleFiberSourceLink',
        DbName: 'insoluble_fiber',
        DbTable: "plants_nutrional_properties",
        Label: 'insolubleFiber',
        type: 'number'
    },
    {
        ID: 'vitaminsSourceLink',
        DbName: 'vitamins',
        DbTable: "plants_nutrional_properties",
        Label: 'vitamins',
        type: 'string'
    },
    {
        ID: 'mineralsSourceLink',
        DbName: 'minerals',
        DbTable: "plants_nutrional_properties",
        Label: 'minerals',
        type: 'string'
    },
    {
        ID: 'zoneAvailabilitySourceLink',
        DbName: 'zone_availability',
        DbTable: "plants_sustainabilities",
        Label: 'zoneAvailability',
        type: 'string'
    },
    {
        ID: 'landConsumptionSourceLink',
        DbName: 'land_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'landConsumption',
        type: 'number'
    },
    {
        ID: 'waterConsumptionSourceLink',
        DbName: 'water_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'waterConsumption',
        type: 'number'
    },
    {
        ID: 'energyConsumptionSourceLink',
        DbName: 'energy_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'energyConsumption',
        type: 'number'
    },
    {
        ID: 'timeConsumptionSourceLink',
        DbName: 'time_consumption',
        DbTable: "plants_sustainabilities",
        Label: 'timeConsumption',
        type: 'number'
    },
    {
        ID: 'carbonFootprintSourceLink',
        DbName: 'carbon_footprint',
        DbTable: "plants_sustainabilities",
        Label: 'carbonFootprint',
        type: 'number'
    },
    {
        ID: 'socialConcernsSourceLink',
        DbName: 'social_concerns',
        DbTable: "plants_sustainabilities",
        Label: 'socialConcerns',
        type: 'number'
    },
    {
        ID: 'socialConcernsExplanationSourceLink',
        DbName: 'social_concerns_explanation',
        DbTable: "plants_sustainabilities",
        Label: 'socialConcernsExplanation',
        type: 'string'
    },
    {
        ID: 'SourcesOfInfoSourceLink',
        DbName: 'Sources_of_info',
        DbTable: "plants_sustainabilities",
        Label: 'SourcesOfInfo',
        type: 'string'
    },
    {
        ID: 'rasaSourceLink',
        DbName: 'rasa',
        DbTable: "plants_ayurvedas",
        Label: 'rasa',
        type: 'string'
    },
    {
        ID: 'gunaSourceLink',
        DbName: 'guna',
        DbTable: "plants_ayurvedas",
        Label: 'guna',
        type: 'string'
    },
    {
        ID: 'doshaSourceLink',
        DbName: 'dosha',
        DbTable: "plants_ayurvedas",
        Label: 'dosha',
        type: 'string'
    },
    {
        ID: 'panchabutaSourceLink',
        DbName: 'panchabuta',
        DbTable: "plants_ayurvedas",
        Label: 'panchabuta',
        type: 'string'
    },
    {
        ID: 'temperatureSourceLink',
        DbName: 'temperature',
        DbTable: "plants_ayurvedas",
        Label: 'temperature',
        type: 'number'
    },
    {
        ID: 'toxicitySourceLink',
        DbName: 'toxicity',
        DbTable: "plants_toxicologies",
        Label: 'toxicity',
        type: 'number'
    },
    {
        ID: 'healthRelatedConcernSourceLink',
        DbName: 'health_related_concern',
        DbTable: "plants_toxicologies",
        Label: 'healthRelatedConcern',
        type: 'string'
    },
    {
        ID: 'explanationSourceLink',
        DbName: 'explanation',
        DbTable: "plants_toxicologies",
        Label: 'explanation',
        type: 'string'
    },
    {
        ID: 'titrableAciditySourceLink',
        DbName: 'titrable_acidity',
        DbTable: "plants_physicochemical_properties",
        Label: 'titrable_acidity',
        type: 'number'
    },
    {
        ID: 'relativeSweetnessSourceLink',
        DbName: 'relative_sweetness',
        DbTable: "plants_physicochemical_properties",
        Label: 'relative_sweetness',
        type: 'number'
    },
    {
        ID: 'glycemicIndexSourceLink',
        DbName: 'glycemic_index',
        DbTable: "plants_physicochemical_properties",
        Label: 'glycemic_index',
        type: 'number'
    },
    {
        ID: 'chelatingActivitySourceLink',
        DbName: 'chelating_activity',
        DbTable: "plants_physicochemical_properties",
        Label: 'chelating_activity',
        type: 'number'
    },
    {
        ID: 'swellingCapacitySourceLink',
        DbName: 'swelling_capacity',
        DbTable: "plants_physicochemical_properties",
        Label: 'swelling_capacity',
        type: 'number'
    },
    {
        ID: 'waterActivitySourceLink',
        DbName: 'water_activity',
        DbTable: "plants_physicochemical_properties",
        Label: 'waterActivity',
        type: 'number'
    },
];