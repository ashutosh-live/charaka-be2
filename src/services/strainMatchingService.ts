import { createLog } from "../models/loggerModel";

interface MatchCriteria {
    application?: string;
    purityRequirement?: number;
    molecularWeight?: number;
}

interface Organism {
    organism: string;
    productionCapacity: number;
    purityAchievable: number;
    applications: string[];
    yield: string;
    optimalConditions?: {
        temperature: number;
        pH: number;
        fermentationTime: number;
    };
    references?: string[];
    [key: string]: any;
}

interface RankedStrain extends Organism {
    matchScore: number;
    matchFactors: string[];
    recommendation: string;
}

interface StrainSearchResult {
    id: number;
    name: string;
    species: string;
    type: string;
    applications: string[];
    characteristics: string[];
    depositoryNumber: string;
}

 class strainMatchingService {
    
    /**
     * Rank strains based on match criteria
     * @param organisms - List of organisms to rank
     * @param criteria - Matching criteria (application, purity, molecular weight)
     * @returns Ranked list of strains with match scores
     */
    async rankStrains(organisms: Organism[], criteria: MatchCriteria): Promise<RankedStrain[]> {
        try {
            createLog(`Ranking ${organisms.length} strains`, 'rankStrains', null, "StrainMatchingService");
            
            // Calculate match scores for each organism
            const rankedStrains = organisms.map(organism => {
                let matchScore = 0;
                let matchFactors: string[] = [];
                
                // Production capacity weight: 30%
                matchScore += (organism.productionCapacity / 100) * 30;
                matchFactors.push(`Production capacity: ${organism.productionCapacity}%`);
                
                // Purity match weight: 30%
                if (criteria.purityRequirement) {
                    const purityDiff = organism.purityAchievable - criteria.purityRequirement;
                    if (purityDiff >= 0) {
                        matchScore += 30;
                    } else {
                        matchScore += Math.max(0, 30 + (purityDiff * 2));
                    }
                    matchFactors.push(`Purity achievable: ${organism.purityAchievable}% (required: ${criteria.purityRequirement}%)`);
                }
                
                // Application match weight: 20%
                if (criteria.application && organism.applications.includes(criteria.application)) {
                    matchScore += 20;
                    matchFactors.push(`Application match: ${criteria.application}`);
                }
                
                // Yield weight: 20%
                const yieldValue = parseFloat(organism.yield.replace(/[^\d.]/g, ''));
                const yieldScore = Math.min(20, (yieldValue / 50) * 20);
                matchScore += yieldScore;
                matchFactors.push(`Yield: ${organism.yield}`);
                
                return {
                    ...organism,
                    matchScore: Math.round(matchScore),
                    matchFactors,
                    recommendation: this.getRecommendation(matchScore)
                };
            });
            
            // Sort by match score (descending)
            rankedStrains.sort((a, b) => b.matchScore - a.matchScore);
            
            createLog(`Strain ranking completed. Top match: ${rankedStrains[0]?.organism} (${rankedStrains[0]?.matchScore}%)`, 'rankStrains', null, "StrainMatchingService");
            return rankedStrains;
            
        } catch (error) {
            createLog(`Error ranking strains: ${error.message}`, 'rankStrains', error, "StrainMatchingService");
            throw error;
        }
    }
    
    /**
     * Search for strains based on query and filters
     * @param query - Search query string
     * @param filters - Additional filters
     * @returns List of matching strains
     */
    async searchStrains(query: string, filters: any): Promise<StrainSearchResult[]> {
        try {
            createLog(`Searching strains with query: ${query}`, 'searchStrains', null, "StrainMatchingService");
            
            // TODO: Replace this mock implementation with your actual database queries
            // Example: const strains = await StrainModel.find({ $text: { $search: query } });
            
            const mockStrains: StrainSearchResult[] = [
                {
                    id: 1,
                    name: "Yarrowia lipolytica Po1f",
                    species: "Yarrowia lipolytica",
                    type: "Yeast",
                    applications: ["lipid production", "protein expression"],
                    characteristics: ["oleaginous", "GRAS status", "high lipid accumulation"],
                    depositoryNumber: "ATCC MYA-2613"
                },
                {
                    id: 2,
                    name: "Rhodotorula toruloides CBS 14",
                    species: "Rhodotorula toruloides",
                    type: "Yeast",
                    applications: ["lipid production", "carotenoid production"],
                    characteristics: ["oleaginous", "robust growth", "high stress tolerance"],
                    depositoryNumber: "CBS 14"
                },
                {
                    id: 3,
                    name: "E. coli BL21(DE3)",
                    species: "Escherichia coli",
                    type: "Bacteria",
                    applications: ["protein expression", "metabolic engineering"],
                    characteristics: ["fast growth", "well-characterized", "easy genetic manipulation"],
                    depositoryNumber: "ATCC BAA-1025"
                },
                {
                    id: 4,
                    name: "Mortierella alpina ATCC 32222",
                    species: "Mortierella alpina",
                    type: "Fungus",
                    applications: ["PUFA production", "arachidonic acid"],
                    characteristics: ["oleaginous", "psychrotolerant", "high ARA producer"],
                    depositoryNumber: "ATCC 32222"
                },
                {
                    id: 5,
                    name: "Chlorella vulgaris",
                    species: "Chlorella vulgaris",
                    type: "Microalgae",
                    applications: ["lipid production", "biodiesel", "nutraceuticals"],
                    characteristics: ["photosynthetic", "high growth rate", "CO2 fixation"],
                    depositoryNumber: "UTEX 2714"
                }
            ];
            
            // Simple search implementation
            const searchResults = mockStrains.filter(strain => 
                strain.name.toLowerCase().includes(query.toLowerCase()) ||
                strain.species.toLowerCase().includes(query.toLowerCase()) ||
                strain.type.toLowerCase().includes(query.toLowerCase()) ||
                strain.applications.some(app => app.toLowerCase().includes(query.toLowerCase())) ||
                strain.characteristics.some(char => char.toLowerCase().includes(query.toLowerCase()))
            );
            
            // Apply additional filters if provided
            let filteredResults = searchResults;
            
            if (filters.type) {
                filteredResults = filteredResults.filter(strain => 
                    strain.type.toLowerCase() === filters.type.toLowerCase()
                );
            }
            
            if (filters.application) {
                filteredResults = filteredResults.filter(strain => 
                    strain.applications.some(app => 
                        app.toLowerCase().includes(filters.application.toLowerCase())
                    )
                );
            }
            
            createLog(`Found ${filteredResults.length} strains matching query: ${query}`, 'searchStrains', null, "StrainMatchingService");
            return filteredResults;
            
        } catch (error) {
            createLog(`Error searching strains: ${error.message}`, 'searchStrains', error, "StrainMatchingService");
            throw error;
        }
    }
    
    /**
     * Compare multiple strains for a specific application
     * @param strainIds - Array of strain IDs to compare
     * @param criteria - Comparison criteria
     * @returns Comparison results
     */
    async compareStrains(strainIds: number[], criteria: MatchCriteria): Promise<any> {
        try {
            createLog(`Comparing ${strainIds.length} strains`, 'compareStrains', null, "StrainMatchingService");
            
            // TODO: Implement strain comparison logic
            // This would fetch strains by IDs and create a detailed comparison
            
            const comparisonResult = {
                criteria,
                strainIds,
                comparison: {
                    productionCapacity: {},
                    purityLevels: {},
                    yields: {},
                    optimalConditions: {},
                    advantages: {},
                    disadvantages: {}
                },
                recommendation: "Detailed comparison requires implementation"
            };
            
            return comparisonResult;
            
        } catch (error) {
            createLog(`Error comparing strains: ${error.message}`, 'compareStrains', error, "StrainMatchingService");
            throw error;
        }
    }
    
    /**
     * Get recommendation text based on match score
     * @param matchScore - Calculated match score (0-100)
     * @returns Recommendation text
     */
    private getRecommendation(matchScore: number): string {
        if (matchScore >= 80) {
            return "Highly recommended - Excellent match for requirements";
        } else if (matchScore >= 60) {
            return "Recommended - Good match with minor limitations";
        } else if (matchScore >= 40) {
            return "Conditionally recommended - Requires optimization";
        } else {
            return "Not recommended - Significant limitations";
        }
    }
    
    /**
     * Calculate production cost estimate for a strain
     * @param strain - Strain information
     * @param productionVolume - Desired production volume in liters
     * @returns Cost estimate
     */
    async estimateProductionCost(strain: Organism, productionVolume: number): Promise<any> {
        try {
            createLog(`Estimating production cost for ${strain.organism}`, 'estimateProductionCost', null, "StrainMatchingService");
            
            // TODO: Implement actual cost calculation based on your data
            // This is a simplified example
            
            const yieldValue = parseFloat(strain.yield.replace(/[^\d.]/g, ''));
            const estimatedProduct = (yieldValue * productionVolume) / 1000; // Convert to kg
            
            const costEstimate = {
                strain: strain.organism,
                productionVolume: `${productionVolume} L`,
                estimatedYield: `${estimatedProduct.toFixed(2)} kg`,
                costFactors: {
                    mediaPreparation: productionVolume * 5, // $5 per liter
                    energyCost: productionVolume * 2, // $2 per liter
                    laborCost: productionVolume * 3, // $3 per liter
                    downstream: estimatedProduct * 50 // $50 per kg for purification
                },
                totalEstimatedCost: 0,
                costPerKg: 0
            };
            
            costEstimate.totalEstimatedCost = Object.values(costEstimate.costFactors).reduce((a, b) => a + b, 0);
            costEstimate.costPerKg = costEstimate.totalEstimatedCost / estimatedProduct;
            
            return costEstimate;
            
        } catch (error) {
            createLog(`Error estimating production cost: ${error.message}`, 'estimateProductionCost', error, "StrainMatchingService");
            throw error;
        }
    }
}
export default new strainMatchingService()