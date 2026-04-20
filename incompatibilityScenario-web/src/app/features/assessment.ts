import { Interoperability } from "@shared/storage/interoperabilities";
import { AdjustedResult } from "./editor/adjustedResult";
import { Criteria } from "./editor/criteria";
import { Result } from "./editor/result";

/**
 * Represents a full assessment for a candidate specification compared
 * to an existing RIE (Reference Interoperability Environment).  
 * This includes metadata about the RIE, candidate specification, user
 * information, selected views and dimensions, criteria evaluations,
 * results, adjustments, and the overall global result.
 */
export interface Assessment {
    rieSbbs: string[];
    rieSpecifications: string[];
    rieName: string;
    rieDescription: string;
    candidateSbbs: string[];
    candidateSpecifications: string[];
    newSpecification: string;
    assessmentDescription: string;
    name: string;
    organisation: string;
    email: string;
    views: Interoperability[];
    dimensions: Interoperability[];
    criteriaList: Criteria[];
    resultList: Result[];
    adjustmentList: AdjustedResult[];
    globalResult: string;
    manual: boolean;
}

/**
 * Default empty assessment object.
 * Used to initialize forms or reset assessment state.
 */
export const emptyAssessment = {
    rieSbbs: [],
    rieSpecifications: [],
    rieName: "",
    rieDescription: "",
    candidateSbbs: [],
    candidateSpecifications: [],
    newSpecification: "",
    assessmentDescription: "",
    name: "",
    organisation: "",
    email: "",
    views: [],
    dimensions: [],
    criteriaList: [],
    resultList: [],
    adjustmentList: [],
    globalResult: "",
    manual: false
}
