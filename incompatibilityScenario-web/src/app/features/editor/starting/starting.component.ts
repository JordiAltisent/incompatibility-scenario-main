import { Component, ViewChild, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { AssessmentService } from "src/app/features/assessment.service";
import { FormBuilder, Validators } from "@angular/forms";
import {
    EuiMessageBoxComponent,
    EuiMessageBoxConfig,
    EuiMessageBoxService,
} from "@eui/components/eui-message-box";
import {
    EuiDialogComponent,
    EuiDialogConfig,
    EuiDialogService,
} from "@eui/components/eui-dialog";
import { Assessment } from "src/app/features/assessment";
import { SharedModule } from "@shared/shared.module";

/**
 * Starting step component.
 *
 * Purpose:
 * - Capture assessment metadata (description, contact, scope).
 * - Let users choose between views- or dimensions-based workflows.
 * - Provide contextual help for interoperability concepts.
 *
 * Workflow notes:
 * - The component preloads any saved assessment state.
 * - Navigation returns to manual or standard info based on `manual` flag.
 * - Selection of views/dimensions drives subsequent question sets.
 */
@Component({
    selector: "starting",
    templateUrl: "./starting.component.html",
    imports: [SharedModule] // Import common shared modules, e.g., reusable components, pipes, and directives
})
export class StartingComponent implements OnInit {
    // References to EUI UI components in the template for direct programmatic access
    @ViewChild("messageBoxNoDismissButton")
    messageBoxNoDismissButton: EuiMessageBoxComponent; // MessageBox without dismiss button to enforce acknowledgement

    @ViewChild("dialog") dialog: EuiDialogComponent; // Dialog component reference for showing detailed info

    // Reactive form to capture user input for the starting assessment
    checkoutForm = this.formBuilder.group({
        // The new candidate specification, disabled by default to prevent editing until needed
        newCandidateSpecification: { value: "", disabled: true },

        // Assessment description is mandatory
        assessmentDescription: ["", Validators.required],

        // Optional user metadata fields
        name: "",
        organisation: "",
        email: ["", Validators.email], // Email field with proper validation

        // Choice between interoperability views or dimensions, defaulting to "views"
        interoperability: ["views"],
    });

    constructor(
        private readonly assessmentService: AssessmentService, // Service to persist and retrieve assessment data
        private readonly formBuilder: FormBuilder,            // Angular FormBuilder for reactive form initialization
        public router: Router,                                // Angular Router for navigating between pages
        private readonly euiMessageBoxService: EuiMessageBoxService, // Service for showing message boxes
        private readonly euiDialogService: EuiDialogService         // Service for opening dialogs with rich content
    ) {}

    ngOnInit() {
        // Attempt to load previously saved assessment data from local storage
        this.assessmentService.getFromLocalStorage();

        // Check if a new specification already exists
        // If yes, populate the form with saved data; if not, redirect user to home page
        if (this.assessmentService.getNewSpecification()) {
            this.updateForm(this.assessmentService.get());
        } else {
            this.router.navigate(["/editor/home"]); // No existing data, go back to starting point
        }
    }

    /**
     * Navigate back to the information page.
     * If the user started with manual assessment mode, route to manual info page.
     */
    goBack() {
        if (this.assessmentService.getManual()) {
            this.router.navigate(["/editor/information/manual"]);
        } else {
            this.router.navigate(["/editor/information"]);
        }
    }

    /**
     * Show informational message box about lost interoperability views (LOST layers in EIRA framework).
     * Forces the user to acknowledge before proceeding.
     */
    public popUpLostViewsInfo(): void {
        const config = new EuiMessageBoxConfig({
            title: "Interoperabilities Information",
            content:
                'A "interoperability" in the context of the European Interoperability Reference Architecture is a focused representation highlighting a specific aspect of interoperability according to the European Interoperability Framework (EIF). Each view in EIRA corresponds to one of the EIF interoperability layers (LOST) - Legal, Organisational, Semantic, and Technical - offering a targeted perspective that addresses architectural concerns. These views help structure and document interactions between components to achieve public service interoperability.',
            hasDismissButton: false, // User must click "OK" to acknowledge
            acceptLabel: "OK",
        });

        this.euiMessageBoxService.openMessageBox(config);
    }

    /**
     * Open a dialog box with rich HTML content, including hyperlinks to external resources.
     * Provides more detailed explanation of interoperability concepts and layers.
     */
    public openWithService(): void {
        const config = new EuiDialogConfig({
            title: "Interoperabilities Information",
            content:
                'A "interoperability" in the context of the European Interoperability Reference Architecture highlights a specific aspect of interoperability according to the <a href="https://ec.europa.eu/isa2/eif_en/" target="_blank">European Interoperability Framework (EIF)</a>. Each view in <a href="https://joinup.ec.europa.eu/collection/european-interoperability-reference-architecture-eira" target="_blank">EIRA</a> corresponds to one of the <a href="https://ec.europa.eu/isa2/eif_en/" target="_blank">EIF</a> interoperability layers (LOST) - Legal, Organisational, Semantic, and Technical - offering a targeted perspective addressing relevant architectural concerns. These views help structure and document interactions between system components.',
            hasDismissButton: false, // Prevent closing without acknowledgment
            acceptLabel: "OK",
        });

        this.euiDialogService.openDialog(config);
    }

    /**
     * Show a message box explaining interoperability dimensions.
     * Highlights different aspects to consider for seamless collaboration between systems.
     */
    public popUpInterDimensionsInfo(): void {
        const config = new EuiMessageBoxConfig({
            title: "Interoperability Dimensions Information",
            content:
                "Interoperability dimensions are facets that need to be optimized to enable effective collaboration between systems or organizations. They include structural, behavioral, and governance aspects, focusing on system architecture, behavior during interactions, and the rules that govern these interactions, to ensure comprehensive and efficient communication and cooperation.",
            hasDismissButton: false,
            acceptLabel: "OK",
        });

        this.euiMessageBoxService.openMessageBox(config);
    }

    /**
     * Save current form data into the AssessmentService and persist in local storage.
     * Then navigate to the appropriate next page depending on the user's selection
     * of interoperability type (views or dimensions).
     */
    setData(): void {
        // Persist form data in service
        this.assessmentService.setNewSpecification(this.checkoutForm.value.newCandidateSpecification);
        this.assessmentService.setAssessmentDescription(this.checkoutForm.value.assessmentDescription);
        this.assessmentService.setName(this.checkoutForm.value.name);
        this.assessmentService.setOrganization(this.checkoutForm.value.organisation);
        this.assessmentService.setEmail(this.checkoutForm.value.email);

        // Save everything to local storage for persistence across page reloads
        this.assessmentService.saveInLocalStorage();

        // Navigate to next step based on interoperability selection
        if (this.checkoutForm.value.interoperability === "views") {
            this.router.navigate(["/editor/selectViews"], { queryParams: { manual: true } });
        } else if (this.checkoutForm.value.interoperability === "dimensions") {
            this.router.navigate(["/editor/selectDimensions"], { queryParams: { manual: true } });
        }
    }

    /**
     * Populate the reactive form with existing assessment data.
     * This allows editing or continuing a previously saved assessment.
     */
    updateForm(data: Assessment) {
        this.checkoutForm = this.formBuilder.group({
            newCandidateSpecification: data.newSpecification,   // pre-fill new specification
            assessmentDescription: data.assessmentDescription,   // pre-fill description
            name: data.name,                                     // pre-fill user name
            organisation: data.organisation,                     // pre-fill organization
            email: data.email,                                   // pre-fill email
            interoperability: ["views"],                         // default to "views" selection
        });
    }
}
