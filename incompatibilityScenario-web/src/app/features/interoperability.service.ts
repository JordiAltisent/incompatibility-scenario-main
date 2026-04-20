import { Injectable } from "@angular/core";
import {
    emptyLegalInteroperability,
    emptyOrganisationalInteroperability,
    emptySemanticInteroperability,
    emptyTechnicalApplicationInteroperability,
    emptyTechnicalInfrastructureInteroperability,
    Interoperability
} from "@shared/storage/interoperabilities";

/**
 * Interoperability data provider.
 *
 * Purpose:
 * - Expose predefined interoperability views to the UI.
 * - Centralize view definitions for consistency.
 */
// Enum used to identify interoperability types
enum InteroperabilityEnum {
    LEGAL = 0,
    ORGANISATIONAL = 1,
    SEMANTIC = 2,
    TECHNICAL_APPLICATION = 3,
    TECHNICAL_INFRASTRUCTURE = 4
}

@Injectable({ providedIn: "root" })
export class InteroperabilityService {

    // Default interoperability configurations
    private readonly legalInteroperability: Interoperability = emptyLegalInteroperability;
    private readonly organisationalInteroperability: Interoperability = emptyOrganisationalInteroperability;
    private readonly semanticInteroperability: Interoperability = emptySemanticInteroperability;
    private readonly technicalApplicationInteroperability: Interoperability = emptyTechnicalApplicationInteroperability;
    private readonly technicalInfrastructureInteroperability: Interoperability = emptyTechnicalInfrastructureInteroperability;

    // Returns a view instance without cloning it (shared references).
    // Returns a specific interoperability configuration by type
    getInteroperability(name: InteroperabilityEnum): Interoperability {
        switch (name) {
            case InteroperabilityEnum.LEGAL:
                return this.legalInteroperability;
            case InteroperabilityEnum.ORGANISATIONAL:
                return this.organisationalInteroperability;
            case InteroperabilityEnum.SEMANTIC:
                return this.semanticInteroperability;
            case InteroperabilityEnum.TECHNICAL_APPLICATION:
                return this.technicalApplicationInteroperability;
            case InteroperabilityEnum.TECHNICAL_INFRASTRUCTURE:
                return this.technicalInfrastructureInteroperability;
            default:
                return this.legalInteroperability;
        }
    }

    // Returns all interoperability configurations as a list (shared references).
    getInteroperabilitiesList(): Interoperability[] {
        return [
            this.legalInteroperability,
            this.organisationalInteroperability,
            this.semanticInteroperability,
            this.technicalApplicationInteroperability,
            this.technicalInfrastructureInteroperability
        ];
    }

    // Returns display names for interoperability types
    getInteroperabilitiesStrings(): string[] {
        return [
            "Legal Interoperability",
            "Organisational Interoperability",
            "Semantic Interoperability",
            "Technical-Application Interoperability",
            "Technical-Infrastructure Interoperability"
        ];
    }
}
