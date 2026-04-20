import { Component } from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { Observable } from "rxjs";
import { Router } from "@angular/router";
import { Assessment } from "src/app/features/assessment";
import { EuiGrowlService } from "@eui/core";
import { SharedModule } from "@shared/shared.module";

/**
 * Comparison setup component.
 *
 * Responsibilities:
 * - Accept two JSON assessment files and validate their structure.
 * - Persist both assessments to local storage for later comparison.
 * - Ensure assessments use the same selection mode (views/dimensions).
 *
 * User flow:
 * - Upload first file -> validate -> enable partial state.
 * - Upload second file -> validate -> enable "Next" action.
 * - Continue to summary once both files are valid.
 *
 * Error handling:
 * - Invalid JSON or unreadable files trigger a growl error.
 * - Mismatched selection modes block navigation until corrected.
 */
/**
 * CompareComponent
 * 
 * This component allows the user to upload two assessment files (JSON),
 * validates them, and enables comparison of the assessments. 
 * It also ensures that both assessments use the same method (views or dimensions)
 * before allowing the user to proceed.
 */
@Component({
    templateUrl: "./compare.component.html",
    imports: [SharedModule]
})
export class CompareComponent {
    // Flags to track if the files were successfully uploaded
    isFile1success: boolean = false;
    isFile2success: boolean = false;

    // Controls the "Next" button enabling
    isButtonDisabled: boolean = true;

    // Local guard to avoid double-processing when reselecting the same file.
    constructor(
        private readonly assessmentService: AssessmentService, // Service to store/retrieve assessments
        public router: Router, // Router to navigate between pages
        private readonly euiGrowlService: EuiGrowlService // Growl notifications for errors
    ) {}

    /**
     * Handles uploading the first assessment file
     */
    uploadFile1($event: any) {
        this.handleFileUpload($event, (assessment) => {
            // Save the first assessment in the service
            this.assessmentService.set(assessment);
            this.assessmentService.saveInLocalStorage();

            // Enable partial state after first upload
            this.isFile1success = true; // mark file 1 as successfully uploaded
            this.updateButtonState();    // update Next button status
        });
    }

    /**
     * Handles uploading the second assessment file
     */
    uploadFile2($event: any) {
        this.handleFileUpload($event, (assessment) => {
            // Save the second assessment in the service
            this.assessmentService.setSecondAssessment(assessment);
            this.assessmentService.saveSecondAssessmentInLocalStorage();

            // Enable final state after second upload
            this.isFile2success = true; // mark file 2 as successfully uploaded
            this.updateButtonState();    // update Next button status
        });
    }

    /**
     * Common file upload handler
     * Reads the file, parses JSON, and calls the success callback
     */
    private handleFileUpload(
        $event: any,
        onSuccess: (assessment: Assessment) => void
    ) {
        const files = $event.target.files[0];
        if (!files) return; // Exit if no file selected

        // Read file as Base64 string
        this.getBase64EncodedFileData(files).subscribe({
            next: (data) => {
                try {
                    // Parse JSON from file content
                    const dataJSON = JSON.parse(data);

                    // Create Assessment object by mapping expected fields explicitly
                    const assessment: Assessment = {
                        rieSbbs: dataJSON.rieSbbs,
                        rieSpecifications: dataJSON.rieSpecifications,
                        rieName: dataJSON.rieName,
                        rieDescription: dataJSON.rieDescription,
                        candidateSbbs: dataJSON.candidateSbbs,
                        candidateSpecifications: dataJSON.candidateSpecifications,
                        newSpecification: dataJSON.newSpecification,
                        assessmentDescription: dataJSON.assessmentDescription,
                        name: dataJSON.name,
                        organisation: dataJSON.organisation,
                        email: dataJSON.email,
                        views: dataJSON.views,
                        dimensions: dataJSON.dimensions,
                        criteriaList: dataJSON.criteriaList,
                        resultList: dataJSON.resultList,
                        adjustmentList: dataJSON.adjustmentList,
                        globalResult: dataJSON.globalResult,
                        manual: dataJSON.manual
                    };

                    // Call the success callback with the parsed assessment
                    onSuccess(assessment);
                } catch (error) {
                    console.error("Failed to parse assessment file:", error);
                    this.showFileUploadError(); // Show growl error if parsing fails
                }
            },
            error: (error) => {
                console.error("Failed to read file:", error);
                this.showFileUploadError(); // Show growl error if reading fails
            },
        });
    }

    /**
     * Shows a growl notification for invalid file format
     */
    private showFileUploadError() {
        this.euiGrowlService.growl(
            {
                severity: "danger",
                summary: "Error",
                detail: "Invalid file format. Please upload a valid JSON file.",
            },
            false,
            false,
            3000,
            "bottom-right"
        );
    }

    /**
     * Updates the "Next" button state depending on both files being uploaded
     */
    private updateButtonState() {
        this.isButtonDisabled = !(this.isFile1success && this.isFile2success);
    }

    /**
     * Navigate back to home page
     */
    onNavigateBack() {
        this.router.navigate(["editor/home"]);
    }

    /**
     * Handles the "Next" button click
     * Validates that both assessments use the same method (views or dimensions)
     * before navigating to the summary report page
     */
    onNextPressed() {
        const assessment1 = this.assessmentService.get();
        const assessment2 = this.assessmentService.getSecondAssessment();

        // Check for mismatched methods (views)
        const hasMismatchedViews =
            (assessment1.views.length > 0 && assessment2.views.length === 0) ||
            (assessment2.views.length > 0 && assessment1.views.length === 0);

        // Check for mismatched methods (dimensions)
        const hasMismatchedDimensions =
            (assessment1.dimensions.length > 0 &&
                assessment2.dimensions.length === 0) ||
            (assessment2.dimensions.length > 0 &&
                assessment1.dimensions.length === 0);

        if (hasMismatchedViews || hasMismatchedDimensions) {
            // Show error if methods mismatch
            this.euiGrowlService.growl(
                {
                    severity: "danger",
                    summary: "Error",
                    detail: "Upload two assessments with the same method (views or dimensions).",
                },
                false,
                false,
                3000,
                "bottom-right"
            );
        } else {
            // Navigate to summary report if valid
            this.router.navigate(["/report/summary"]);
        }
    }

    /**
     * Converts a File object to a Base64 string using an Observable
     * @param pFile The file to read
     * @returns Observable emitting the file content as string
     */
    private getBase64EncodedFileData(pFile: File): Observable<string> {
        return new Observable((observer) => {
            pFile.arrayBuffer()
                .then((arrayBuffer) => {
                    // Convert bytes to binary string
                    const bytes = new Uint8Array(arrayBuffer);
                    const binaryString = Array.from(bytes)
                        .map((byte) => String.fromCodePoint(byte))
                        .join("");
                    observer.next(binaryString);
                    observer.complete();
                })
                .catch((error) => {
                    observer.error(new Error("Failed to read file: " + error.message));
                });
        });
    }
}
