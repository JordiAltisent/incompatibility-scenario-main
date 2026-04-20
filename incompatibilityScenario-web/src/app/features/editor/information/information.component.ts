/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, OnInit, ViewChild } from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { EuiTableComponent } from "@eui/components/eui-table";
import { HttpClient } from "@angular/common/http";
import { Observable, Subject } from "rxjs";
import { FormBuilder, Validators } from "@angular/forms";
import { Assessment } from "src/app/features/assessment";
import { Router } from "@angular/router";
import { EuiGrowlService } from "@eui/core";
import {
    EuiMessageBoxConfig,
    EuiMessageBoxService,
} from "@eui/components/eui-message-box";
import { SharedModule } from "@shared/shared.module";

/**
 * Information step for building an assessment.
 *
 * Template highlights:
 * - Top form captures the RIE name and description.
 * - Two tables summarize the "current" and "candidate" SBB inputs.
 * - Navigation controls move the user to manual entry or the starting step.
 *
 * Data flow overview:
 * - Read persisted assessment data on init to repopulate fields.
 * - Upload of RIE SBB XML updates table 1 and assessment storage.
 * - Upload of candidate SBB XML updates table 2 and may compute a new spec.
 * - Optional JSON import restores a previous assessment and routes to criteria.
 *
 * Validation notes:
 * - RIE name and description are required before moving forward.
 * - Tables are only shown when their backing arrays are populated.
 *
 * Error handling:
 * - Upload errors trigger growl notifications for user feedback.
 * - Invalid JSON imports show a blocking error growl and do not navigate.
 */
@Component({
    templateUrl: "./information.component.html", // Template HTML
    imports: [SharedModule]                     // Shared module for common UI components
})
export class InformationComponent implements OnInit {
    // Table references
    @ViewChild("myTable1") myTable1: EuiTableComponent;
    @ViewChild("myTable2") myTable2: EuiTableComponent;

    /**
     * Table semantics:
     * - Table 1 lists SBBs in the current (reference) environment.
     * - Table 2 lists SBBs in the candidate environment.
     * - Each row includes the SBB name and its associated specification.
     * - When candidate specs match the current new specification, they are flagged.
     *
     * Upload expectations:
     * - Files are Archimate XML, parsed server-side via `/sbb`.
     * - The backend returns `{ sbbname, specificationsName }` entries.
     * - Empty responses are treated as user-facing errors.
     */
    // Flags to control visibility of tables
    isTable1Visible: boolean = false;
    isTable2Visible: boolean = false;

    // Data sources for tables
    public dataSource1: any[] = []; // For SBBs of current RIE
    public dataSource2: any[] = []; // For candidate SBBs

    // Reactive form for RIE name and description
    checkoutForm = this.formBuilder.group({
        rieName: ["", Validators.required],
        rieDescription: ["", Validators.required],
    });

    constructor(
        private readonly assessmentService: AssessmentService, // Stores/Retrieves assessment data
        private readonly http: HttpClient,                      // HTTP requests for uploading files
        private readonly formBuilder: FormBuilder,             // For reactive form
        public router: Router,                                 // Router for navigation
        private readonly euiGrowlService: EuiGrowlService,    // Growl notifications
        public growlService: EuiGrowlService,                 // Duplicate reference for convenience
        private readonly euiMessageBoxService: EuiMessageBoxService, // Message boxes for info
    ) {}

    ngOnInit(): void {
        // Load previous assessment data
        this.assessmentService.getFromLocalStorage();

        // If previous RIE info exists, populate the form
        if (
            this.assessmentService.getRieName() ||
            this.assessmentService.getRieDescription()
        ) {
            this.updateForm(this.assessmentService.get());
        }

        // Prepare data for Table 1: existing RIE SBBs
        const rieSbbs = this.assessmentService.getRieSbbs();
        const rieSpecifications = this.assessmentService.getRieSpecifications();
        this.dataSource1 = rieSbbs.map((sbb, index) => ({
            sbb,
            specification: rieSpecifications[index],
        }));
        this.isTable1Visible = this.dataSource1.length > 0;

        // Prepare data for Table 2: candidate SBBs
        const candidateSbbs = this.assessmentService.getCandidateSbbs();
        const candidateSpecifications = this.assessmentService.getCandidateSpecifications();
        this.dataSource2 = candidateSbbs.map((sbb, index) => {
            const candidateSpec = candidateSpecifications[index];
            const existing = this.checkDifferentNew(candidateSpec); // Check if it differs from new specification
            const newSpec = existing ? '' : this.assessmentService.getNewSpecification();

            return {
                sbb,
                specification: existing,
                newSpecification: newSpec,
            };
        });
        this.isTable2Visible = this.dataSource2.length > 0;
    }

    // Navigate back to home page
    onNavigateBack() {
        this.router.navigate(['editor/home']);
    }

    // Handle keyboard events for accessibility (Enter/Space)
    onKeyDownHandler(event: KeyboardEvent) {
        if (event.key === 'Enter' || event.key === ' ') {
            this.popUpSBBInfo(); // Show SBB info modal
        }
    }

    // Populate form fields from assessment data
    updateForm(data: Assessment) {
        this.checkoutForm = this.formBuilder.group({
            rieName: data.rieName,
            rieDescription: data.rieDescription,
        });
    }

    // Save form data and navigate to manual creation page
    onNavigateManual() {
        this.assessmentService.setRieName(this.checkoutForm.value.rieName);
        this.assessmentService.setRieDescription(this.checkoutForm.value.rieDescription);
        this.assessmentService.saveInLocalStorage();
        this.router.navigate(["/editor/information/manual"]);
    }

    // Save form data and navigate to starting page
    onSendForm() {
        this.assessmentService.setRieName(this.checkoutForm.value.rieName);
        this.assessmentService.setRieDescription(this.checkoutForm.value.rieDescription);
        this.assessmentService.saveInLocalStorage();
        this.router.navigate(["/editor/starting"]);
    }

    // Handle upload of RIE SBB XML file
    changeRie($event: any) {
        const files = $event.target.files[0];
        const formData = new FormData();
        formData.append("file", files);

        // Convert file to Base64, then upload
        this.getBase64EncodedFileData(files).subscribe((data) => {
            const blob = new Blob([data], { type: "text/xml" });
            formData.append("file", blob);

            this.http.post("/sbb", formData).subscribe({
                next: (response: any) => {
                    if (response.length <= 0) {
                        // Notify user if no SBBs found
                        console.info("The XML file does not contain any SBB");
                        this.euiGrowlService.growl(
                            {
                                severity: "danger",
                                summary: "Error",
                                detail: "The XML file does not contain any SBB",
                            },
                            false,
                            false,
                            3000,
                            "bottom-right"
                        );
                        return;
                    }
                    // Add each SBB to Table 1 and assessment
                    for (const element of response) {
                        this.dataSource1.push({
                            sbb: element.sbbname,
                            specification: element.specificationsName,
                        });
                        this.assessmentService.get().rieSbbs.push(element.sbbname);
                        this.assessmentService.get().rieSpecifications.push(element.specificationsName);
                        this.isTable1Visible = true;
                    }
                },
                error: (error: any) => console.error(error),
            });
        });
    }

    // Handle upload of candidate SBB XML file
    changeCandidate($event: any) {
        const files = $event.target.files[0];
        const formData = new FormData();
        formData.append("file", files);

        this.getBase64EncodedFileData(files).subscribe((data) => {
            const blob = new Blob([data], { type: "text/xml" });
            formData.append("file", blob);

            this.http.post("/sbb", formData).subscribe({
                next: (response: any) => {
                    if (response.length > 0) {
                        // Save candidate SBBs and compute new specification if needed
                        for (const element of response) {
                            this.assessmentService.getCandidateSbbs().push(element.sbbname);
                            this.assessmentService.getCandidateSpecifications().push(element.specificationsName);
                            this.isTable2Visible = true;
                            const newSpec = this.getDiferentSpecification(
                                this.assessmentService.get().rieSpecifications,
                                this.assessmentService.getCandidateSpecifications()
                            );
                            if (newSpec != null) {
                                this.assessmentService.get().newSpecification = newSpec;
                            }
                        }

                        // Update Table 2 with candidate data
                        for (
                            let index = 0;
                            index < this.assessmentService.getCandidateSbbs().length;
                            index++
                        ) {
                            const candidateSbb = this.assessmentService.getCandidateSbbs()[index];
                            const candidateSpecification = this.assessmentService.getCandidateSpecifications()[index];
                            const existing = this.checkDifferentNew(candidateSpecification);
                            let newSpec = "";
                            if (!existing && candidateSpecification) {
                                newSpec = this.assessmentService.getNewSpecification();
                            }
                            this.dataSource2.push({
                                sbb: candidateSbb,
                                specification: existing,
                                newSpecification: newSpec,
                            });
                            this.isTable2Visible = true;
                        }
                    } else {
                        console.info("The XML file does not contain any SBB");
                        this.euiGrowlService.growl(
                            {
                                severity: "danger",
                                summary: "Error",
                                detail: "The XML file does not contain any SBB",
                            },
                            false,
                            false,
                            3000,
                            "bottom-right"
                        );
                    }
                },
                error: (error: any) => console.error(error),
            });
        });
    }

    // Check if candidate specification differs from current new specification
    checkDifferentNew(specification: string) {
        if (this.assessmentService.getNewSpecification() === specification) {
            return null;
        }
        return specification;
    }

    // Check if candidate specification matches current new specification
    checkDifferentOld(specification: string) {
        if (this.assessmentService.getNewSpecification() === specification) {
            return specification;
        }
        return null;
    }

    // Display information modal for SBB explanation
    public popUpSBBInfo(): void {
        const config = new EuiMessageBoxConfig({
            title: "Solution Building Block (SBB)",
            content:
                "Corresponds to a piece of data, produced software or deployment/operation of IT system that permit to implement one or more EIRA Architecture Building Blocks of an European Public Service.",
            hasDismissButton: false,
            acceptLabel: "OK",
        });

        this.euiMessageBoxService.openMessageBox(config);
    }

    // Upload a previous assessment from JSON file
    public uploadPreviousAssesment($event) {
        const files = $event.target.files[0];
        const formData = new FormData();
        formData.append("file", files);

        this.getBase64EncodedFileData2(files)
        .then((uploadedAssesment: Assessment) => {
            this.updateForm(uploadedAssesment);
            this.assessmentService.set(uploadedAssesment);
            this.euiGrowlService.growl(
                {
                    severity: "success",
                    summary: "Success",
                    detail: "Previous assesment imported succesfully",
                },
                false,
                false,
                3000,
                "bottom-right"
            );
            this.router.navigate(["/editor/criteria"]);
        })
        .catch((error: any) => {
            this.euiGrowlService.growl(
                {
                    severity: "danger",
                    summary: "Error",
                    detail: "Import a valid JSON assesment",
                },
                false,
                false,
                3000,
                "bottom-right"
            );
        });
    }

    // Find a specification that exists in candidate but not in current RIE
    private getDiferentSpecification(rieSpecifications: string[], candidateSpecification: string[]) {
        let result;
        for (const spec of candidateSpecification) {
            if (!rieSpecifications.includes(spec))
                result = spec;
        }
        return result;
    }

    // Convert file to Base64 string for uploading (observable)
    private getBase64EncodedFileData(pFile: File): Observable<any> {
        const sub = new Subject<string>();
        const lReader = new FileReader();

        lReader.onload = () => {
            const lFileContent: string = lReader.result as string;
            sub.next(lFileContent);
            sub.complete();
        };

        lReader.readAsBinaryString(pFile);
        return sub.asObservable();
    }

    // Convert file to Base64 and parse JSON for assessment import (promise)
    private getBase64EncodedFileData2(pFile: File): Promise<Assessment> {
        return new Promise((resolve, reject) => {
            const lReader = new FileReader();
            lReader.onload = () => {
                const lFileContent: string = lReader.result as string;
                try {
                    const parsedContent = JSON.parse(lFileContent);
                    resolve(parsedContent);
                } catch (error) {
                    reject(new Error("File content is not valid JSON"));
                }
            };
            lReader.onerror = () => {
                reject(lReader.error);
            };
            lReader.readAsBinaryString(pFile);
        });
    }
}
