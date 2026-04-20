import { Component, OnInit } from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { Router } from "@angular/router";
import {
    EuiMessageBoxConfig,
    EuiMessageBoxService,
} from "@eui/components/eui-message-box";
import { DimensionService } from "../../dimension.service";
import { SharedModule } from "@shared/shared.module";
import { Interoperability } from "@shared/storage/interoperabilities";

/**
 * Select Dimensions step.
 *
 * Purpose:
 * - Allow users to choose which dimensions to evaluate.
 * - Persist dimension selections for later criteria questions.
 *
 * Workflow notes:
 * - Previously selected views are cleared when entering this step.
 * - Pre-selected dimensions are restored for convenience.
 * - At least one dimension must be selected to continue.
 */
@Component({
    templateUrl: "./selectDimensions.component.html", // Template for this component
    styleUrls: ["./selectDimensions.component.css"],  // Styles for this component
    imports: [SharedModule]                            // Shared module with common components/pipes/directives
})
export class SelectDimensionsComponent implements OnInit {

    // List of interoperability dimensions to display and select
    dimensionList: Interoperability[] = []

    constructor(
        private readonly assessmentService: AssessmentService,  // Service for assessment data storage/retrieval
        private readonly dimensionService: DimensionService,    // Service providing dimension data
        public router: Router,                                  // Angular Router for navigation
        private readonly euiMessageBoxService: EuiMessageBoxService // Service to display message boxes
    ) {}

    ngOnInit() {
        // Load available dimensions from the service
        this.dimensionList = this.dimensionService.getDimensionList()

        // Load existing assessment data from local storage
        this.assessmentService.getFromLocalStorage();

        // Redirect to home if assessment description is missing
        if (!this.assessmentService.getDescription()) {
            this.router.navigate(["/editor/home"]);
        }

        // Clear previously selected interoperabilities for this step
        this.assessmentService.setInteroperabilities([]);

        // Pre-check dimensions if previously selected in the current assessment
        if (this.assessmentService.getDimensionsLengthFromCurrentAssessment() > 0) {
            for (let h = 0; h < this.assessmentService.getDimensionsLengthFromCurrentAssessment(); h++) {
                const view = this.assessmentService.get().dimensions[h];
                for (const dimension of this.dimensionList) {
                    if (dimension.name == view.name) {
                        dimension.checked = true; // mark as selected
                    }
                }
            }
        }

        // Clear the dimensions array to prepare for fresh selection
        this.assessmentService.get().dimensions = [];
    }

    // Navigate back to the starting page
    onNavigateBack() {
        this.router.navigate(['editor/starting'])
    }

    // Save selected dimensions to assessment and proceed to next step
    setData(): void {
        // Add all checked dimensions to the current assessment
        for (const dimension of this.dimensionList) {
            if (dimension.checked) {
                this.assessmentService.get().dimensions.push(dimension);
            }
        }

        // Save updated assessment to local storage
        this.assessmentService.saveInLocalStorage();

        // Navigate to criteria page if at least one dimension is selected
        if (this.assessmentService.getDimensionsLengthFromCurrentAssessment() >= 1) {
            this.router.navigate(["/editor/criteria"]);
        }
    }

    // Returns true if at least one dimension is selected
    checkDimensions() {
        for (const dimension of this.dimensionList) {
            if (dimension.checked === true) {
                return true;
            }
        }
        return false; // No dimensions selected
    }

    // Display information about a dimension in a modal dialog
    openDimensionInformationModal(dimension: Interoperability) {
        const info = new EuiMessageBoxConfig({
            title: dimension.name,        // Modal title = dimension name
            content: dimension.description, // Modal content = dimension description
            hasDismissButton: false,       // Force user to click "OK"
            acceptLabel: "OK",             // Button label
        });

        this.euiMessageBoxService.openMessageBox(info); // Open modal
    }
}
