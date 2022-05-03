
interface AddPlant{
    commonName: string,
    scientificName: string,
    foodCategoryId: number,
    family: string,
    foodGroup: string,
    foodSubGroup: string,
    enableRating: string,
    enableUses: string,
    enableParts: string,
    use: string,
    sourceDatabase: string,
    description: string,
    status: number,
    createdBy: number,
    createdAt: string
}
interface PlantMapWithFoodCat{
    plantId:number,
    foodCategoryId: number,
    createdBy: number,
    createdAt: string
}

export {AddPlant,PlantMapWithFoodCat};