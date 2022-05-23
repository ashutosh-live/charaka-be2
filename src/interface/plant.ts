interface AddFunctionalities{
    plantId:number | any,
    plantPartId:number | any,
    functionalityId:number | any,
    plantSubPart:string | any,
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
    plantPartId?:number | any,
    functionalityId?:number | any,
    plantSubPart?:string | any,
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

interface AddPlant{
    commonName: string,
    scientificName: string,
    foodCategoryId: number,
    partOfThePlant: string,
    species: string,
    genus: string,
    family: string,
    edibleRating: string,
    description: string,
    edibleParts: string,
    sourceDatabase: string,
    sourceDatabaseId: number,
    status: number,
    createdBy: number|any,
    createdAt: string
}

interface UpdatePlant{
    plantId:number,
    commonName: string | unknown,
    scientificName: string | unknown,
    partOfThePlant: string | unknown,
    species: string | unknown,
    genus: string | unknown,
    family: string | unknown,
    edibleRating: string | unknown,
    description: string | unknown,
    edibleParts: string | unknown,
    sourceDatabase: string | unknown,
    sourceDatabaseId: number | unknown,
    status: number | unknown,
    updatedBy: number | any,
    updatedAt: string | unknown
}

interface PlantMapWithFoodCat{
    plantId:number,
    foodCategoryId: number,
    createdBy: number|any,
    createdAt: string
}

export {AddPlant,PlantMapWithFoodCat,UpdatePlant,AddFunctionalities,UpdateFunctionalities,PlantProductCat,PlantFoodCat};