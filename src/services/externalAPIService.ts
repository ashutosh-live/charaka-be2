// ==================================================
// FILE: services/externalAPIService.ts
// Example implementation that reuses your strainApiController logic
// ==================================================

import strainApiController from '../controllers/strainApiController';
import axios from 'axios';
import { createLog } from "../models/loggerModel";
import lipidDataService from "./lipidDataService";

 class externalAPIService {
    private strainApiControllerInstance: strainApiController;

    constructor() {
        this.strainApiControllerInstance = new strainApiController();
    }

    public async fetchPubChemData(lipidName: string): Promise<any> {
       
        try {
            const pubchemClient = axios.create({
                baseURL: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug',
                timeout: 10000,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Lipid-Strain-Matcher-API/1.0'
                }
            });

            const response = await pubchemClient.get(
                `/compound/name/${encodeURIComponent(lipidName)}/property/MolecularFormula,MolecularWeight,InChI,CanonicalSMILES/JSON`
            );
             console.log("Received response body:", response);
            console.log(`PubChem response: ${JSON.stringify(response.data)}`, 'fetchPubChemData', null, "ExternalAPIService");
            const properties = response.data.PropertyTable?.Properties?.[0];
            return {
                source: 'PubChem',
                lipidName,
                molecularFormula: properties?.MolecularFormula,
                molecularWeight: properties?.MolecularWeight,
                canonicalSMILES: properties?.CanonicalSMILES,
                inchi: properties?.InChI,
                pubchemCID: properties?.CID,
                retrievedAt: new Date().toISOString()
            };
        } catch (error) {
            createLog(`PubChem API error: ${error.message}`, 'fetchPubChemData', error, "ExternalAPIService");
            return null;
        }
    }

    public async fetchUniProtData(lipidName: string): Promise<any> {
        try {
            const uniprotClient = axios.create({
                baseURL: 'https://rest.uniprot.org',
                timeout: 10000,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Lipid-Strain-Matcher-API/1.0'
                }
            });

            const query = `${lipidName} AND metabolism AND reviewed:true`;
            const response = await uniprotClient.get(
                `/uniprotkb/search?query=${encodeURIComponent(query)}&size=10&format=json&fields=accession,protein_name,organism_name,cc_function`
            );

            return {
                source: 'UniProt',
                lipidName,
                relatedProteins: response.data.results?.slice(0, 5).map((protein: any) => ({
                    id: protein.primaryAccession,
                    name: protein.proteinDescription?.recommendedName?.fullName?.value,
                    organism: protein.organism?.scientificName,
                    function: protein.comments?.find((c: any) => c.commentType === 'FUNCTION')?.texts?.[0]?.value
                })) || [],
                totalResults: response.data.results?.length || 0,
                retrievedAt: new Date().toISOString()
            };
        } catch (error) {
            createLog(`UniProt API error: ${error.message}`, 'fetchUniProtData', error, "ExternalAPIService");
            return null;
        }
    }

    public async fetchLiteratureData(lipidName: string): Promise<any> {
        try {
            const crossrefClient = axios.create({
                baseURL: 'https://api.crossref.org',
                timeout: 10000,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Lipid-Strain-Matcher-API/1.0 (mailto:admin@example.com)'
                }
            });

            const query = `${lipidName} microbial production biotechnology`;
            const response = await crossrefClient.get(
                `/works?query=${encodeURIComponent(query)}&rows=10&sort=published&order=desc`
            );

            return {
                source: 'CrossRef',
                lipidName,
                recentPapers: response.data.message?.items?.map((item: any) => ({
                    title: Array.isArray(item.title) ? item.title[0] : item.title,
                    authors: item.author?.slice(0, 3).map((a: any) => `${a.given || ''} ${a.family || ''}`).join(', ') + 
                            (item.author?.length > 3 ? ' et al.' : ''),
                    journal: Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title'],
                    year: item.published?.['date-parts']?.[0]?.[0],
                    doi: item.DOI,
                    url: item.URL,
                    citationCount: item['is-referenced-by-count']
                })).filter((paper: any) => paper.title && paper.year) || [],
                totalResults: response.data.message?.['total-results'] || 0,
                retrievedAt: new Date().toISOString()
            };
        } catch (error) {
            createLog(`CrossRef API error: ${error.message}`, 'fetchLiteratureData', error, "ExternalAPIService");
            return null;
        }
    }

    public async searchLiterature(query: string, limit: number = 20): Promise<any[]> {
        try {
            const crossrefClient = axios.create({
                baseURL: 'https://api.crossref.org',
                timeout: 10000,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Lipid-Strain-Matcher-API/1.0 (mailto:admin@example.com)'
                }
            });

            const response = await crossrefClient.get(
                `/works?query=${encodeURIComponent(query)}&rows=${limit}&sort=relevance&order=desc`
            );

            return response.data.message?.items?.map((item: any) => ({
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
        } catch (error) {
            createLog(`Literature search error: ${error.message}`, 'searchLiterature', error, "ExternalAPIService");
            return [];
        }
    }

    public async searchPathways(query: string): Promise<any[]> {
        try {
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

            return mockPathways.filter(pathway => 
                pathway.name.toLowerCase().includes(query.toLowerCase()) ||
                pathway.description.toLowerCase().includes(query.toLowerCase())
            );
        } catch (error) {
            createLog(`Pathway search error: ${error.message}`, 'searchPathways', error, "ExternalAPIService");
            return [];
        }
    }
}
export default new externalAPIService()