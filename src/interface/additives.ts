interface AddFunctionalities{
    plantId:number | any,
    functionalityId:number | any,
    explanation?:string,
    bioActiveCompounds?:string,
    comment?: string,
    editableParts?: string,
    source?: string,
    sourceId?: number,
    sourceLink?: string,
    createdBy: number|any,
    createdAt: string
}

interface PlantProductCat{
    plantId: number|string,
    productCategoryId: number|string,
    status: number,
    createdBy: number|any,
    createdAt: string
}


interface PlantFoodCat{
    plantId: number|string,
    foodCategoryId: number|string,
    status: number,
    createdBy: number|any,
    createdAt: string
}

interface UpdateFunctionalities{
    plantFunctionalitiesId: number|any,
    plantId?:number | any,
    functionalityId?:number | any,
    explanation?:string,
    bioActiveCompounds?:string,
    comment?: string,
    editableParts?: string,
    source?: string,
    sourceId?: number,
    sourceLink?: string,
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

export {AddAdditives,AdditivesMapWithFoodCat,UpdateAdditives,AddFunctionalities,UpdateFunctionalities,PlantProductCat,PlantFoodCat};