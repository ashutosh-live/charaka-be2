import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import { createLog } from "../models/loggerModel";
import Redis from "../helpers/redis";
import lipidDataService from "../services/lipidDataService";
import strainMatchingService from '../services/strainMatchingService';
import externalAPIService from '../services/externalAPIService';


interface SearchParameters {
    lipidName?: string;
    molecularWeight?: number;
    application?: string;
    purityRequirement?: number;
    chemicalFormula?: string;
}

interface ComprehensiveSearchFilters {
    [key: string]: any;
}

interface SearchResults {
    lipidName: string;
    searchParameters: SearchParameters;
    molecularData: any;
    biologicalData: any;
    literatureData: any;
    productionOrganisms: any[];
    matchingStrains: any[];
    recommendations: any[];
    searchMetadata: {
        searchTime: string;
        dataSource: string;
        apiCalls: number;
        cacheStatus: string;
    };
}

interface Recommendation {
    type: string;
    title: string;
    description: string;
    confidence: number;
    actionItems: string[];
}

class strainSearchController {
    private redis: Redis;

    constructor() {
        this.redis = new Redis();
    }

    /**
     * @swagger
     * /strain-search/find-matching-strains:
     *   post:
     *     tags:
     *       - StrainSearchController
     *     summary: Find matching strains for a lipid
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *       - name: lipidName
     *         in: body
     *         type: string
     *         required: true
     *         description: Name of the lipid compound
     *       - name: molecularWeight
     *         in: body
     *         type: number
     *         required: false
     *         description: Molecular weight of the lipid
     *       - name: application
     *         in: body
     *         type: string
     *         required: false
     *         description: Intended application
     *       - name: purityRequirement
     *         in: body
     *         type: number
     *         required: false
     *         description: Purity requirement percentage
     *       - name: chemicalFormula
     *         in: body
     *         type: string
     *         required: false
     *         description: Chemical formula
     *     responses:
     *       200:
     *         description: Matching strains found successfully.
     */
    public findMatchingStrains(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
               
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0026", errors.array());
                    }

                    const { lipidName, molecularWeight, application, purityRequirement, chemicalFormula } = request.body;
                    
                    if (!lipidName) {
                        return apiResponse.ErrorResponse(response, "STRAIN0027");
                    }

                    const cacheKey = `search_${lipidName}_${JSON.stringify(request.body)}`;

                    const cachedResult = false;
                     
                    /*
                    // Check cache first
                    const cachedResult = await new Promise<SearchResults | null>((resolve, reject) => {
                        this.redis.getChatRoomFromCache(cacheKey, (error, result) => {
                            if (error || !result || result.length === 0) {
                                resolve(null);
                            } else {
                                try {
                                    resolve(JSON.parse(result[0].message));
                                } catch (e) {
                                    resolve(null);
                                }
                            }
                        });
                    });
                   

                    if (cachedResult) {
                        createLog(`Cache hit for lipid search: ${lipidName}`, 'findMatchingStrains', null, "strainSearchController");
                        return apiResponse.successResponseWithData(response, "STRAIN0028", {
                            ...cachedResult,
                            cached: true,
                            timestamp: new Date().toISOString()
                        });
                    } */

                    createLog(`Starting comprehensive search for lipid: ${lipidName}`, 'findMatchingStrains', null, "strainSearchController");

                    // Parallel data fetching
                    const [
                        molecularData,
                        biologicalData,
                        literatureData,
                        productionOrganisms
                    ] = await Promise.allSettled([
                        externalAPIService.fetchPubChemData(lipidName),
                        externalAPIService.fetchUniProtData(lipidName),
                        externalAPIService.fetchLiteratureData(lipidName),
                        lipidDataService.findProductionOrganisms(lipidName, { application, purityRequirement })
                    ]);
                    console.log("Received responses:", [
                        biologicalData
                    ]);
                    // Process results
                    const results: SearchResults = {
                        lipidName,
                        searchParameters: { molecularWeight, application, purityRequirement, chemicalFormula },
                        molecularData: molecularData.status === 'fulfilled' ? molecularData.value : null,
                        biologicalData: biologicalData.status === 'fulfilled' ? biologicalData.value : null,
                        literatureData: literatureData.status === 'fulfilled' ? literatureData.value : null,
                        productionOrganisms: productionOrganisms.status === 'fulfilled' ? productionOrganisms.value : [],
                        matchingStrains: [],
                        recommendations: [],
                        searchMetadata: {
                            searchTime: new Date().toISOString(),
                            dataSource: 'external_apis',
                            apiCalls: 4,
                            cacheStatus: 'miss'
                        }
                    };

                    // Find and rank matching strains
                    if (results.productionOrganisms.length > 0) {
                        results.matchingStrains = await strainMatchingService.rankStrains(
                            results.productionOrganisms,
                            { application, purityRequirement, molecularWeight }
                        );
                    }

                    // Generate recommendations
                    results.recommendations = await this.generateRecommendations(results);
                    /*
                    // Cache results for 1 hour
                    await new Promise((resolve, reject) => {
                        this.redis.saveDataInCache(
                            request.headers.userId || 'system',
                            {
                                chatRoomId: cacheKey,
                                recieverId: 'cache',
                                message: JSON.stringify(results),
                                createdAt: Date.now()
                            },
                            null,
                            (error, savedData) => {
                                if (error) {
                                    createLog(`Failed to cache search results for ${lipidName}`, 'findMatchingStrains', null, "strainSearchController");
                                }
                                resolve(savedData);
                            }
                        );
                    });*/

                    createLog(`Search completed for ${lipidName}. Found ${results.matchingStrains.length} matching strains`, 'findMatchingStrains', null, "strainSearchController");

                    return apiResponse.successResponseWithData(response, "STRAIN0029", {
                        ...results,
                        cached: false,
                        timestamp: new Date().toISOString()
                    });

                } catch (error) {
                    createLog(`Error in findMatchingStrains: ${error.message}`, 'findMatchingStrains', error, "strainSearchController");
                    return apiResponse.ErrorResponse(response, "STRAIN0030");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-search/comprehensive-search:
     *   post:
     *     tags:
     *       - StrainSearchController
     *     summary: Perform comprehensive search across all data sources
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *       - name: query
     *         in: body
     *         type: string
     *         required: true
     *         description: Search query
     *       - name: filters
     *         in: body
     *         type: object
     *         required: false
     *         description: Search filters
     *       - name: includeExternal
     *         in: body
     *         type: boolean
     *         required: false
     *         description: Include external API search
     *     responses:
     *       200:
     *         description: Comprehensive search completed successfully.
     */
    public comprehensiveSearch(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0031", errors.array());
                    }

                    const { query, filters = {}, includeExternal = true } = request.body;
                    
                    if (!query) {
                        return apiResponse.ErrorResponse(response, "STRAIN0032");
                    }

                    const cacheKey = `comprehensive_${query}_${JSON.stringify(filters)}`;
                    const cachedResult = false;
                    /*
                    // Check cache first
                    const cachedResult = await new Promise((resolve, reject) => {
                        this.redis.getChatRoomFromCache(cacheKey, (error, result) => {
                            if (error || !result || result.length === 0) {
                                resolve(null);
                            } else {
                                try {
                                    resolve(JSON.parse(result[0].message));
                                } catch (e) {
                                    resolve(null);
                                }
                            }
                        });
                    });
                    */
                    if (cachedResult) {
                        createLog(`Cache hit for comprehensive search: ${query}`, 'comprehensiveSearch', null, "strainSearchController");
                        return apiResponse.successResponseWithData(response, "STRAIN0033", {
                            ...(typeof cachedResult === 'object' && cachedResult !== null ? cachedResult : {}),
                            cached: true
                        });
                    }

                    createLog(`Comprehensive search for: ${query}`, 'comprehensiveSearch', null, "strainSearchController");

                    const searchResults = {
                        query,
                        filters,
                        results: {
                            lipids: [],
                            strains: [],
                            literature: [],
                            pathways: []
                        },
                        summary: {
                            totalResults: 0,
                            searchTime: Date.now(),
                            dataSources: [] as string[]
                        }
                    };

                    // Search internal databases
                    const [lipidResults, strainResults] = await Promise.allSettled([
                        lipidDataService.searchLipids(query, filters),
                        strainMatchingService.searchStrains(query, filters)
                    ]);

                    if (lipidResults.status === 'fulfilled') {
                        searchResults.results.lipids = lipidResults.value;
                        searchResults.summary.dataSources.push('internal_lipid_db');
                    }

                    if (strainResults.status === 'fulfilled') {
                        searchResults.results.strains = strainResults.value;
                        searchResults.summary.dataSources.push('internal_strain_db');
                    }

                    // Search external APIs if requested
                    if (includeExternal) {
                        const [literatureResults, pathwayResults] = await Promise.allSettled([
                            externalAPIService.searchLiterature(query),
                            externalAPIService.searchPathways(query)
                        ]);

                        if (literatureResults.status === 'fulfilled') {
                            searchResults.results.literature = literatureResults.value;
                            searchResults.summary.dataSources.push('external_literature');
                        }

                        if (pathwayResults.status === 'fulfilled') {
                            searchResults.results.pathways = pathwayResults.value;
                            searchResults.summary.dataSources.push('external_pathways');
                        }
                    }

                    // Calculate totals
                    searchResults.summary.totalResults = 
                        searchResults.results.lipids.length + 
                        searchResults.results.strains.length + 
                        searchResults.results.literature.length + 
                        searchResults.results.pathways.length;

                    searchResults.summary.searchTime = Date.now() - searchResults.summary.searchTime;

                    /*
                    // Cache for 30 minutes
                    await new Promise((resolve, reject) => {
                        this.redis.saveDataInCache(
                            request.headers.userId || 'system',
                            {
                                chatRoomId: cacheKey,
                                recieverId: 'cache',
                                message: JSON.stringify(searchResults),
                                createdAt: Date.now()
                            },
                            null,
                            (error, savedData) => {
                                if (error) {
                                    createLog(`Failed to cache comprehensive search results`, 'comprehensiveSearch', null, "strainSearchController");
                                }
                                resolve(savedData);
                            }
                        );
                    }); */

                    createLog(`Comprehensive search completed. Total results: ${searchResults.summary.totalResults}`, 'comprehensiveSearch', null, "strainSearchController");

                    return apiResponse.successResponseWithData(response, "STRAIN0034", {
                        ...searchResults,
                        cached: false
                    });

                } catch (error) {
                    createLog(`Error in comprehensiveSearch: ${error.message}`, 'comprehensiveSearch', error, "strainSearchController");
                    return apiResponse.ErrorResponse(response, "STRAIN0035");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-search/get-recommendations:
     *   post:
     *     tags:
     *       - StrainSearchController
     *     summary: Get recommendations based on search results
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *       - name: searchResults
     *         in: body
     *         type: object
     *         required: true
     *         description: Search results object
     *     responses:
     *       200:
     *         description: Recommendations generated successfully.
     */
    public getRecommendations(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0036", errors.array());
                    }

                    const { searchResults } = request.body;
                    
                    if (!searchResults) {
                        return apiResponse.ErrorResponse(response, "STRAIN0037");
                    }

                    createLog(`Generating recommendations for lipid: ${searchResults.lipidName}`, 'getRecommendations', null, "strainSearchController");

                    const recommendations = await this.generateRecommendations(searchResults);

                    return apiResponse.successResponseWithData(response, "STRAIN0038", {
                        recommendations,
                        generatedAt: new Date().toISOString()
                    });

                } catch (error) {
                    createLog(`Error in getRecommendations: ${error.message}`, 'getRecommendations', error, "strainSearchController");
                    return apiResponse.ErrorResponse(response, "STRAIN0039");
                }
            }
        ];
    }

    private async generateRecommendations(searchResults: SearchResults): Promise<Recommendation[]> {
        try {
            const recommendations: Recommendation[] = [];

            if (searchResults.matchingStrains && searchResults.matchingStrains.length > 0) {
                const topStrain = searchResults.matchingStrains[0];
                recommendations.push({
                    type: 'top_strain',
                    title: 'Recommended Production Strain',
                    description: `${topStrain.organism} shows highest compatibility for your requirements`,
                    confidence: topStrain.matchScore || 85,
                    actionItems: [
                        'Contact strain repository for acquisition',
                        'Review production protocols in literature',
                        'Conduct pilot fermentation trials',
                        'Optimize cultivation conditions'
                    ]
                });
            }

            if (searchResults.literatureData && searchResults.literatureData.recentPapers && searchResults.literatureData.recentPapers.length > 0) {
                recommendations.push({
                    type: 'research_strategy',
                    title: 'Research & Development Strategy',
                    description: `${searchResults.literatureData.recentPapers.length} recent publications provide optimization insights`,
                    confidence: 75,
                    actionItems: [
                        'Review latest optimization protocols',
                        'Identify novel genetic engineering approaches',
                        'Study competitive production methods',
                        'Plan collaborative research partnerships'
                    ]
                });
            }

            recommendations.push({
                type: 'regulatory_pathway',
                title: 'Regulatory Compliance Strategy',
                description: 'Ensure proper regulatory pathway for market approval',
                confidence: 90,
                actionItems: [
                    'Verify GRAS status requirements',
                    'Prepare safety documentation',
                    'Plan regulatory submission timeline',
                    'Engage with regulatory consultants'
                ]
            });

            createLog(`Generated ${recommendations.length} recommendations`, 'generateRecommendations', null, "strainSearchController");
            return recommendations;

        } catch (error) {
            createLog(`Error generating recommendations: ${error.message}`, 'generateRecommendations', error, "strainSearchController");
            return [];
        }
    }
}

export default strainSearchController;