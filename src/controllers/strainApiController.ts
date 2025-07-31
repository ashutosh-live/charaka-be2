import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import { createLog } from "../models/loggerModel";
import Redis from "../helpers/redis";
import axios, { AxiosInstance } from 'axios';

interface APIConfig {
    pubchem: {
        baseURL: string;
        timeout: number;
    };
    uniprot: {
        baseURL: string;
        timeout: number;
    };
    crossref: {
        baseURL: string;
        timeout: number;
    };
    ncbi: {
        baseURL: string;
        timeout: number;
    };
}

class strainApiController {
    private apiConfig: APIConfig;
    private pubchemClient: AxiosInstance;
    private uniprotClient: AxiosInstance;
    private crossrefClient: AxiosInstance;
    private redis: Redis;

    constructor() {
        this.redis = new Redis();
        
        this.apiConfig = {
            pubchem: {
                baseURL: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug',
                timeout: 10000
            },
            uniprot: {
                baseURL: 'https://rest.uniprot.org',
                timeout: 10000
            },
            crossref: {
                baseURL: 'https://api.crossref.org',
                timeout: 10000
            },
            ncbi: {
                baseURL: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
                timeout: 10000
            }
        };

        this.initializeAPIClients();
    }

    private initializeAPIClients(): void {
        this.pubchemClient = axios.create({
            baseURL: this.apiConfig.pubchem.baseURL,
            timeout: this.apiConfig.pubchem.timeout,
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Lipid-Strain-Matcher-API/1.0'
            }
        });

        this.uniprotClient = axios.create({
            baseURL: this.apiConfig.uniprot.baseURL,
            timeout: this.apiConfig.uniprot.timeout,
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Lipid-Strain-Matcher-API/1.0'
            }
        });

        this.crossrefClient = axios.create({
            baseURL: this.apiConfig.crossref.baseURL,
            timeout: this.apiConfig.crossref.timeout,
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Lipid-Strain-Matcher-API/1.0 (mailto:admin@example.com)'
            }
        });

        this.addRetryInterceptors();
    }

    private addRetryInterceptors(): void {
        const retryConfig = {
            retries: 3,
            retryDelay: (retryCount: number) => retryCount * 1000,
            retryCondition: (error: any) => {
                return error.code === 'ECONNABORTED' || 
                       (error.response && error.response.status >= 500);
            }
        };

        [this.pubchemClient, this.uniprotClient, this.crossrefClient].forEach(client => {
            client.interceptors.response.use(
                (response) => response,
                async (error) => {
                    const config = error.config;
                    config.retryCount = config.retryCount || 0;

                    if (config.retryCount < retryConfig.retries && retryConfig.retryCondition(error)) {
                        config.retryCount++;
                        const delay = retryConfig.retryDelay(config.retryCount);

                        let msg = `API request failed, retrying in ${delay}ms (attempt ${config.retryCount})`;
                        createLog(msg, 'addRetryInterceptors', null, "strainApiController");
                        await new Promise(resolve => setTimeout(resolve, delay));
                        return client.request(config);
                    }

                    return Promise.reject(error);
                }
            );
        });
    }

    /**
     * @swagger
     * /strain-api/pubchem-data:
     *   post:
     *     tags:
     *       - StrainApiController
     *     summary: Fetch PubChem data for a lipid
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
     *     responses:
     *       200:
     *         description: PubChem data retrieved successfully.
     */
    public fetchPubChemData(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0001", errors.array());
                    }

                    const { lipidName } = request.body;
                    if (!lipidName) {
                        return apiResponse.ErrorResponse(response, "STRAIN0002");
                    }

                    const cacheKey = `pubchem_${lipidName}`;
                    
                    const cachedData = false;
                    /*
                    // Try to get from cache using Redis
                    const cachedData = await new Promise((resolve, reject) => {
                        this.redis.getChatRoomFromCache(cacheKey, (error, result) => {
                            if (error || !result || result.length === 0) {
                                resolve(null);
                            } else {
                                resolve(result[0]);
                            }
                        });
                    });*/

                    if (cachedData) {
                        let msg = `PubChem data retrieved from cache for: ${lipidName}`;
                        createLog(msg, 'addRetryInterceptors', null, "strainApiController");
                        return apiResponse.successResponseWithData(response, "STRAIN0003", cachedData);
                    }

                    let msg = `Fetching PubChem data for: ${lipidName}`;
                    createLog(msg, 'addRetryInterceptors', null, "strainApiController");

                    const apiResponse2 = await this.pubchemClient.get(
                        `/compound/name/${encodeURIComponent(lipidName)}/property/MolecularFormula,MolecularWeight,InChI,CanonicalSMILES/JSON`
                    );

                    const properties = apiResponse2.data.PropertyTable?.Properties?.[0];
                    const result = {
                        source: 'PubChem',
                        lipidName,
                        molecularFormula: properties?.MolecularFormula,
                        molecularWeight: properties?.MolecularWeight,
                        canonicalSMILES: properties?.CanonicalSMILES,
                        inchi: properties?.InChI,
                        pubchemCID: properties?.CID,
                        retrievedAt: new Date().toISOString()
                    };

                    /*
                    // Save to cache using Redis
                    await new Promise((resolve, reject) => {
                        this.redis.saveDataInCache(
                            request.headers.userId || 'system',
                            {
                                chatRoomId: cacheKey,
                                recieverId: 'cache',
                                message: JSON.stringify(result),
                                createdAt: Date.now()
                            },
                            null,
                            (error, savedData) => {
                                if (error) {
                                    createLog(`Failed to cache PubChem data for ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                                }
                                resolve(savedData);
                            }
                        );
                    }); */

                    createLog(`Successfully retrieved PubChem data for ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.successResponseWithData(response, "STRAIN0004", result);

                } catch (error) {
                    createLog(`PubChem API error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0005");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-api/uniprot-data:
     *   post:
     *     tags:
     *       - StrainApiController
     *     summary: Fetch UniProt data for a lipid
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
     *     responses:
     *       200:
     *         description: UniProt data retrieved successfully.
     */
    public fetchUniProtData(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0006", errors.array());
                    }

                    const { lipidName } = request.body;
                    if (!lipidName) {
                        return apiResponse.ErrorResponse(response, "STRAIN0007");
                    }

                    const cacheKey = `uniprot_${lipidName}`;
                    const cachedData = false;
                    /*
                    // Try to get from cache
                    const cachedData = await new Promise((resolve, reject) => {
                        this.redis.getChatRoomFromCache(cacheKey, (error, result) => {
                            if (error || !result || result.length === 0) {
                                resolve(null);
                            } else {
                                resolve(JSON.parse(result[0].message));
                            }
                        });
                    });*/

                    if (cachedData) {
                        createLog(`UniProt data retrieved from cache for ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                        return apiResponse.successResponseWithData(response, "STRAIN0008", cachedData);
                    }

                    createLog(`Fetching UniProt data for: ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");

                    const query = `${lipidName} AND metabolism AND reviewed:true`;
                    const apiResponse2 = await this.uniprotClient.get(
                        `/uniprotkb/search?query=${encodeURIComponent(query)}&size=10&format=json&fields=accession,protein_name,organism_name,cc_function`
                    );

                    const result = {
                        source: 'UniProt',
                        lipidName,
                        relatedProteins: apiResponse2.data.results?.slice(0, 5).map((protein: any) => ({
                            id: protein.primaryAccession,
                            name: protein.proteinDescription?.recommendedName?.fullName?.value,
                            organism: protein.organism?.scientificName,
                            function: protein.comments?.find((c: any) => c.commentType === 'FUNCTION')?.texts?.[0]?.value
                        })) || [],
                        totalResults: apiResponse2.data.results?.length || 0,
                        retrievedAt: new Date().toISOString()
                    };
                    
                    /*
                    // Save to cache
                    await new Promise((resolve, reject) => {
                        this.redis.saveDataInCache(
                            request.headers.userId || 'system',
                            {
                                chatRoomId: cacheKey,
                                recieverId: 'cache',
                                message: JSON.stringify(result),
                                createdAt: Date.now()
                            },
                            null,
                            (error, savedData) => {
                                if (error) {
                                    createLog(`Failed to cache UniProt data for ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                                }
                                resolve(savedData);
                            }
                        );
                    }); */

                    createLog(`Successfully retrieved UniProt data for ${lipidName} (${result.totalResults} proteins)`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.successResponseWithData(response, "STRAIN0009", result);

                } catch (error) {
                    createLog(`UniProt API error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0010");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-api/literature-data:
     *   post:
     *     tags:
     *       - StrainApiController
     *     summary: Fetch literature data for a lipid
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
     *     responses:
     *       200:
     *         description: Literature data retrieved successfully.
     */
    public fetchLiteratureData(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0011", errors.array());
                    }

                    const { lipidName } = request.body;
                    if (!lipidName) {
                        return apiResponse.ErrorResponse(response, "STRAIN0012");
                    }

                    const cacheKey = `crossref_${lipidName}`;
                    const cachedData = false;
                    /*
                    // Try to get from cache
                    const cachedData = await new Promise((resolve, reject) => {
                        this.redis.getChatRoomFromCache(cacheKey, (error, result) => {
                            if (error || !result || result.length === 0) {
                                resolve(null);
                            } else {
                                resolve(JSON.parse(result[0].message));
                            }
                        });
                    });
                    */

                    if (cachedData) {
                        createLog(`Literature data retrieved from cache for: ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                        return apiResponse.successResponseWithData(response, "STRAIN0013", cachedData);
                    }

                    createLog(`Fetching literature data for: ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");

                    const query = `${lipidName} microbial production biotechnology`;
                    const apiResponse2 = await this.crossrefClient.get(
                        `/works?query=${encodeURIComponent(query)}&rows=10&sort=published&order=desc`
                    );

                    const result = {
                        source: 'CrossRef',
                        lipidName,
                        recentPapers: apiResponse2.data.message?.items?.map((item: any) => ({
                            title: Array.isArray(item.title) ? item.title[0] : item.title,
                            authors: item.author?.slice(0, 3).map((a: any) => `${a.given || ''} ${a.family || ''}`).join(', ') + 
                                    (item.author?.length > 3 ? ' et al.' : ''),
                            journal: Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title'],
                            year: item.published?.['date-parts']?.[0]?.[0],
                            doi: item.DOI,
                            url: item.URL,
                            citationCount: item['is-referenced-by-count']
                        })).filter((paper: any) => paper.title && paper.year) || [],
                        totalResults: apiResponse2.data.message?.['total-results'] || 0,
                        retrievedAt: new Date().toISOString()
                    };

                    /*
                    // Save to cache
                    await new Promise((resolve, reject) => {
                        this.redis.saveDataInCache(
                            request.headers.userId || 'system',
                            {
                                chatRoomId: cacheKey,
                                recieverId: 'cache',
                                message: JSON.stringify(result),
                                createdAt: Date.now()
                            },
                            null,
                            (error, savedData) => {
                                if (error) {
                                    createLog(`Failed to cache literature data for ${lipidName}`, 'addRetryInterceptors', null, "strainApiController");
                                    
                                }
                                resolve(savedData);
                            }
                        );
                    }); */

                    createLog(`Successfully retrieved literature data for ${lipidName} (${result.recentPapers.length} papers)`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.successResponseWithData(response, "STRAIN0014", result);

                } catch (error) {
                    createLog(`CrossRef API error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0015");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-api/search-literature:
     *   post:
     *     tags:
     *       - StrainApiController
     *     summary: Search literature for a query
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
     *       - name: limit
     *         in: body
     *         type: number
     *         required: false
     *         description: Number of results to return
     *     responses:
     *       200:
     *         description: Literature search completed successfully.
     */
    public searchLiterature(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0016", errors.array());
                    }

                    const { query, limit = 20 } = request.body;
                    if (!query) {
                        return apiResponse.ErrorResponse(response, "STRAIN0017");
                    }

                    createLog(`Searching literature for: ${query}`, 'addRetryInterceptors', null, "strainApiController");

                    const apiRes = await this.crossrefClient.get(
                        `/works?query=${encodeURIComponent(query)}&rows=${limit}&sort=relevance&order=desc`
                    );

                    const papers = apiRes.data.message?.items?.map((item: any) => ({
                        title: Array.isArray(item.title) ? item.title[0] : item.title,
                        authors: item.author?.slice(0, 3).map((a: any) => `${a.given || ''} ${a.family || ''}`).join(', ') + 
                                (item.author?.length > 3 ? ' et al.' : ''),
                        journal: Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title'],
                        year: item.published?.['date-parts']?.[0]?.[0],
                        doi: item.DOI,
                        relevanceScore: item.score,
                        citationCount: item['is-referenced-by-count'] || 0,
                        abstract: item.abstract || null,
                        url: item.URL
                    })).filter((paper: any) => paper.title) || [];

                    createLog(`Literature search completed for ${query}. Found ${papers.length} papers`, 'addRetryInterceptors', null, "strainApiController");
                    const result = {
                        query,
                        papers,
                        totalResults: apiRes.data.message?.['total-results'] || 0,
                        retrievedAt: new Date().toISOString()
                    };

                    return apiResponse.successResponseWithData(response, "STRAIN0018", result);

                } catch (error) {
                    createLog(`Literature search error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0019");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-api/search-pathways:
     *   post:
     *     tags:
     *       - StrainApiController
     *     summary: Search metabolic pathways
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
     *     responses:
     *       200:
     *         description: Pathway search completed successfully.
     */
    public searchPathways(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "STRAIN0020", errors.array());
                    }

                    const { query } = request.body;
                    if (!query) {
                        return apiResponse.ErrorResponse(response, "STRAIN0021");
                    }

                    createLog(`Searching pathways for: ${query}`, 'addRetryInterceptors', null, "strainApiController");

                    // Mock implementation - replace with actual KEGG API integration
                    const mockPathways = [
                        {
                            pathwayId: 'map00061',
                            name: 'Fatty acid biosynthesis',
                            organisms: ['Escherichia coli', 'Saccharomyces cerevisiae'],
                            relevance: 'high',
                            description: 'Biosynthesis pathway for fatty acids',
                            geneCount: 15,
                            enzymes: ['ACC1', 'FAS1', 'FAS2']
                        },
                        {
                            pathwayId: 'map01212',
                            name: 'Fatty acid metabolism',
                            organisms: ['Yarrowia lipolytica', 'Rhodotorula toruloides'],
                            relevance: 'high',
                            description: 'Metabolic pathways for fatty acid processing',
                            geneCount: 25,
                            enzymes: ['LPAAT', 'DGAT1', 'PDAT']
                        }
                    ];

                    const relevantPathways = mockPathways.filter(pathway => 
                        pathway.name.toLowerCase().includes(query.toLowerCase()) ||
                        pathway.description.toLowerCase().includes(query.toLowerCase())
                    );

                    return apiResponse.successResponseWithData(response, "STRAIN0022", relevantPathways);

                } catch (error) {
                    createLog(`Pathway search error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0023");
                }
            }
        ];
    }

    /**
     * @swagger
     * /strain-api/health-check:
     *   get:
     *     tags:
     *       - StrainApiController
     *     summary: Check health status of external APIs
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *     responses:
     *       200:
     *         description: Health check completed successfully.
     */
    public checkAPIHealth(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const healthStatus = {
                        pubchem: false,
                        uniprot: false,
                        crossref: false,
                        timestamp: new Date().toISOString()
                    };

                    try {
                        await this.pubchemClient.get('/compound/name/water/property/MolecularWeight/JSON');
                        healthStatus.pubchem = true;
                    } catch (error) {
                        createLog(`PubChem health check failed: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    }

                    try {
                        await this.uniprotClient.get('/uniprotkb/search?query=water&size=1&format=json');
                        healthStatus.uniprot = true;
                    } catch (error) {
                        createLog(`UniProt health check failed: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    }

                    try {
                        await this.crossrefClient.get('/works?query=water&rows=1');
                        healthStatus.crossref = true;
                    } catch (error) {
                        createLog(`CrossRef health check failed: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    }

                    return apiResponse.successResponseWithData(response, "STRAIN0024", healthStatus);

                } catch (error) {
                    createLog(`Health check error: ${error.message}`, 'addRetryInterceptors', null, "strainApiController");
                    return apiResponse.ErrorResponse(response, "STRAIN0025");
                }
            }
        ];
    }
}

export default strainApiController;