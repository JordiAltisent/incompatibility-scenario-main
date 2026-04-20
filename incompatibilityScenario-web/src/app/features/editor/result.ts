// Define the structure of a Result object used to store interoperability test outcomes
export interface Result {
    // Name of the interoperability test or system being checked
    interoperabilityName: string;

    // Human-readable description of the result
    resultString: string;

    // Numeric value associated with the result (e.g., score, measurement)
    resultValue: number;

    // Indicates whether the interoperability is compatible or not
    interoperabilityResult: "Incompatible" | "Not Incompatible";
}

// Default or empty Result object, useful for initialization
export const emptyResult: Result = {
    interoperabilityName: "",
    resultString: "",
    resultValue: 0,
    interoperabilityResult: "Incompatible"
}
