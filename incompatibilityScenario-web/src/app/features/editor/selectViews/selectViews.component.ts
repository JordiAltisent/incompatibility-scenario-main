import { Component, OnInit } from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { Router } from "@angular/router";
import {
    EuiMessageBoxConfig,
    EuiMessageBoxService,
} from "@eui/components/eui-message-box";
import { InteroperabilityService } from "../../interoperability.service";
import { SharedModule } from "@shared/shared.module";
import { Interoperability } from "@shared/storage/interoperabilities";

/**
 * Select Views step.
 *
 * Purpose:
 * - Allow users to choose the interoperability views to assess.
 * - Persist view selections to the current assessment.
 *
 * Workflow notes:
 * - Any previously selected dimensions are cleared to avoid mixing modes.
 * - Pre-selected views are restored when returning to this step.
 * - At least one view must be selected before continuing.
 */
@Component({
    templateUrl: "./selectViews.component.html", // Template for this component
    styleUrls: ["./selectViews.component.css"], // Styles specific to this component
    imports: [SharedModule] // Shared module for common components, directives, pipes
})
export class SelectViewsComponent implements OnInit {
    // Flag to control visibility of a message (if needed in template)
    isMessageVisible: boolean = false;

    // List of interoperability views that can be selected
    interoperabilityList: Interoperability[] = [];

    constructor(
        private readonly assessmentService: AssessmentService,       // Service for storing and retrieving assessment data
        private readonly interoperabilityService: InteroperabilityService, // Service providing interoperability views
        public router: Router,                                        // Angular Router for navigation
        private readonly euiMessageBoxService: EuiMessageBoxService,  // EUI service for displaying message boxes
    ) {}

    ngOnInit() {
        // Load existing assessment data from local storage
        this.assessmentService.getFromLocalStorage();

        // Retrieve all available interoperability views
        this.interoperabilityList = this.interoperabilityService.getInteroperabilitiesList();

        // If assessment description is missing, redirect to home
        if (!this.assessmentService.getDescription()) {
            this.router.navigate(["/editor/home"]);
        }

        // Clear previously selected dimensions (since this is a views-based selection)
        this.assessmentService.get().dimensions = [];

        // If the current assessment already has selected views, mark them as checked
        if (this.assessmentService.getViewsLengthFromCurrentAssessment() > 0) {
            for (let h = 0; h < this.assessmentService.getViewsLengthFromCurrentAssessment(); h++) {
                const view = this.assessmentService.get().views[h];
                for (const item of this.interoperabilityList) {
                    if (item.name == view.name) {
                        item.checked = true; // Pre-check views that were previously selected
                    }
                }
            }
        }

        // Clear the views array to prepare for fresh selection
        this.assessmentService.get().views = [];
    }

    // Navigate back to the previous step (starting page)
    onNavigateBack() {
        this.router.navigate(['editor/starting']);
    }

    // Check if at least one view is selected
    checkViews() {
        for (const view of this.interoperabilityList) {
            if (view.checked === true) {
                return true;
            }
        }
        return false; // No views selected
    }

    // Save selected views into the assessment and proceed to the next step
    setData(): void {
        // Push all selected views to the assessment
        for (const view of this.interoperabilityList) {
            if (view.checked) {
                this.assessmentService.get().views.push(view);
            }
        }

        // Save updated assessment in local storage
        this.assessmentService.saveInLocalStorage();

        // Navigate to criteria page if at least one view is selected
        if (this.assessmentService.getViewsLengthFromCurrentAssessment() >= 1) {
            this.router.navigate(["/editor/criteria"]);
        }
    }

    // Open a modal dialog displaying detailed information about a view
    openViewInformationModal(view: Interoperability) {
        const info = new EuiMessageBoxConfig({
            title: view.name,           // Modal title = view name
            content: view.description,  // Modal content = view description
            hasDismissButton: false,    // Force user to click "OK"
            acceptLabel: "OK",          // Button label
        });

        this.euiMessageBoxService.openMessageBox(info); // Open the message box
    }
}
