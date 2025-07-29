import { createLog } from "../models/loggerModel";
import axios, { AxiosInstance } from 'axios';

interface LipidFilter {
    application?: string;
    purityRequirement?: number;
    minPurity?: number;
    maxMolecularWeight?: number;
    minMolecularWeight?: number;
    type?: string;
    [key: string]: any;
}

interface ProductionOrganism {
    organism: string;
    lipidName: string;
    productionCapacity: number;
    purityAchievable: number;
    applications: string[];
    optimalConditions: {
        temperature: number;
        pH: number;
        fermentationTime: number;
    };
    yield: string;
    references: string[];
    dataSource?: string;
    taxonomyId?: string;
    strain?: string;
}

interface Lipid {
    id: number;
    name: string;
    formula: string;
    molecularWeight: number;
    type: string;
    applications: string[];
    description: string;
    casNumber?: string;
    pubchemId?: string;
    properties?: {
        meltingPoint?: number;
        boilingPoint?: number;
        density?: number;
        solubility?: string;
    };
}

export class lipidDataService {
    private keggClient: AxiosInstance;
    private pubchemClient: AxiosInstance;
    private uniprotClient: AxiosInstance;
    private ncbiClient: AxiosInstance;

    constructor() {
        this.keggClient = axios.create({
            baseURL: 'http://rest.kegg.jp',
            timeout: 15000
        });

        this.pubchemClient = axios.create({
            baseURL: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug',
            timeout: 15000
        });

        this.uniprotClient = axios.create({
            baseURL: 'https://rest.uniprot.org',
            timeout: 15000
        });

        this.ncbiClient = axios.create({
            baseURL: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
            timeout: 15000
        });
    }
    
    /**
     * Find production organisms for a specific lipid using external APIs
     * @param lipidName - Name of the lipid
     * @param filters - Filter criteria (application, purity requirement)
     * @returns List of production organisms
     */
    async findProductionOrganisms(lipidName: string, filters: LipidFilter): Promise<ProductionOrganism[]> {
        try {
            createLog(`Finding production organisms for lipid: ${lipidName}`, 'findProductionOrganisms', null, "LipidDataService");
            
            const organisms: ProductionOrganism[] = [];
            
            // Strategy: Use multiple APIs to find organisms that produce the lipid
            const [
                keggOrganisms,
                uniprotOrganisms,
                literatureOrganisms
            ] = await Promise.allSettled([
                this.searchKEGGOrganisms(lipidName),
                this.searchUniProtOrganisms(lipidName),
                this.searchLiteratureOrganisms(lipidName)
            ]);

            // Process KEGG results
            if (keggOrganisms.status === 'fulfilled' && keggOrganisms.value) {
                organisms.push(...keggOrganisms.value);
            }

            // Process UniProt results
            if (uniprotOrganisms.status === 'fulfilled' && uniprotOrganisms.value) {
                organisms.push(...uniprotOrganisms.value);
            }

            // Process literature results
            if (literatureOrganisms.status === 'fulfilled' && literatureOrganisms.value) {
                organisms.push(...literatureOrganisms.value);
            }

            // Remove duplicates based on organism name
            const uniqueOrganisms = this.deduplicateOrganisms(organisms);
            
            // Filter based on provided criteria
            let filteredOrganisms = uniqueOrganisms;
            
            if (filters.application) {
                filteredOrganisms = filteredOrganisms.filter(org => 
                    org.applications.includes(filters.application!)
                );
            }
            
            if (filters.purityRequirement) {
                filteredOrganisms = filteredOrganisms.filter(org => 
                    org.purityAchievable >= filters.purityRequirement!
                );
            }
            
            createLog(`Found ${filteredOrganisms.length} production organisms for ${lipidName}`, 'findProductionOrganisms', null, "LipidDataService");
            return filteredOrganisms;
            
        } catch (error) {
            createLog(`Error finding production organisms: ${error.message}`, 'findProductionOrganisms', error, "LipidDataService");
            throw error;
        }
    }

    /**
     * Search KEGG database for organisms that produce the lipid
     */
    private async searchKEGGOrganisms(lipidName: string): Promise<ProductionOrganism[]> {
        try {
            createLog(`Searching KEGG for organisms producing ${lipidName}`, 'searchKEGGOrganisms', null, "LipidDataService");
            
            const organisms: ProductionOrganism[] = [];
            
            // Step 1: Find the compound in KEGG
            const findResponse = await this.keggClient.get(`/find/compound/${encodeURIComponent(lipidName)}`);
            const compoundLines = findResponse.data.split('\n').filter(line => line.trim());
            
            if (compoundLines.length === 0) {
                return organisms;
            }

            // Get the first compound ID
            const compoundId = compoundLines[0].split('\t')[0];
            
            // Step 2: Get pathways involving this compound
            const pathwayResponse = await this.keggClient.get(`/link/pathway/${compoundId}`);
            const pathwayLines = pathwayResponse.data.split('\n').filter(line => line.trim());
            
            // Step 3: For each pathway, get organisms
            for (const pathwayLine of pathwayLines.slice(0, 5)) { // Limit to 5 pathways
                const pathwayId = pathwayLine.split('\t')[1];
                
                try {
                    const organismResponse = await this.keggClient.get(`/link/organism/${pathwayId}`);
                    const organismLines = organismResponse.data.split('\n').filter(line => line.trim());
                    
                    for (const orgLine of organismLines) {
                        const parts = orgLine.split('\t');
                        if (parts.length >= 2) {
                            const orgCode = parts[1];
                            
                            // Get organism details
                            const orgInfoResponse = await this.keggClient.get(`/info/${orgCode}`);
                            const orgName = this.extractOrganismName(orgInfoResponse.data);
                            
                            organisms.push({
                                organism: orgName,
                                lipidName: lipidName,
                                productionCapacity: 70, // Default values since KEGG doesn't provide production data
                                purityAchievable: 85,
                                applications: ["research", "industrial"],
                                optimalConditions: {
                                    temperature: 30,
                                    pH: 7.0,
                                    fermentationTime: 72
                                },
                                yield: "Not specified",
                                references: [`KEGG: ${pathwayId}`],
                                dataSource: "KEGG",
                                taxonomyId: orgCode
                            });
                        }
                    }
                } catch (error) {
                    // Continue with next pathway if one fails
                    continue;
                }
            }
            
            return organisms;
            
        } catch (error) {
            createLog(`KEGG search error: ${error.message}`, 'searchKEGGOrganisms', error, "LipidDataService");
            return [];
        }
    }

    /**
     * Search UniProt for organisms associated with lipid metabolism
     */
    private async searchUniProtOrganisms(lipidName: string): Promise<ProductionOrganism[]> {
        try {
            createLog(`Searching UniProt for organisms producing ${lipidName}`, 'searchUniProtOrganisms', null, "LipidDataService");
            
            const organisms: ProductionOrganism[] = [];
            
            // Search for proteins involved in lipid metabolism
            const query = `${lipidName} AND (metabolism OR biosynthesis OR production) AND reviewed:true`;
            const response = await this.uniprotClient.get(
                `/uniprotkb/search?query=${encodeURIComponent(query)}&size=20&fields=accession,protein_name,organism_name,organism_id,cc_function,cc_pathway`
            );

            const uniqueOrganisms = new Map<string, any>();
            
            for (const protein of response.data.results || []) {
                const organismName = protein.organism?.scientificName;
                const organismId = protein.organism?.taxonId;
                
                if (organismName && !uniqueOrganisms.has(organismName)) {
                    // Check if the protein function mentions lipid production
                    const functionText = protein.comments?.find(c => c.commentType === 'FUNCTION')?.texts?.[0]?.value || '';
                    const pathwayText = protein.comments?.find(c => c.commentType === 'PATHWAY')?.texts?.[0]?.value || '';
                    
                    if (functionText.toLowerCase().includes('lipid') || 
                        functionText.toLowerCase().includes('fatty acid') ||
                        pathwayText.toLowerCase().includes('lipid') ||
                        pathwayText.toLowerCase().includes('fatty acid')) {
                        
                        uniqueOrganisms.set(organismName, {
                            organism: organismName,
                            lipidName: lipidName,
                            productionCapacity: 75,
                            purityAchievable: 88,
                            applications: this.determineApplications(organismName),
                            optimalConditions: this.getOptimalConditions(organismName),
                            yield: "Variable (see references)",
                            references: [`UniProt: ${protein.primaryAccession}`],
                            dataSource: "UniProt",
                            taxonomyId: organismId?.toString()
                        });
                    }
                }
            }
            
            organisms.push(...uniqueOrganisms.values());
            return organisms;
            
        } catch (error) {
            createLog(`UniProt search error: ${error.message}`, 'searchUniProtOrganisms', error, "LipidDataService");
            return [];
        }
    }

    /**
     * Search scientific literature for organisms that produce the lipid
     */
    private async searchLiteratureOrganisms(lipidName: string): Promise<ProductionOrganism[]> {
        try {
            createLog(`Searching literature for organisms producing ${lipidName}`, 'searchLiteratureOrganisms', null, "LipidDataService");
            
            const organisms: ProductionOrganism[] = [];
            
            // Search PubMed for recent papers on lipid production
            const query = `"${lipidName}" AND ("microbial production" OR "biosynthesis" OR "fermentation") AND ("yield" OR "productivity")`;
            const searchUrl = `/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=10&retmode=json&sort=relevance`;
            
            const searchResponse = await this.ncbiClient.get(searchUrl);
            const pmids = searchResponse.data.esearchresult?.idlist || [];
            
            if (pmids.length > 0) {
                // Fetch abstracts
                const fetchUrl = `/efetch.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=xml`;
                const fetchResponse = await this.ncbiClient.get(fetchUrl);
                
                // Parse XML to extract organism information
                const organismMatches = this.extractOrganismsFromLiterature(fetchResponse.data, lipidName);
                
                for (const match of organismMatches) {
                    organisms.push({
                        organism: match.organism,
                        lipidName: lipidName,
                        productionCapacity: match.yield ? 80 : 70,
                        purityAchievable: 90,
                        applications: ["industrial", "research"],
                        optimalConditions: {
                            temperature: 30,
                            pH: 6.5,
                            fermentationTime: 96
                        },
                        yield: match.yield || "See reference",
                        references: [`PMID: ${match.pmid}`],
                        dataSource: "PubMed Literature",
                        strain: match.strain
                    });
                }
            }
            
            return organisms;
            
        } catch (error) {
            createLog(`Literature search error: ${error.message}`, 'searchLiteratureOrganisms', error, "LipidDataService");
            return [];
        }
    }

    /**
     * Extract organism names from KEGG info response
     */
    private extractOrganismName(keggInfo: string): string {
        const lines = keggInfo.split('\n');
        for (const line of lines) {
            if (line.startsWith('name')) {
                return line.replace('name', '').trim();
            }
        }
        return 'Unknown organism';
    }

    /**
     * Extract organisms mentioned in literature abstracts
     */
    private extractOrganismsFromLiterature(xmlData: string, lipidName: string): any[] {
        const organisms = [];
        
        // Common production organisms to look for
        const knownProducers = [
            'Yarrowia lipolytica',
            'Rhodotorula toruloides',
            'Rhodosporidium toruloides',
            'Escherichia coli',
            'Saccharomyces cerevisiae',
            'Mortierella alpina',
            'Cryptococcus curvatus',
            'Lipomyces starkeyi',
            'Trichosporon oleaginosus',
            'Cunninghamella echinulata',
            'Chlorella',
            'Schizochytrium',
            'Aurantiochytrium'
        ];
        
        // Simple regex matching for organisms in abstracts
        for (const organism of knownProducers) {
            const regex = new RegExp(organism, 'gi');
            if (xmlData.match(regex)) {
                // Extract PMID
                const pmidMatch = xmlData.match(/<PMID[^>]*>(\d+)<\/PMID>/);
                const pmid = pmidMatch ? pmidMatch[1] : 'Unknown';
                
                // Try to extract yield information
                const yieldRegex = new RegExp(`${organism}[^.]*?(\\d+\\.?\\d*)\\s*(g\\/L|mg\\/L|%)[^.]*${lipidName}`, 'i');
                const yieldMatch = xmlData.match(yieldRegex);
                const yieldInfo = yieldMatch ? `${yieldMatch[1]} ${yieldMatch[2]}` : null;
                
                organisms.push({
                    organism: organism,
                    pmid: pmid,
                    yield: yieldInfo,
                    strain: null
                });
            }
        }
        
        return organisms;
    }

    /**
     * Determine applications based on organism type
     */
    private determineApplications(organismName: string): string[] {
        const name = organismName.toLowerCase();
        
        if (name.includes('escherichia') || name.includes('e. coli')) {
            return ["industrial", "research"];
        } else if (name.includes('yarrowia') || name.includes('saccharomyces')) {
            return ["food grade", "industrial", "pharmaceutical"];
        } else if (name.includes('chlorella') || name.includes('spirulina')) {
            return ["food grade", "nutraceutical", "cosmetics"];
        } else if (name.includes('mortierella')) {
            return ["nutraceutical", "pharmaceutical"];
        }
        
        return ["research", "industrial"];
    }

    /**
     * Get optimal conditions based on organism type
     */
    private getOptimalConditions(organismName: string): any {
        const name = organismName.toLowerCase();
        
        if (name.includes('escherichia') || name.includes('e. coli')) {
            return { temperature: 37, pH: 7.0, fermentationTime: 48 };
        } else if (name.includes('yarrowia')) {
            return { temperature: 28, pH: 6.5, fermentationTime: 72 };
        } else if (name.includes('saccharomyces')) {
            return { temperature: 30, pH: 5.5, fermentationTime: 72 };
        } else if (name.includes('chlorella')) {
            return { temperature: 25, pH: 6.8, fermentationTime: 168 };
        } else if (name.includes('mortierella')) {
            return { temperature: 20, pH: 6.0, fermentationTime: 120 };
        }
        
        return { temperature: 30, pH: 6.5, fermentationTime: 96 };
    }

    /**
     * Remove duplicate organisms and merge their data
     */
    private deduplicateOrganisms(organisms: ProductionOrganism[]): ProductionOrganism[] {
        const uniqueMap = new Map<string, ProductionOrganism>();
        
        for (const org of organisms) {
            const key = org.organism.toLowerCase();
            
            if (uniqueMap.has(key)) {
                const existing = uniqueMap.get(key)!;
                // Merge references
                existing.references = [...new Set([...existing.references, ...org.references])];
                // Keep higher production capacity
                if (org.productionCapacity > existing.productionCapacity) {
                    existing.productionCapacity = org.productionCapacity;
                }
                // Keep higher purity
                if (org.purityAchievable > existing.purityAchievable) {
                    existing.purityAchievable = org.purityAchievable;
                }
                // Merge applications
                existing.applications = [...new Set([...existing.applications, ...org.applications])];
                // Update data source
                existing.dataSource = `${existing.dataSource}, ${org.dataSource}`;
            } else {
                uniqueMap.set(key, { ...org });
            }
        }
        
        return Array.from(uniqueMap.values());
    }
    
    /**
     * Search for lipids based on query and filters
     * @param query - Search query
     * @param filters - Filter criteria
     * @returns List of matching lipids
     */
    async searchLipids(query: string, filters: LipidFilter): Promise<Lipid[]> {
        try {
            createLog(`Searching lipids with query: ${query}`, 'searchLipids', null, "LipidDataService");
            
            // TODO: Replace this mock implementation with your actual database queries
            // Example: const lipids = await LipidModel.find({ $text: { $search: query } });
            
            const mockLipids: Lipid[] = [
                {
                    id: 1,
                    name: "Oleic acid",
                    formula: "C18H34O2",
                    molecularWeight: 282.5,
                    type: "Fatty acid",
                    applications: ["food grade", "industrial", "pharmaceutical"],
                    description: "Monounsaturated omega-9 fatty acid",
                    casNumber: "112-80-1",
                    pubchemId: "445639",
                    properties: {
                        meltingPoint: 13.4,
                        boilingPoint: 360,
                        density: 0.895,
                        solubility: "Insoluble in water"
                    }
                },
                {
                    id: 2,
                    name: "Palmitic acid",
                    formula: "C16H32O2",
                    molecularWeight: 256.4,
                    type: "Fatty acid",
                    applications: ["food grade", "industrial"],
                    description: "Saturated fatty acid",
                    casNumber: "57-10-3",
                    pubchemId: "985",
                    properties: {
                        meltingPoint: 63,
                        boilingPoint: 351,
                        density: 0.853,
                        solubility: "Insoluble in water"
                    }
                },
                {
                    id: 3,
                    name: "Linoleic acid",
                    formula: "C18H32O2",
                    molecularWeight: 280.4,
                    type: "Fatty acid",
                    applications: ["food grade", "pharmaceutical"],
                    description: "Polyunsaturated omega-6 fatty acid",
                    casNumber: "60-33-3",
                    pubchemId: "5280450",
                    properties: {
                        meltingPoint: -5,
                        boilingPoint: 365,
                        density: 0.902,
                        solubility: "Insoluble in water"
                    }
                },
                {
                    id: 4,
                    name: "Arachidonic acid",
                    formula: "C20H32O2",
                    molecularWeight: 304.5,
                    type: "Fatty acid",
                    applications: ["nutraceutical", "pharmaceutical"],
                    description: "Polyunsaturated omega-6 fatty acid",
                    casNumber: "506-32-1",
                    pubchemId: "444899"
                },
                {
                    id: 5,
                    name: "DHA (Docosahexaenoic acid)",
                    formula: "C22H32O2",
                    molecularWeight: 328.5,
                    type: "Fatty acid",
                    applications: ["nutraceutical", "pharmaceutical", "infant formula"],
                    description: "Polyunsaturated omega-3 fatty acid",
                    casNumber: "6217-54-5",
                    pubchemId: "445580"
                }
            ];
            
            // Simple search implementation
            const searchResults = mockLipids.filter(lipid => 
                lipid.name.toLowerCase().includes(query.toLowerCase()) ||
                lipid.type.toLowerCase().includes(query.toLowerCase()) ||
                lipid.description.toLowerCase().includes(query.toLowerCase()) ||
                lipid.formula.toLowerCase().includes(query.toLowerCase())
            );
            
            // Apply filters
            let filteredResults = searchResults;
            
            if (filters.application) {
                filteredResults = filteredResults.filter(lipid => 
                    lipid.applications.includes(filters.application!)
                );
            }
            
            if (filters.type) {
                filteredResults = filteredResults.filter(lipid => 
                    lipid.type.toLowerCase() === filters.type.toLowerCase()
                );
            }
            
            if (filters.minMolecularWeight) {
                filteredResults = filteredResults.filter(lipid => 
                    lipid.molecularWeight >= filters.minMolecularWeight!
                );
            }
            
            if (filters.maxMolecularWeight) {
                filteredResults = filteredResults.filter(lipid => 
                    lipid.molecularWeight <= filters.maxMolecularWeight!
                );
            }
            
            createLog(`Found ${filteredResults.length} lipids matching query: ${query}`, 'searchLipids', null, "LipidDataService");
            return filteredResults;
            
        } catch (error) {
            createLog(`Error searching lipids: ${error.message}`, 'searchLipids', error, "LipidDataService");
            throw error;
        }
    }
    
    /**
     * Get detailed information about a specific lipid
     * @param lipidId - ID of the lipid
     * @returns Detailed lipid information
     */
    async getLipidById(lipidId: number): Promise<Lipid | null> {
        try {
            createLog(`Getting lipid details for ID: ${lipidId}`, 'getLipidById', null, "LipidDataService");
            
            // TODO: Replace with actual database query
            // Example: const lipid = await LipidModel.findById(lipidId);
            
            // Mock implementation
            const lipids = await this.searchLipids("", {});
            const lipid = lipids.find(l => l.id === lipidId);
            
            if (lipid) {
                createLog(`Found lipid: ${lipid.name}`, 'getLipidById', null, "LipidDataService");
            } else {
                createLog(`Lipid not found for ID: ${lipidId}`, 'getLipidById', null, "LipidDataService");
            }
            
            return lipid || null;
            
        } catch (error) {
            createLog(`Error getting lipid by ID: ${error.message}`, 'getLipidById', error, "LipidDataService");
            throw error;
        }
    }
    
    /**
     * Get lipid production statistics
     * @param lipidName - Name of the lipid
     * @returns Production statistics
     */
    async getProductionStatistics(lipidName: string): Promise<any> {
        try {
            createLog(`Getting production statistics for: ${lipidName}`, 'getProductionStatistics', null, "LipidDataService");
            
            // TODO: Implement actual statistics calculation
            // This would aggregate data from your production records
            
            const statistics = {
                lipidName,
                productionData: {
                    averageYield: "35.6 g/L",
                    maxYield: "45 g/L",
                    minYield: "22 g/L",
                    averagePurity: "92.5%",
                    topProducers: [
                        { organism: "Yarrowia lipolytica", yield: "45 g/L" },
                        { organism: "Rhodotorula toruloides", yield: "38 g/L" },
                        { organism: "E. coli (engineered)", yield: "32 g/L" }
                    ]
                },
                marketData: {
                    currentPrice: "$1,250/kg",
                    priceRange: "$950 - $1,500/kg",
                    demandTrend: "increasing",
                    majorApplications: ["Food industry", "Pharmaceuticals", "Cosmetics"]
                },
                researchTrends: {
                    publicationsLastYear: 156,
                    patentsLastYear: 23,
                    activeResearchGroups: 45
                }
            };
            
            return statistics;
            
        } catch (error) {
            createLog(`Error getting production statistics: ${error.message}`, 'getProductionStatistics', error, "LipidDataService");
            throw error;
        }
    }
}
export default new lipidDataService();