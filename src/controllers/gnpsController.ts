import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import axios from 'axios';
//import { Formula } from 'molecular-formula'; // npm install molecular-formula
//const { calculateMolecularMass } = require('molecular-mass');

// Custom molecular formula parser
interface FormulaElements {
    [element: string]: number;
}
const https = require('https');
//const axios = require('axios');
//const { MolecularFormula } = require('chemistry-formula'); // npm install chemistry-formula

interface NPAtlasCompound {
    npaid: string;
    original_name: string;
    mol_formula: string;
    origin_organism?: {
        genus: string;
        species: string;
        taxon?: {
            name: string;
            rank: string;
            ncbi_id?: number;
            ancestors?: Array<{
                name: string;
                rank: string;
            }>;
        };
    };
    synonyms: Array<{ name: string }>;
    external_ids: Array<{
        external_db_name: string;
        external_db_code: string;
    }>;
}

class GnpsController {
    constructor() {
        // Initialize any required properties
    }

    /**
     * Makes HTTP GET request to the specified URL
     * @param {string} hostname - The hostname
     * @param {string} path - The API path
     * @returns {Promise<Object>} - Promise resolving to parsed JSON response
     */
    private makeRequest(hostname: string, path: string): Promise<any> {
        return new Promise((resolve, reject) => {
            const options = {
                hostname: hostname,
                port: 443,
                path: path,
                method: 'GET',
                headers: {
                    'User-Agent': 'GNPS-USI-Search/1.0'
                }
            };
            console.log(`Making request to ${hostname}${path}`);
            const req = https.request(options, (res: any) => {
                let data = '';

                res.on('data', (chunk: any) => {
                    data += chunk;
                });

                res.on('end', () => {
                    try {
                        const jsonData = JSON.parse(data);
                        resolve(jsonData);
                    } catch (error: any) {
                        console.log(`Error parsing JSON response: ${data}`);
                        console.error(`Error parsing JSON response: ${error.message}`);
                        reject(new Error(`Failed to parse JSON: ${error.message}`));
                    }
                });
            });

            req.on('error', (error: any) => {
                console.error(`Request error: ${error.message}`);
                reject(new Error(`Request failed: ${error.message}`));
            });

            req.setTimeout(30000, () => {
                console.warn(`Request to ${hostname}${path} timed out after 30 seconds`);
                req.destroy();
                reject(new Error('Request timeout'));
            });

            req.end();
        });
    }

    /**
     * Search GNPS using USI via the metabolomics-usi API
     * @param {string} usi - Universal Spectrum Identifier
     * @returns {Promise<Object>} - Promise resolving to spectrum data
     */
    private async searchUSIMetabolomics(usi: string): Promise<any> {
        try {
            const baseUrl = 'metabolomics-usi.gnps2.org';
            const encodedUSI = encodeURIComponent(usi);
            const path = `/json/?usi1=${encodedUSI}`;
            console.log(`Searching USI: ${usi} at ${baseUrl}${path}`);
            const result = await this.makeRequest(baseUrl, path);
            return result;
        } catch (error: any) {
            throw new Error(`USI search failed: ${error.message}`);
        }
    }

    /**
     * Alternative search using GNPS direct API
     * @param {string} usi - Universal Spectrum Identifier
     * @returns {Promise<Object>} - Promise resolving to spectrum data
     */
    private async searchUSIDirect(usi: string): Promise<any> {
        try {
            const gnpsUrl = 'gnps.ucsd.edu';
            const encodedUSI = encodeURIComponent(usi);
            const path = `/ProteoSAFe/usi_json.jsp?usi=${encodedUSI}`;
            
            const result = await this.makeRequest(gnpsUrl, path);
            return result;
        } catch (error: any) {
            throw new Error(`GNPS USI search failed: ${error.message}`);
        }
    }

    /**
     * Validate USI format
     * @param {string} usi - Universal Spectrum Identifier to validate
     * @returns {boolean} - True if USI format appears valid
     */
    private validateUSI(usi: string): boolean {
        const usiPattern = /^mzspec:[^:]+:[^:]+:[^:]+$/;
        return usiPattern.test(usi);
    }

    /**
     * Format spectrum data for API response
     * @param {Object} data - Raw spectrum data from GNPS API
     * @returns {Object} - Formatted spectrum information
     */
    private formatSpectrumData(data: any): any {
        if (!data.peaks || data.peaks.length === 0) {
            return {
                message: 'No spectrum data found',
                raw_response: data
            };
        }

        return {
            spectrum_info: {
                peaks_count: data.peaks?.length || 0,
                precursor_mz: data.precursor_mz || null,
                precursor_charge: data.precursor_charge || null,
                spectrum_title: data.spectrum_title || null,
                collision_energy: data.collision_energy || null,
                instrument: data.instrument || null,
                source_file: data.source_file || null
            },
            peaks: data.peaks || [],
            metadata: {
                usi: data.usi || null,
                dataset_id: data.dataset_id || null,
                scan_number: data.scan_number || null
            },
            raw_data: data
        };
    }

    /**
     * @swagger
     * /gnps/search-by-usi:
     *   post:
     *     tags:
     *       - GnpsController
     *     summary: Search GNPS database using Universal Spectrum Identifier (USI)
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Authentication token
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               usi:
     *                 type: string
     *                 description: Universal Spectrum Identifier
     *                 example: "mzspec:GNPS:TASK-1234567890-example.mzML:scan:123"
     *             required:
     *               - usi
     *     responses:
     *       200:
     *         description: Spectrum data retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 message:
     *                   type: string
     *                 data:
     *                   type: object
     *       400:
     *         description: Invalid USI format or validation error
     *       404:
     *         description: Spectrum not found
     *       500:
     *         description: Internal server error
     */
    public searchByUSI(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", errors.array());
                    }

                    const { usi } = request.body;

                    // Validate USI is provided
                    if (!usi || typeof usi !== 'string' || !usi.trim()) {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", [
                            { msg: "USI is required and must be a non-empty string", param: "usi" }
                        ]);
                    }

                    // Validate USI format
                    /*if (!this.validateUSI(usi.trim())) {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", [
                            { msg: "Invalid USI format. Expected format: mzspec:collection:identifier:scan", param: "usi" }
                        ]);
                    }*/
                    console.log(`Received USI: ${usi.trim()}`);

                    try {
                        // Try primary search method
                        let preUSi = "mzspec:GNPS:GNPS-LIBRARY:accession:"
                        let result = await this.searchUSIMetabolomics(preUSi+usi.trim());
                        const formattedData = this.formatSpectrumData(result);
                        console.log('Primary search result:', result);
                        console.log('Formatted spectrum data:', formattedData);
                        return apiResponse.successResponseWithData(
                            response, 
                            "GNPS0004", 
                            formattedData
                        );
                    } catch (primaryError: any) {
                        // Try fallback method
                        try {
                            let result = await this.searchUSIMetabolomics(usi.trim());
                            const formattedData = this.formatSpectrumData(result);
                            console.warn('Primary search failed, using fallback:', primaryError.message);
                            console.warn('Fallback search result:', result);
                            
                            return apiResponse.successResponseWithData(
                                response, 
                                "GNPS0004", 
                                formattedData
                            );
                        } catch (fallbackError: any) {
                            console.error('GNPS USI Search Error:', fallbackError);
                            return apiResponse.ErrorResponse(response, "GNPS0001");
                        }
                    }

                } catch (err: any) {
                    console.error('GNPS USI Search Error:', err);
                    return apiResponse.ErrorResponse(response, "GNPS0001");
                }
            }
        ];
    }

    /**
     * @swagger
     * /gnps/validate-usi:
     *   post:
     *     tags:
     *       - GnpsController
     *     summary: Validate Universal Spectrum Identifier (USI) format
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Authentication token
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               usi:
     *                 type: string
     *                 description: Universal Spectrum Identifier to validate
     *             required:
     *               - usi
     *     responses:
     *       200:
     *         description: USI validation result
     */
    public validateUSIFormat(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = null;//validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", errors.array());
                    }

                    const { usi } = request.body;

                    if (!usi || typeof usi !== 'string') {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", [
                            { msg: "USI is required and must be a string", param: "usi" }
                        ]);
                    }

                    const isValid = this.validateUSI(usi.trim());
                    let validationResult = {
                        usi: usi.trim(),
                        is_valid: isValid,
                        format_info: {
                            expected_format: "mzspec:collection:identifier:scan",
                            pattern: "^mzspec:[^:]+:[^:]+:[^:]+$"
                        }
                    };

                    return apiResponse.successResponseWithData(
                        response, 
                        isValid ? "GNPS0010" : "GNPS0011", 
                        validationResult
                    );

                } catch (err: any) {
                    console.error('GNPS USI Validation Error:', err);
                    return apiResponse.ErrorResponse(response, "GNPS0001");
                }
            }
        ];
    }

    /**
     * @swagger
     * /gnps/get-spectrum-info:
     *   get:
     *     tags:
     *       - GnpsController
     *     summary: Get general information about GNPS spectrum search capabilities
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Authentication token
     *     responses:
     *       200:
     *         description: GNPS information retrieved successfully
     */
    public getSpectrumInfo(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "GNPS0001", errors.array());
                    }

                    const gnpsInfo = {
                        service: "GNPS (Global Natural Products Social Molecular Networking)",
                        description: "Mass spectrometry data sharing and analysis platform",
                        usi_format: {
                            description: "Universal Spectrum Identifier format",
                            pattern: "mzspec:collection:identifier:scan",
                            example: "mzspec:GNPS:TASK-1234567890-example.mzML:scan:123"
                        },
                        supported_operations: [
                            "Search spectrum by USI",
                            "Validate USI format",
                            "Retrieve spectrum metadata and peaks"
                        ],
                        api_endpoints: {
                            primary: "metabolomics-usi.gnps2.org",
                            fallback: "gnps.ucsd.edu"
                        }
                    };

                    return apiResponse.successResponseWithData(response, "GNPS0004", gnpsInfo);

                } catch (err: any) {
                    console.error('GNPS Info Error:', err);
                    return apiResponse.ErrorResponse(response, "GNPS0001");
                }
            }
        ];
    }

    /* ########################################################################################################################
         ##########
         */
public findStrainsBySmiles(): any {
    return [
        authenticateJWT,
        async (request: Request, response: Response) => {
            try {
                const errors = validationResult(request);
                if (!errors.isEmpty()) {
                    return apiResponse.validationErrorWithData(response, "GNP0001", errors.array());
                }
               // console.log("Received request body:", request);
               // console.log("Received request body:", request.body);
                const { smiles } = request.body;
                
                // Validate SMILES format
                if (!smiles || typeof smiles !== 'string' || !smiles.trim()) {
                    return apiResponse.validationErrorWithData(
                        response, 
                        "GNP0004", 
                        ["Invalid SMILES format. Provide a valid SMILES string"]
                    );
                }
                 console.log("convertSmilesToInChIKey:");
                // Convert SMILES to InChIKey
                const inchikey = await this.convertSmilesToInChIKey(smiles.trim());
                if (!inchikey) {
                    return apiResponse.ErrorResponse(response, "GNP0005");
                }
                
                // Find ALL compounds using InChIKey
                const compounds = await this.findCompoundsByInChIKey(inchikey);
                if (!compounds || compounds.length === 0) {
                    return apiResponse.ErrorResponse(response, "GNP0006");
                }
                
                // Extract strains from all compounds
                const results = compounds.map(compound => ({
                    compoundName: compound.original_name,
                    npaid: compound.npaid,
                    strain: this.extractMicrobialStrain(compound) || 'No microbial strain identified'
                }));
                
                return apiResponse.successResponseWithData(response, "GNP0002", {
                    smiles,
                    inchikey,
                    compounds: results
                });

            } catch (error: any) {
                console.error(error);
                return apiResponse.ErrorResponse(response, "GNP0003");
            }
        }
    ]
}

// Updated helper method to return all compounds
private async findCompoundsByInChIKey(inchikey: string): Promise<NPAtlasCompound[]> {
    try {
        const response = await axios.get(
            'https://www.npatlas.org/api/v1/compounds',
            {
                params: { q: inchikey },
                timeout: 10000
            }
        );
        
        // Return all matching compounds
        return response.data || [];
    } catch (error) {
        console.error('NPAtlas search by InChIKey error:', error);
        return [];
    }
}
// New helper methods
private async convertSmilesToInChIKey(smiles: string): Promise<string | null> {
    try {
        const response = await axios.get(
            `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smiles)}/property/InChIKey/JSON`,
            { timeout: 10000 }
        );
       console.error(`PubChem response: ${JSON.stringify(response.data)}`, 'convertSmilesToInChIKey', null, "GNPSController");
        const result = response.data?.PropertyTable?.Properties?.[0]?.InChIKey;
        return result || null;
    } catch (error) {
        console.error('PubChem conversion error:', error);
        return null;
    }
}


public findStrainsByFormula(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        return apiResponse.validationErrorWithData(response, "GNP0001", errors.array());
                    }

                    const { formula } = request.body;
                    
                    // Step 1: Validate formula format
                    if (!this.isValidFormula(formula)) {
                        return apiResponse.validationErrorWithData(
                            response, 
                            "GNP0004", 
                            ["Invalid molecular formula format. Use standard notation like C21H23NO5"]
                        );
                    }
                    
                    // Step 2: Calculate molecular properties
                    const massData = this.calculateMolecularWeight(formula);
                    const unsaturation = this.calculateUnsaturation(formula);
                    
                    // Step 3: Find microbial strains using NPAtlas
                    const strains = await this.findMicrobialStrains(formula);

                    return apiResponse.successResponseWithData(response, "GNP0002", {
                        formula,
                        massData,
                        unsaturation,
                        strains
                    });

                } catch (error: any) {
                    console.error(error);
                    return apiResponse.ErrorResponse(response, "GNP0003");
                }
            }
        ]
    }

    // Helper methods
    private isValidFormula(formula: string): boolean {
        return /^([A-Z][a-z]?\d*)+$/.test(formula);
    }

    private calculateMolecularWeight(formula: string) {
        const elements = this.parseFormula(formula);
        const atomicMasses: Record<string, number> = {
            C: 12.0000, H: 1.0078, N: 14.0031, O: 15.9949,
            P: 30.9738, S: 31.9721, F: 18.9984, Cl: 35.453,
            Br: 79.904, I: 126.9045, Na: 22.9898, K: 39.0983
        };

        let monoisotopicMass = 0;

        for (const [element, count] of Object.entries(elements)) {
            if (atomicMasses[element]) {
                monoisotopicMass += atomicMasses[element] * count;
            }
        }

        return {
            monoisotopicMass: parseFloat(monoisotopicMass.toFixed(4)),
        };
    }

    private parseFormula(formula: string): Record<string, number> {
        const elements: Record<string, number> = {};
        const regex = /([A-Z][a-z]?)(\d*)/g;
        let match;
        
        while ((match = regex.exec(formula)) !== null) {
            const element = match[1];
            const count = match[2] ? parseInt(match[2], 10) : 1;
            elements[element] = (elements[element] || 0) + count;
        }
        
        return elements;
    }

    private calculateUnsaturation(formula: string) {
        const elements = this.parseFormula(formula);
        const c = elements.C || 0;
        const h = elements.H || 0;
        const n = elements.N || 0;
        const halogens = (elements.F || 0) + (elements.Cl || 0) + 
                         (elements.Br || 0) + (elements.I || 0);
        
        return (2*c + 2 - h - halogens + n) / 2;
    }

    private async findMicrobialStrains(formula: string) {
        try {
            // Step 1: Search NPAtlas for compounds by formula
            const compounds = await this.searchNPAtlas(formula);
            console.log(`Found ${compounds.length} compounds for formula ${formula}`);
            if (compounds.length === 0) {
                console.warn(`No compounds found for formula: ${formula}`);
                return [];
            }
            console.log(`Compounds found: ${compounds.map(c => c.original_name).join(', ')}`);
            // Step 2: Get detailed information for each compound
            const detailedCompounds = await Promise.all(
                compounds.map(compound => 
                    this.getNPAtlasCompoundDetails(compound.npaid)
            ));
            console.log(`Retrieved details for ${detailedCompounds.length} compounds`);
            if (detailedCompounds.length === 0) {
                console.warn(`No detailed compounds found for formula: ${formula}`);
                return [];
            }
            console.log(`Detailed compounds: ${detailedCompounds.map(c => c.original_name).join(', ')}`);
            // Step 3: Extract and filter microbial strains
            const strains = new Set<string>();
            
            detailedCompounds.forEach(compound => {
                const strainInfo = this.extractMicrobialStrain(compound);
                if (strainInfo) strains.add(strainInfo);
            });
            
            return Array.from(strains);
        } catch (error) {
            console.error('Error finding microbial strains:', error);
            return [];
        }
    }

    private async searchNPAtlas(formula: string): Promise<NPAtlasCompound[]> {
        try {
            const response = await axios.get(
                'https://www.npatlas.org/api/v1/compounds',
                {
                    params: { molecular_formula: formula },
                    timeout: 10000
                }
            );
            return response.data || [];
        } catch (error) {
            console.error('NPAtlas search error:', error);
            return [];
        }
    }

    private async getNPAtlasCompoundDetails(npaid: string): Promise<NPAtlasCompound> {
        try {
            const response = await axios.get(
                `https://www.npatlas.org/api/v1/compound/${npaid}`,
                { timeout: 10000 }
            );
            return response.data;
        } catch (error) {
            console.error('NPAtlas details error:', error);
            return {} as NPAtlasCompound;
        }
    }

    private extractMicrobialStrain(compound: NPAtlasCompound): string | null {
        try {
            // Case 1: Direct origin organism information
            if (compound.origin_organism) {
                const org = compound.origin_organism;
                
                // Extract binomial name (genus + species)
                if (org.genus && org.species) {
                    return `${org.genus} ${org.species}`.trim();
                }
                
                // Try to get from taxon hierarchy
                if (org.taxon) {
                    // Look for species-level classification
                    if (org.taxon.rank === 'species') {
                        return org.taxon.name;
                    }
                    
                    // Look through ancestors for species
                    if (org.taxon.ancestors) {
                        const speciesAncestor = org.taxon.ancestors.find(
                            a => a.rank === 'species'
                        );
                        if (speciesAncestor) {
                            return speciesAncestor.name;
                        }
                    }
                    
                    // Fallback to taxon name
                    return org.taxon.name;
                }
            }
            
            // Case 2: Try to find microbial references in synonyms
            if (compound.synonyms) {
                const microbialSynonyms = compound.synonyms
                    .filter(s => 
                        /bacter|fung|microb|strepto|staphylo|bacillus|pseudomonas/i.test(s.name)
                    ).map(s => s.name);
                
                if (microbialSynonyms.length > 0) {
                    return microbialSynonyms[0];
                }
            }
            
            // Case 3: Check external IDs for microbial sources
            if (compound.external_ids) {
                const mibigRef = compound.external_ids.find(
                    id => id.external_db_name === 'mibig'
                );
                if (mibigRef) {
                    return `MIBIG: ${mibigRef.external_db_code}`;
                }
            }
            
            return null;
        } catch (error) {
            console.error('Strain extraction error:', error);
            return null;
        }
    }
}

export default GnpsController;