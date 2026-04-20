import { Component, ViewChild, Input, OnInit } from "@angular/core";
import { EUI_PROGRESS_BAR, EuiProgressBarComponent } from '@eui/components/eui-progress-bar';
import { CommonModule } from "@angular/common";

@Component({
    // Component selector used in templates: <app-progress-bar>
    selector: "app-progress-bar",

    // Path to the component's HTML template
    templateUrl: "./progress-bar.component.html",

    // Standalone imports used by this component (EUI progress bar and common Angular directives)
    imports: [EUI_PROGRESS_BAR, CommonModule]
})
export class ProgressBarComponent implements OnInit {

    // Reference to the EUI progress bar component in the template
    // Allows direct interaction with the progress bar instance if needed
    @ViewChild("progressBar") progressBar: EuiProgressBarComponent;

    // Input property that receives the current step name from the parent component
    // Determines which step of the workflow is currently active
    @Input() currentStepName: string;

    // Object representing the current state of the progress bar
    // Includes the displayed label, numeric value (0-100), visual variant, and visibility of compare features
    currentStep = {
        stepString: "",
        stepValue: 0,
        stepVariant: "primary",
        isCompareVisible: false,
    };

    // Array defining the main workflow steps for the assessment
    // Each step has a name, progress value, and flag for whether comparison functionality should be visible
    steps = [
        { step: "Home", value: 3, isCompareVisible: true },
        { step: "Environment Information", value: 17, isCompareVisible: false },
        { step: "Assessment Description", value: 36, isCompareVisible: false },
        { step: "Assessment Configuration", value: 57, isCompareVisible: false },
        { step: "Assessment Criteria", value: 77, isCompareVisible: false },
        { step: "Assessment Results", value: 97, isCompareVisible: true },
    ];

    // Steps specifically used in the comparison workflow (different sequence and progress values)
    compareSteps = [
        { step: "Home", value: 3 },
        { step: "Assessment Comparison", value: 45 },
        { step: "Assessment Comparison Results", value: 97 },
    ];

    // Angular lifecycle hook called after component initialization
    // Sets the progress bar to the correct step based on `currentStepName`
    ngOnInit() {
        // Handle special steps in the comparison flow
        if (this.currentStepName === "Assessment Comparison") {
            this.currentStep.stepString = "Assessment Comparison";
            this.currentStep.stepValue = 46;
            return;
        }

        if (this.currentStepName === "Assessment Comparison Results") {
            this.currentStep.stepString = "Assessment Comparison Results";
            this.currentStep.stepValue = 94;
            return;
        }

        // Default behavior: resolve step from main steps configuration
        this.checkCurrentStep();
    }

    /**
     * Finds the step configuration that matches the current step name
     * and updates the `currentStep` object to reflect the progress bar state.
     */
    checkCurrentStep() {
        const foundStep = this.steps.find(
            (step) => step.step === this.currentStepName
        );

        if (foundStep) {
            this.currentStep.stepString = foundStep.step;
            this.currentStep.stepValue = foundStep.value;
            this.currentStep.isCompareVisible = foundStep.isCompareVisible;
        } else {
            // Fallback if the step is not found
            this.currentStep.stepString = "Unknown Step";
            this.currentStep.stepValue = 0;
            this.currentStep.isCompareVisible = false;
        }
    }
}
