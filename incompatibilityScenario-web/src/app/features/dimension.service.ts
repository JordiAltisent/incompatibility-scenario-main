import { Injectable } from "@angular/core";
import {
    emptyBehavieouralDimension,
    emptyGovernanceDimension,
    emptyStructuralDimension,
    Interoperability
} from "@shared/storage/interoperabilities";

/**
 * Dimension data provider.
 *
 * Purpose:
 * - Expose the predefined interoperability dimensions to the UI.
 * - Keep dimension instances centralized and consistent.
 */
// Enum used to identify interoperability dimensions
enum DimensionEnum {
    STRUCTURAL = 0,
    BEHAVIEOURAL = 1,
    GOVERNANCE = 2,
}

@Injectable({ providedIn: "root" })
export class DimensionService {

    // Default dimension configurations
    private readonly structuralDimension: Interoperability = emptyStructuralDimension;
    private readonly behavieouralDimension: Interoperability = emptyBehavieouralDimension;
    private readonly governanceDimension: Interoperability = emptyGovernanceDimension;

    // Returns a dimension instance without cloning it (shared references).
    // Returns a specific dimension configuration by type
    getDimension(name: DimensionEnum): Interoperability {
        switch (name) {
            case DimensionEnum.STRUCTURAL:
                return this.structuralDimension;
            case DimensionEnum.BEHAVIEOURAL:
                return this.behavieouralDimension;
            case DimensionEnum.GOVERNANCE:
                return this.governanceDimension;
            default:
                return this.structuralDimension;
        }
    }

    // Returns all dimension configurations as a list (shared references).
    getDimensionList(): Interoperability[] {
        return [
            this.structuralDimension,
            this.behavieouralDimension,
            this.governanceDimension
        ];
    }

    // Returns display names for dimensions
    getDimensionListStrings() {
        return [
            "Structural Interoperability Dimension",
            "Behavieoural Interoperability Dimension",
            "Governance Interoperability Dimension"
        ];
    }
}
