interface AddFunctionalities{
    additiveId:number | any,
    functionalityId:number | any,
    additiveSubPart:string | any,
    createdBy: number|any,
    createdAt: string
}

interface AdditiveProductCat{
    additiveId: number|string,
    productCategoryId: number|string,
    status: number,
    createdBy: number|any,
    createdAt: string
}


interface AdditiveFoodCat{
    additiveId: number|string,
    foodCategoryId: number|string,
    status: number,
    createdBy: number|any,
    createdAt: string
}

interface AdditiveReplacement{
    additiveId: number|string,
    plantFunctionalityId: number|string,
    plantExtractionId: number|string,
    createdBy: number|any
}

interface AdditiveUpdateReplacement{
    additiveReplacementId: number|string,
    plantFunctionalityId: number|string,
    plantExtractionId: number|string,
    updatedBy: number|any
}

interface addAdditiveSynonims{
    additiveId: number|string,
    synonims: string,
    languageId: number|string,
    createdBy: number|any
}

interface updateAdditiveSynonims{
    additiveSynonymId: number|string,
    synonims?: string,
    languageId?: number|string
}

interface AdditiveReplacementRegions{
    combinationId: number|string,
    regionId: number|string,
    createdBy: number|any,
    createdAt: string   
}

interface UpdateFunctionalities{
    additiveFunctionalitiesId: number|any,
    additiveId?:number | any,
    functionalityId?:number | any,
    additiveSubPart?:string | any,
    updatedBy: number|any,
    updatedAt: string
}

interface AddAdditives{
    name: string,
    number: string,
    foodCategoryId?:number,
    maxLevel?: number,
    status: number,
    createdBy: number|any,
    createdAt: string
}

interface UpdateAdditives{
    additiveId:number,
    name: string | unknown,
    maxLevel: string | unknown,
    number: number | unknown,
    status: number | unknown,
    updatedBy: number | any,
    updatedAt: string | unknown
}

interface AdditivesMapWithFoodCat{
    additivesId:number,
    foodCategoryId: number,
    createdBy: number|any,
    createdAt: string
}

export {AddAdditives,AdditivesMapWithFoodCat,UpdateAdditives,AddFunctionalities, AdditiveUpdateReplacement, updateAdditiveSynonims,addAdditiveSynonims,UpdateFunctionalities,AdditiveProductCat,AdditiveFoodCat,AdditiveReplacement,AdditiveReplacementRegions};