
interface addPlantRegions{
    plantId: number,
    regionId: number,
    createdBy: number|any,
    createdAt: string
}
interface addAdditiveRegions{
    additiveId: number,
    regionId: number,
    createdBy: number|any,
    createdAt: string
}


export {addPlantRegions,addAdditiveRegions};