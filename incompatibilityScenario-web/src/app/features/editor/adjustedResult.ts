/**
 * Represents the result of an assessment adjustment for a specific interoperability.
 * 
 * This interface is used to capture the differences or updates between the previous assessment
 * and the new evaluation for a given interoperability aspect. It includes both the human-readable
 * and numeric representations of the result, as well as an explanation for transparency and traceability.
 */
export interface AdjustedResult {
    interoperabilityName: string;
    newResultString: string;
    newResultValue: number;
    lastResultString: string;
    explanation: string;
}
