/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    Component,
    Inject,
    OnInit,
    ViewChild,
    ElementRef
} from "@angular/core";
import { CONFIG_TOKEN, EuiAppConfig, EuiGrowlService } from "@eui/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { ActivatedRoute, Router } from "@angular/router";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { EuiDialogComponent } from "@eui/components/eui-dialog";
import Chart from "chart.js/auto";
import exportFromJSON from "export-from-json";
import jsPDF from "jspdf";
import autoTable, { RowInput } from "jspdf-autotable";
import { EuiBadgeComponent } from "@eui/components/eui-badge";
import { emptyResult, Result } from "../../editor/result";
import { EuiTextareaComponent } from "@eui/components/eui-textarea";
import { Assessment, emptyAssessment } from "../../assessment";
import { Interoperability } from "../../../shared/storage/interoperabilities";
import { DimensionService } from "../../dimension.service";
import { InteroperabilityService } from "../../interoperability.service";
import { SharedModule } from "@shared/shared.module";
import { EuiProgressBarComponent } from '@eui/components/eui-progress-bar';
import { EuiTableV2Component } from "@eui/components/eui-table-v2";
import { PossibleAnswer } from "@shared/storage/answers/PossibleAnswers";

/**
 * Summary view for displaying assessment results.
 *
 * Responsibilities:
 * - Load one or two assessments from local storage.
 * - Compute results when needed and normalize data for display.
 * - Render tables, charts, and result legends for users.
 * - Allow manual adjustments with justification tracking.
 * - Export results to JSON and PDF for reporting.
 *
 * Primary inputs:
 * - `assessment` from local storage (current session).
 * - `secondAssessment` from local storage (comparison mode).
 * - `route.queryParams` for optional `contributionID`.
 *
 * Key UI components referenced by ViewChild:
 * - `EuiTableV2Component` for results lists.
 * - `EuiDialogComponent` for adjustment workflow.
 * - `EuiProgressBarComponent` for status visualization.
 * - `EuiBadgeComponent` for result highlights.
 * - `EuiTextareaComponent` for justification input.
 *
 * State groupings:
 * - Loading/visibility flags: `loading`, `isChartVisible`, `isCompare`.
 * - Active selection: `activeCategory`, `activeResult`, `activeValue`.
 * - Progress indicators: `barProgress`, `barVariant`, `effortResult`.
 * - Export helpers: `imageChart`, `labels`, `textAreaValue`.
 *
 * Assessment display flow (single):
 * - `handleOneAssessment()` resolves active list and results.
 * - `calculateAssessmentResults()` builds `resultList`.
 * - `displayAssessment()` persists and renders chart.
 *
 * Assessment display flow (compare):
 * - `handleCompareAssessments()` resolves active list for comparison.
 * - `processAssessments()` decides between compare/single paths.
 * - `hasValidAssessments()` guards against empty result lists.
 *
 * Adjustment flow:
 * - `onRowEdit()` opens dialog for a selected category.
 * - `updateResult()` changes the temporary selection.
 * - `onConfirmNewResult()` commits changes and saves to storage.
 * - `isChangeJustified` ensures a justification is provided.
 *
 * Export flow:
 * - `download()` produces JSON results for each assessment.
 * - `exportPDFNewAssessment()` generates a PDF for a single assessment.
 * - `exportPDFCompare()` generates a PDF for comparison results.
 * - `createChart()` prepares the chart image for PDF embedding.
 *
 * Notes:
 * - Many operations read/write session storage through `AssessmentService`.
 * - The component intentionally avoids mutating results without persisting.
 * - Comparison mode reuses display logic but toggles UI text and actions.
 */
/**
 * Interface representing a single question's answers
 * Used to prepare the payload for sending assessment results to the backend
 */
interface QuestionAnswers {
    interoperabilityName: string; // The name of the interoperability or dimension
    justification: string;        // The justification text for the selected answer
    selectedAnswer: PossibleAnswer; // The selected answer object
}

@Component({
    templateUrl: "./summary.component.html",
    imports: [SharedModule]
})
/**
 * Method map:
 * - `ngOnInit()` loads assessments and chooses comparison mode.
 * - `initializeActiveList()` resolves views/dimensions for display.
 * - `processAssessments()` branches to compare or single display flow.
 * - `handleCompareAssessments()` prepares data for dual results.
 * - `handleOneAssessment()` prepares data for a single result set.
 * - `calculateAssessmentResults()` computes results from criteria answers.
 * - `displayAssessment()` persists and renders the chart/table state.
 * - `createChart()` builds the Chart.js visualization.
 * - `getCategories()` and helpers map results to chart labels.
 * - `getResult()` computes per-category aggregation.
 * - `calculateEffort()` converts numeric score to text labels.
 * - `getGlobalResult()` builds the overall compatibility label.
 * - `download()` exports JSON payloads for sharing.
 * - `exportPDFNewAssessment()` builds PDF for a single assessment.
 * - `exportPDFCompare()` builds PDF for comparison mode.
 * - `downloadJSON()` wraps export-from-json details.
 * - `onRowEdit()` opens the manual adjustment dialog.
 * - `updateResult()` updates temporary selection in the dialog.
 * - `onConfirmNewResult()` commits changes with justification.
 * - `resetResult()` reverts adjustments to the computed values.
 * - `generateText()` formats the PDF narrative blocks.
 * - `createChartImage()` captures the chart canvas for PDF.
 * - `createChartData()` creates numeric series used by chart.
 * - `createCompareChartData()` generates the comparison series.
 * - `getNewResult()` maps a label to its numeric score.
 * - `getGlobalResultString()` returns the human-friendly label.
 * - `capitalize()` helper for display.
 * - `setCurrentAssessment()` changes the active assessment index.
 * - `formatJustification()` formats text for the PDF report.
 * - `saveAdjustments()` persists manual changes in local storage.
 * - `restoreAdjustments()` loads adjustment history on init.
 * - `normalizeAssessment()` ensures shapes are consistent for rendering.
 */
/**
 * State reference (expanded):
 * - `isChartVisible` toggles the chart panel visibility.
 * - `chart` holds the Chart.js instance for reuse and updates.
 * - `imageChart` stores the base64 snapshot used in PDF exports.
 * - `labels` provides axis labels for the chart series.
 * - `activeCategory` tracks the selected row/category.
 * - `activeResult` stores the label currently shown in the dialog.
 * - `x` and `y` are layout offsets used in PDF rendering.
 *
 * Assessment tracking:
 * - `currentAssessment` indicates which assessment is active.
 * - `assessment` stores the primary assessment payload.
 * - `secondAssessment` stores the comparison payload (if any).
 * - `isCompare` marks whether the UI is in comparison mode.
 * - `isComparingAssessments` toggles dual-assessment behavior.
 *
 * Adjustment state:
 * - `currentResult` is the selected row's result object.
 * - `activeValue` is the numeric score for the selected row.
 * - `effortResult` is the human-readable bucket label.
 * - `textAreaValue` stores the justification text.
 * - `isChangeJustified` ensures a justification was provided.
 *
 * Progress bar values:
 * - `barProgress` feeds the progress bar in the dialog.
 * - `barVariant` sets the color theme for the bar.
 *
 * Active list:
 * - `activeInteroperabilitiesOrDimensionList` drives table data.
 *
 * Dialog references:
 * - `adjustementDialog` opens and closes the adjustment modal.
 * - `changeTextArea` provides access to the justification input.
 * - `resultBadge` displays the current result in the dialog.
 *
 * Export helpers:
 * - `adjustementResults` maps labels to numeric values.
 * - `contributionID` is read from query params when provided.
 * - `loading` blocks the UI while processing calculations.
 *
 * Local storage notes:
 * - Assessments are persisted after calculations and adjustments.
 * - Comparison mode saves both assessments independently.
 */
export class SummaryComponent implements OnInit {
    // References to UI components
    @ViewChild("myTable") myTable: EuiTableV2Component;
    @ViewChild("adjustementDialog") adjustementDialog: EuiDialogComponent;
    @ViewChild("progressBar") progressBar: EuiProgressBarComponent;
    @ViewChild("resultBadge") resultBadge: EuiBadgeComponent;
    @ViewChild("changeTextArea") changeTextArea: EuiTextareaComponent;
    @ViewChild("summaryPage", { static: true }) summaryPage: ElementRef;
    @ViewChild('loadingDialog') loadingDialog: EuiDialogComponent;

    // Flags and UI state
    isChartVisible: boolean = false; // Controls chart visibility
    chart: Chart;                     // Chart.js chart object
    imageChart: string;               // Base64 representation of chart
    labels: unknown[] = [];           // Labels used for chart axes
    activeCategory: string = "";      // Current selected category
    activeResult: string = "";        // Current displayed result
    x: number = 20;                   // UI positioning (example)
    y: number = 20;                   // UI positioning (example)

    currentAssessment: number = 1;    // Indicates which assessment is being viewed
    isChangeJustified: boolean = false; // Tracks if a change has justification
    activeInteroperabilitiesOrDimensionList: Interoperability[] = [] // Active items to display

    currentResult: Result = emptyResult; // Current overall result

    activeValue: number = 0;          // Current score for active category
    effortResult: string = "";        // Effort level description

    // Cached input for the justification textarea in the adjustment dialog.
    textAreaValue: string = "";       // Value of textarea for justifications

    // Progress bar values
    barProgress: number = 0;
    barVariant: string = "warning";
    isCompare: boolean = false;       // Indicates if we are comparing two assessments
    isComparingAssessments: boolean = false; // True if two assessments exist

    // Preset result adjustment options
    adjustementResults = [
        { resultString: "Ad-hoc", resultValue: 20, barProgress: 20, barVariant: "danger" },
        { resultString: "Opportunistic", resultValue: 40, barProgress: 40, barVariant: "danger" },
        { resultString: "Essential", resultValue: 60, barProgress: 60, barVariant: "warning" },
        { resultString: "Sustainable", resultValue: 80, barProgress: 80, barVariant: "warning" },
        { resultString: "Seamless", resultValue: 100, barProgress: 100, barVariant: "success" },
    ];

    // Current assessment and optional second assessment (for comparison)
    assessment: Assessment = emptyAssessment;
    secondAssessment: Assessment = null;

    contributionID: string = null;    // Optional ID from query params
    loading: boolean = false;         // Loading indicator for async operations

    constructor(
        @Inject(CONFIG_TOKEN) private readonly config: EuiAppConfig,
        private readonly assessmentService: AssessmentService,
        private readonly interoperabilityService: InteroperabilityService,
        private readonly dimensionService: DimensionService,
        public router: Router,
        public route: ActivatedRoute,
        private readonly http: HttpClient,
        private readonly euiGrowlService: EuiGrowlService,
        public growlService: EuiGrowlService
    ) {
        // Subscribe to route query params to get contribution ID
        this.route.queryParams.subscribe(params => {
            this.contributionID = params['contributionID'];
        })
    }

    /**
     * Component initialization
     * Loads assessment(s) from local storage and decides if comparison is needed
     */
    ngOnInit() {
        this.loading = true;

        // Load assessments from local storage
        this.assessment = this.assessmentService.getFromLocalStorage();
        this.secondAssessment = this.assessmentService.getSecondAssessmentFromLocalStorage();

        // Decide comparison mode based on availability and validity of results
        // Determine if we should compare assessments
        if (this.secondAssessment == null)
            this.isComparingAssessments = false;
        else 
            this.isComparingAssessments = this.hasValidAssessments(this.assessment, this.secondAssessment);

        // Initialize the active list of dimensions/interoperabilities to display
        this.initializeActiveList();

        // Process the assessments for display
        this.processAssessments(this.assessment, this.secondAssessment);
        
        // Persist assessments when comparing to avoid stale UI after reloads
        // Save assessments back to local storage if comparing
        if (this.isComparingAssessments) {
            this.assessmentService.saveInLocalStorage();
            this.assessmentService.saveSecondAssessmentInLocalStorage();
        }
    }
    
    /**
     * Handles the comparison of two assessments
     */
    // Prepare view/dimension list for comparison mode.
    handleCompareAssessments(assessment, secondAssessment) {
        this.loading = true;

        // Determine the list of items to display (views vs dimensions)
        if (this.assessmentService.getSecondAssessment().views.length > 0)
            this.activeInteroperabilitiesOrDimensionList = this.assessmentService.getActiveInteroperabilities();
        else
            this.activeInteroperabilitiesOrDimensionList = this.assessmentService.getActiveDimensions();

        this.calculateAssessmentResults();
        this.displayAssessment();
    }

    /**
     * Handles the case of a single assessment
     */
    // Prepare view/dimension list for single-assessment mode.
    handleOneAssessment() {
        this.loading = true;

        // Determine the active list of items (views vs dimensions)
        if (this.assessmentService.getIsViews())
            this.activeInteroperabilitiesOrDimensionList = this.assessmentService.getActiveInteroperabilities();
        else
            this.activeInteroperabilitiesOrDimensionList = this.assessmentService.getActiveDimensions();

        // Decide if calculation is needed or just display existing results
        if (this.assessmentService.getResultList().length == 0) {
            this.calculateAssessmentResults();
        } else {
            this.displayAssessment();
        }
    }

    /**
     * Shows the assessment chart and updates the UI
     */
    // Finalize UI state and render chart for the current assessment.
    displayAssessment() {
        this.isChartVisible = true;
        this.loading = false;

        // Save current state in local storage
        this.assessmentService.saveInLocalStorage();

        // Create the chart visualization
        this.createChart();
    }

    /**
     * Returns true if both assessments have valid results
     */
    // Validate that both assessments have calculated results.
    public hasValidAssessments(assessment: Assessment, secondAssessment: Assessment): boolean {
        return assessment?.resultList?.length > 0 && secondAssessment?.resultList?.length > 0;
    }

    /**
     * Initializes the list of active items to display
     */
    // Select the active list (views or dimensions) for display.
    public initializeActiveList(): void {
        const isComparing = this.isComparingAssessments;

        // When comparing, rely on the second assessment to decide views vs dimensions
        const hasViews = isComparing 
            ? this.assessmentService.getSecondAssessment().views.length > 0
            : this.assessmentService.getIsViews();
        
        this.activeInteroperabilitiesOrDimensionList = hasViews
            ? this.assessmentService.getActiveInteroperabilities()
            : this.assessmentService.getActiveDimensions();
    }

    /**
     * Processes assessments for display based on available results
     */
    // Choose the correct display path based on comparison and results.
    public processAssessments(assessment: Assessment, secondAssessment: Assessment): void {
        if (this.isComparingAssessments) {
            // Both assessments have results
            this.displayAssessmentData([assessment], secondAssessment);
        } else if (assessment.resultList.length === 0) {
            // No results exist, calculate them
            this.calculateAssessmentResults();
        } else {
            // Only the first assessment has results
            this.displayAssessmentData([assessment], null);
        }
    }

    /**
     * Calculates assessment results by sending answers to the backend
     */
    // Call backend to compute results from answers.
    public calculateAssessmentResults(): void {
        this.loading = true;

        // Build the list of answers the backend expects
        const headers = new HttpHeaders({ "Content-Type": "application/json" });
        const answersToSend = this.buildAnswersPayload();

        // Build payload for backend
        const summaryAssessment = {
            assessmentDescription: this.assessmentService.get().assessmentDescription,
            name: this.assessmentService.get().name,
            organisation: this.assessmentService.get().organisation,
            email: this.assessmentService.get().email,
            answerList: answersToSend
        };

        this.http.post("/assessment", summaryAssessment, { headers }).subscribe({
            next: (response: Assessment) => {
                // Update local assessment state
                this.assessmentService.setCriteriaList(response.criteriaList);
                this.assessmentService.setResultList(response.resultList);
                this.assessmentService.setGlobalResult(response.globalResult);

                const secondAssessment = this.assessmentService.getSecondAssessmentFromLocalStorage();
                
                // Display the results
                this.displayAssessmentData(
                    [response],
                    this.isComparingAssessments ? secondAssessment : null
                );

                this.assessmentService.saveInLocalStorage();
                this.loading = false;
            },
            error: (error: unknown) => {
                this.loading = false;
                console.error("ERROR " + JSON.stringify(error));
            },
        });
    }

    /**
     * Builds the answers payload from the active list
     */
    // Flatten questions into the backend payload shape.
    public buildAnswersPayload(): QuestionAnswers[] {
        const answersToSend: QuestionAnswers[] = [];

        // Flatten questions into the backend-friendly payload shape
        for (const interoperability of this.activeInteroperabilitiesOrDimensionList) {
            for (const question of interoperability.questions) {
                answersToSend.push({
                    interoperabilityName: interoperability.name,
                    justification: question.justification,
                    selectedAnswer: question.selectedAnswer
                });
            }
        }
        return answersToSend;
    }

    /**
     * Handles the previous button navigation
     */
    // Reset state and navigate back to the previous step.
    onPreviousPressed(): void {
        this.assessmentService.setResultList([]);
        this.assessmentService.removeFromLocalStorage();
        this.assessmentService.removeSecondAssessmentFromLocalStorage();
        this.router.navigate([
            this.isComparingAssessments ? "/editor/compare" : "/editor/criteria"
        ]);
    }

    /**
     * Displays assessment results and sets chart comparison flags
     */
    // Bind result data and refresh chart state.
    public displayAssessmentData(assessments: Assessment[], secondAssessment: Assessment | null): void {
        // Toggle compare mode when a second assessment has valid results
        if (secondAssessment?.resultList && secondAssessment.resultList.length > 0) {
            this.isCompare = true;
        } else {
            this.isCompare = false;
        }

        this.isChartVisible = true;
        this.loading = false;

        // Render chart visualization
        this.createChart();
    }

   /**
     * Creates and renders a radar chart using Chart.js based on assessment results
     */
    // Build the chart datasets and render the visualization.
    public createChart(): void {
        // Prepare datasets for the chart (one for each assessment)
        let datasets = this.buildDatasets();

        // If a previous chart exists, destroy it to avoid overlap
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }

        // Set chart labels depending on whether we are using "views" or "dimensions"
        this.labels = this.assessmentService.getIsViews() 
            ? this.interoperabilityService.getInteroperabilitiesStrings() 
            : this.dimensionService.getDimensionListStrings();

        // Delay execution to ensure the DOM canvas element exists
        setTimeout(() => {
            const ctx = document.getElementById("MyChart") as HTMLCanvasElement;

            // Warn if canvas is missing
            if (!ctx) {
                console.warn("Canvas element with id 'MyChart' not found");
                return;
            }

            // Warn if there are no labels to display
            if (!this.labels?.length) {
                console.warn("No labels available for chart");
                return;
            }

            // Warn if datasets are empty
            if (!datasets.length) {
                console.warn("No datasets available for chart");
                return;
            }

            try {
                // Create the radar chart
                this.chart = new Chart(ctx, {
                    type: "radar",
                    data: { labels: this.labels, datasets },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        elements: { line: { borderWidth: 3 } },
                        scales: {
                            r: {
                                min: 0,
                                beginAtZero: true,
                                ticks: { stepSize: 10 } // Set step size for radial ticks
                            }
                        },
                        animation: {
                            // Convert chart to image after animation completes
                            onComplete: () => {
                                if (this.chart?.canvas) {
                                    try {
                                        this.imageChart = this.chart.toBase64Image("image/png", 1);
                                    } catch (error) {
                                        console.error("Error converting chart to image:", error);
                                    }
                                }
                            }
                        }
                    },
                });
            } catch (error) {
                console.error("Error creating chart:", error);
            }
        }, 0);
    }

    /**
     * Builds a map of values for a given assessment
     * Maps interoperability or dimension names to their result values
     * @param assessment Assessment object
     * @param assessmentID Optional ID to distinguish between assessments
     * @returns Record<string, number> mapping category names to result values
     */
    public buildValuesForAssessment(assessment: Assessment, assessmentID: number) {
        // Default maps for interoperabilities and dimensions
        const interoperabilitiesMap: Record<string, number> = {
            "Legal Interoperability": 0,
            "Organisational Interoperability": 0,
            "Semantic Interoperability": 0,
            "Technical-Application Interoperability": 0,
            "Technical-Infrastructure Interoperability": 0
        };
        const dimensionsMap: Record<string, number> = {
            "Structural Interoperability Dimension": 0,
            "Behavieoural Interoperability Dimension": 0,
            "Governance Interoperability Dimension": 0,
        };

        // Choose the map depending on whether "views" or "dimensions" are active
        const activeMap = this.assessmentService.getIsViews() ? interoperabilitiesMap : dimensionsMap;

        // Fill the map with actual result values from the assessment
        for (const result of assessment.resultList) {
            if (result.interoperabilityName in activeMap) {
                activeMap[result.interoperabilityName] = result.resultValue;
            }
        }

        return activeMap;
    }

    /**
     * Builds datasets for the radar chart based on available assessments
     * Supports comparison mode if a second assessment exists
     * @returns Array of dataset objects compatible with Chart.js
     */
    public buildDatasets(): any[] {
        const datasets = [];

        // Add first assessment dataset if results exist
        if (this.assessment.resultList.length > 0) {
            datasets.push({
                label: this.assessmentService.getNewSpecification(), // Name of the specification
                data: Object.values(this.buildValuesForAssessment(this.assessment, 1)), // Values
                backgroundColor: this.isCompare ? "rgba(255, 99, 132, 0.2)" : "rgba(255, 99, 132, 0.5)",
                borderColor: "rgba(255, 99, 132, 1)",
                pointBackgroundColor: "rgba(255, 99, 132, 1)",
                // Additional styling if in comparison mode
                ...(this.isCompare && {
                    fill: true,
                    pointBorderColor: "#fff",
                    pointHoverBackgroundColor: "#fff",
                    pointHoverBorderColor: "rgba(255, 99, 132, 1)",
                }),
            });
        }

        // Add second assessment dataset for comparison if available
        if (this.secondAssessment?.resultList?.length > 0) {
            datasets.push({
                label: this.assessmentService.getSecondAssessment().newSpecification,
                data: Object.values(this.buildValuesForAssessment(this.secondAssessment, 2)),
                fill: true,
                backgroundColor: "rgba(54, 162, 235, 0.2)",
                borderColor: "rgb(54, 162, 235)",
                pointBackgroundColor: "rgb(54, 162, 235)",
                pointBorderColor: "#fff",
                pointHoverBackgroundColor: "#fff",
                pointHoverBorderColor: "rgb(54, 162, 235)",
            });
        }

        return datasets;
    }


    /**
     * Updates the result of the current category for the assessment.
     * Also updates the progress bar, current result object, and saves changes to local storage.
     * @param result - The new result string selected (e.g., "Essential")
     * @param assessmentId - Optional: 1 for main assessment, 2 for second assessment (comparison)
     */
    // Update dialog state when selecting a new result.
    public updateResult(result: string, assessmentId?: number): void {
        // Find the corresponding result info (progress, variant, value) from predefined adjustementResults
        const resultInfo = this.adjustementResults.find(
            (adjustementResult) => adjustementResult.resultString === result
        );

        // Update progress bar and visual indicator
        this.barProgress = resultInfo.barProgress;
        this.barVariant = resultInfo.barVariant;

        // Update the current result object displayed on the UI
        this.currentResult.resultString = resultInfo.resultString;
        this.currentResult.resultValue = resultInfo.resultValue;
        this.currentResult.interoperabilityResult = this.getOverallResultByValueOnly(resultInfo.resultValue);

        // Map the result string to a numeric value for storage/logic purposes
        const resultValue = this.getResultValue(result);

        // Build the adjusted result object for storage in the assessment service
        const adjustedResult: Result = {
            interoperabilityName: this.activeCategory,
            resultString: result,
            resultValue: resultValue,
            interoperabilityResult: this.currentResult.interoperabilityResult
        };

        // Save the adjusted result in the correct assessment (main or second)
        if (assessmentId === 2) {
            this.assessmentService.setResultByCategoryInSecondAssessment(adjustedResult);
        } else {
            this.assessmentService.setResultByCategory(adjustedResult);
        }

        // Persist changes in local storage
        this.assessmentService.saveInLocalStorage();
    }


    /**
     * Maps a result string to a numeric value.
     * @param result - The result string
     * @returns Numeric value corresponding to the result string
     */
    public getResultValue(result: string): number {
        const valueMap: { [key: string]: number } = {
            "Ad-hoc": 20,
            "Opportunistic": 40,
            "Essential": 60,
            "Sustainable": 80,
            "Seamless": 100
        };
        // Return default value of 50 if result is not found
        return valueMap[result] ?? 50;
    }


    /**
     * Shows a warning message if the user tries to change the result without justification.
     */
    public showRequiredText(): void {
        this.euiGrowlService.growl(
            {
                severity: "warning",
                summary: "Warning",
                detail: "Please justify the change before changing the result",
            },
            false, // sticky
            false, // closable
            3000,  // duration in ms
            "bottom-right" // position
        );
    }


    /**
     * Triggered when the user confirms the new result from the UI.
     * Requires that a justification has been entered in the text area.
     */
    // Persist a manual adjustment and update outputs.
    onConfirmNewResult(): void {
        if (this.textAreaValue.length > 0) {
            // Mark that the change has been justified
            this.isChangeJustified = true;
            // Apply and submit the new result
            this.confirmNewResult();
        } else {
            // Warn the user to provide justification
            this.showRequiredText();
        }
    }


    /**
     * Confirms the new result and prepares the adjustment payload to submit.
     * The payload includes the assessment number, new result, previous result, justification, and the current result list.
     */
    public confirmNewResult(): void {
        const adjustmentData = {
            assessment: this.currentAssessment,
            adjustment: {
                interoperabilityName: this.currentResult.interoperabilityName,
                newResultString: this.currentResult.resultString,
                newResultValue: this.currentResult.resultValue,
                lastResultString: this.effortResult,
                explanation: this.textAreaValue, // User justification
            },
            resultList: this.currentAssessment === 2 
                ? this.assessmentService.getSecondAssessment().resultList
                : this.assessmentService.getResultList()
        };

        // Submit the adjustment data to the backend or assessment service
        this.submitAdjustment(adjustmentData);
    }


    /**
     * Determines the overall result of an assessment based on a numeric value.
     * Updates the global result in the assessment service and saves it in local storage.
     * @param value - Numeric value representing the assessment result
     * @returns "Incompatible" if value <= 80, "Not Incompatible" otherwise
     */
    getOverallResultByValue(value: number): "Incompatible" | "Not Incompatible" {
        const result = value > 80 ? "Not Incompatible" : "Incompatible";

        // Save global result in the assessment service
        this.assessmentService.setGlobalResult(result);
        this.assessmentService.saveInLocalStorage();

        return result;
    }

    /**
     * Displays a success growl message to the user.
     * @param message - The message text to display
     */
    public showSuccessMessage(message: string): void {
        this.euiGrowlService.growl(
            {
                severity: "success",
                summary: "Success",
                detail: message,
            },
            false,       // sticky
            false,       // closable
            3000,        // duration in ms
            "bottom-right" // position
        );
    }

    /**
     * Submits an adjustment made by the user to the backend or service.
     * Updates the assessment's adjustment list, sends resultList to backend, and updates local storage.
     * @param adjustmentData - Object containing assessment ID, adjustment info, and result list
     */
    public submitAdjustment(adjustmentData: any): void {
        this.loading = true;

        const { assessment, adjustment, resultList } = adjustmentData;

        // Add the adjustment to the appropriate assessment
        if (assessment === 1) {
            this.assessmentService.get().adjustmentList.push(adjustment);
        } else {
            this.assessmentService.getSecondAssessment().adjustmentList.push(adjustment);
        }

        const headers = new HttpHeaders({ "Content-Type": "application/json" });
        const payload = { resultList };
        this.textAreaValue = ""; // Clear the justification text area

        // Send adjustment data to backend
        this.http.post("/update-assessment", payload, { headers }).subscribe({
            next: (response: Assessment) => {
                // Update assessment with response data
                this.updateAssessmentAfterAdjustment(response, assessment);

                // Save changes in local storage
                if (assessment == 1)
                    this.assessmentService.saveInLocalStorage();
                else 
                    this.assessmentService.saveSecondAssessmentInLocalStorage();

                // Show success message and stop loading indicator
                this.showSuccessMessage("The result has been changed successfully");
                this.loading = false;
            },
            error: (error: any) => {
                this.loading = false;
                console.error("ERROR " + JSON.stringify(error));
            },
        });
    }

    /**
     * Updates the assessment or second assessment after receiving the response from backend.
     * Also regenerates the chart to reflect updated results.
     * @param response - Updated assessment object from backend
     * @param assessmentId - 1 for main assessment, 2 for second assessment
     */
    public updateAssessmentAfterAdjustment(response: Assessment, assessmentId: number): void {
        if (assessmentId === 1) {
            this.assessmentService.setResultList(response.resultList);
            this.assessmentService.setGlobalResult(response.globalResult);
        } else {
            this.assessmentService.setSecondAssessmentResultList(response.resultList);
            this.assessmentService.setSecondAssessmentGlobalResult(response.globalResult);
        }

        // Regenerate chart after updates
        this.createChart();
    }

    /**
     * Returns overall result string based on numeric value, without updating global result.
     * @param value - Numeric value of the assessment
     * @returns "Incompatible" if value <= 80, "Not Incompatible" otherwise
     */
    public getOverallResultByValueOnly(value: number): "Incompatible" | "Not Incompatible" {
        return value > 80 ? "Not Incompatible" : "Incompatible";
    }

    /**
     * Opens the adjustment dialog for editing a row result.
     * Loads the current result and sets necessary properties for editing.
     * @param row - The row object being edited
     * @param assessmentId - 1 for main assessment, 2 for second assessment
     */
    // Open adjustment dialog for a selected category.
    public onRowEdit(row: any, assessmentId: number): void {
        this.adjustementDialog.openDialog();
        this.currentAssessment = assessmentId;
        this.activeCategory = row.interoperabilityName;
        this.effortResult = `${row.resultValue} - ${row.resultString}`;

        // Load the current result object based on the assessment
        this.currentResult = assessmentId === 2
            ? this.assessmentService.getResultByCategoryFromSecondAssessment(this.activeCategory)
            : this.assessmentService.getResultByCategory(this.activeCategory);

        // Update the result values and progress bar to match current row
        this.updateResult(this.currentResult.resultString, assessmentId);
    }

    /**
     * Downloads the selected assessment (main or second) as a JSON file.
     * @param assessmentId - 1 for main assessment, 2 for second assessment
     */
    // Export assessment results as JSON files.
    download(assessmentId: number) {
        let data;
        if (assessmentId === 2) data = this.assessmentService.getSecondAssessment();
        else data = this.assessmentService.get();

        const fileName = "assessment";
        const exportType = exportFromJSON.types.json;

        exportFromJSON({ data, fileName, exportType });
    }

    /**
     * Disables the accept button in the adjustment dialog.
     * Typically used when validation fails or justification is missing.
     */
    public onAcceptButtonDisable(): void {
        this.adjustementDialog.disableAcceptButton();
    }


    /**
     * Generates a PDF report for the current assessment using jsPDF and autoTable.
     * Includes cover page, table of contents, introduction, assessment summary, detailed results per category,
     * and a radar chart if available.
     */
    // Generate a PDF for a single assessment.
    exportPDFNewAssessment() {
        // Get metadata and global result
        const specificationName = this.assessmentService.getNewSpecification();
        const rieName = this.assessmentService.getRieName();
        const globalResult = this.assessmentService.getGlobalResult();

        // Create a new PDF document, A4 portrait
        const doc = new jsPDF("p", "mm", "a4");

        // Load cover image
        const img = new Image();
        img.src = "../../../../assets/CAMSS INCOMPATIBILITY SCENARIO.png";

        // Add cover image
        doc.addImage(img, "png", 75, 60, 65, 65);

        // Add title to cover page
        doc.setFont("helvetica", "bold");
        doc.text("CAMSS Incompatibility Assessment", 65, 135);
        doc.text("of ", 110, 145);
        doc.text(specificationName, 58, 155);

        // Add a new page for contents and text
        doc.addPage();

        // Initialize starting coordinates
        this.x = 20;
        this.y = 20;

        // Build Table of Contents
        let index: string =
            "\tTable of contents\n\n\t1.	Introduction\n\t2.	Assessment Summary\n\t\t";

        // Add sections for either views (interoperabilities) or dimensions
        if (this.assessmentService.getViewsLengthFromCurrentAssessment() > 0) {
            let h = 1;
            for (const view of this.assessmentService.getActiveInteroperabilities()) {
                index += "2." + h + ".	" + view + "\n\t\t";
                h++;
            }
            index = index.slice(0, -1) + "3.	Assessments Results";
        } else if (this.assessmentService.getDimensionsLengthFromCurrentAssessment() > 0) {
            let h = 1;
            for (const view of this.assessmentService.getActiveDimensions()) {
                index += "2." + h + ".	" + view + "\n\t\t";
                h++;
            }
            index = index.slice(0, -1) + "3.	Assessments Results";
        }

        // Render Table of Contents
        doc.setFontSize(11);
        doc.cell(this.x, this.y, 170, 52, index, 0.1, "center");

        // Introduction section
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        this.x += 10;
        this.y += 60;
        doc.text("Introduction", 30, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");
        const p1Introduction =
            "This report presents the findings from the CAMSS incompatibility assessment scenario, aimed at evaluating the impact of integrating new specifications or standards into an existing environment, referred to as the AS-IS environment. The primary objective is to determine whether these integrations threaten the interoperability of the environment with existing data and information exchange solutions. This assessment helps anticipate how the integration of new digital business capabilities or updated interoperability requirements might shape the future TO-BE Environment, aligning with desired interoperability outcomes.";
        this.y += 6;
        doc.text(p1Introduction, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Assessment summary section
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        this.y += 40;
        doc.text("Assessment summary", this.x, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");
        const p1AssessmentSummary =
            `This section provides a consolidated overview of the CAMSS incompatibility assessment conducted on the integration of ${specificationName} into the RIE ${rieName}. It summarizes key findings from the evaluation of selected aspects of interoperability within the AS-IS environment.`;
        this.y += 6;
        doc.text(p1AssessmentSummary, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Positive/negative result narrative
        const positiveResult = true;
        const p2AssessmentSummary = `Upon concluding the assessment, it has been determined that the integration of ${specificationName} into the RIE ${rieName} can be considered: `;
        this.y += 20;
        doc.text(p2AssessmentSummary, this.x, this.y, { align: "justify", maxWidth: 150 });

        doc.setFont("helvetica", "bold");
        const p3AssessmentSummary = globalResult;
        this.y += 20;
        doc.text(p3AssessmentSummary, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Add explanation paragraph
        let p4AssessmentSummary = positiveResult
            ? "This outcome identifies the extent to which the new specification aligns with the interoperability of the existing environment. "
            : "This outcome identifies the extent to which the new specification challenges the interoperability of the existing environment. ";
        p4AssessmentSummary += `The detailed analysis herein serves as a critical tool for understanding the implications of adopting ${specificationName} within the current operational environment.`;
        this.y += 12;
        doc.setFont("helvetica", "normal");
        doc.text(p4AssessmentSummary, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Prepare body for autoTable
        const body: RowInput[] = [];

        // If assessment is by views (interoperabilities)
        if (this.assessmentService.getViewsLengthFromCurrentAssessment() > 0) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor("#0D0D0D");
            const p1Views = "Within the following subsections, the result per LOST view assessed will shown. ";
            this.y += 20;
            doc.text(p1Views, this.x, this.y, { align: "justify", maxWidth: 150 });

            // Loop through each interoperability result and write details
            for (let index = 0; index < this.assessmentService.getResultList().length; index++) {
                const resultList: Result = this.assessmentService.getResultList()[index];
                const result = resultList.resultString;

                // Check which interoperability category and write respective section
                const categories = [
                    "Legal Interoperability",
                    "Organisational Interoperability",
                    "Semantic Interoperability",
                    "Technical-Application Interoperability",
                    "Technical-Infrastructure Interoperability"
                ];

                if (categories.includes(resultList.interoperabilityName)) {
                    // Set title for category
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(12);
                    doc.setTextColor("#2F5496");
                    this.y += index === 0 ? 6 : 13;
                    doc.text(resultList.interoperabilityName.replace(/-/g, " "), this.x, this.y);

                    // Add description paragraph
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(11);
                    doc.setTextColor("#0D0D0D");
                    this.y += 6;
                    doc.text(`The results of the incompatibility assessment for the ${resultList.interoperabilityName} are the following.`, this.x, this.y, {
                        align: "justify",
                        maxWidth: 150
                    });

                    // Add result text
                    doc.setFont("helvetica", "bold");
                    this.y += 6;
                    doc.text("Result: " + result, this.x, this.y, { align: "justify", maxWidth: 150 });

                    // Write detailed results via helper method
                    doc.setFont("helvetica", "normal");
                    this.writeResults(doc, resultList.interoperabilityName, result, 0);

                    // Add new page if needed
                    if (this.y > 262 && index + 1 < this.assessmentService.getResultList().length) {
                        doc.addPage();
                        this.y = 20;
                    }

                    // Add to table body
                    body.push([resultList.interoperabilityName, result]);
                }
            }
        } else {
            // If assessment is by dimensions, similar processing for structural, behavioural, governance
            const dimensions = [
                { key: "Structural Interoperability Dimension", title: "Structural Dimension", desc: "In relation to the Structural Dimension, the assessment highlights the following." },
                { key: "Behavieoural Interoperability Dimension", title: "Behavioural Dimension", desc: "As for the Behavioural Dimension, the assessment delineates the following." },
                { key: "Governance Interoperability Dimension", title: "Governance Dimension", desc: "Concerning the Governance Dimension, the following findings are noted." }
            ];

            for (let index = 0; index < this.assessmentService.getResultList().length; index++) {
                const resultList: Result = this.assessmentService.getResultList()[index];
                const dimension = dimensions.find(d => d.key === resultList.interoperabilityName);
                if (!dimension) continue;

                doc.setFont("helvetica", "bold");
                doc.setFontSize(12);
                doc.setTextColor("#2F5496");
                this.y += index === 0 ? 6 : 13;
                doc.text(dimension.title, this.x, this.y);

                doc.setFont("helvetica", "normal");
                doc.setFontSize(11);
                doc.setTextColor("#0D0D0D");
                this.y += 6;
                doc.text(dimension.desc, this.x, this.y, { align: "justify", maxWidth: 150 });

                doc.setFont("helvetica", "bold");
                this.y += 6;
                doc.text("Result: " + resultList.resultString, this.x, this.y, { align: "justify", maxWidth: 150 });

                doc.setFont("helvetica", "normal");
                this.writeResults(doc, dimension.title, resultList.resultString, 0);

                if (this.y > 262 && index + 1 < this.assessmentService.getResultList().length) {
                    doc.addPage();
                    this.y = 20;
                }

                body.push([resultList.interoperabilityName, resultList.resultString]);
            }
        }

        // Add results summary section
        doc.addPage();
        this.y = 20;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        doc.text("Assessments Results", this.x, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");
        const p1Results = `This section depicts the incompatibility assessment results of the specification ${specificationName}. The “Incompatibility” indicator measures the No Incompatibility or Incompatibility of the assessed specification ${specificationName} in regards to the applicable criteria`;
        this.y += 6;
        doc.text(p1Results, this.x, this.y, { align: "justify", maxWidth: 150 });

        doc.setFont("helvetica", "bold");
        const p2Results = "The assessment is " + globalResult;
        this.y += 19;
        doc.text(p2Results, this.x, this.y, { align: "justify", maxWidth: 150 });

        this.y += 12;

        // Render table with categories and results
        autoTable(doc, {
            startY: this.y,
            head: [["Category", "Incompatibility result"]],
            body: body,
            theme: "striped",
            headStyles: { fillColor: "#343a40" },
        });

        // Include chart image if available
        if (this.imageChart) {
            doc.addImage(this.imageChart, "PNG", 5, 110, 200, 200);
        }

        // Save the PDF with default filename
        return doc.save("assessment");
    }


    public writeResults(
        doc: jsPDF,
        view: string,
        result: string,
        firstY: number
    ) {
        let p2View = "";

        // Adjust the Y position before writing the result paragraph
        this.y = this.y + firstY;

        // Switch based on the result to write an appropriate message
        switch (result) {
            case "Not Incompatible":
                // Message for compatible case
                p2View =
                    "The assessment finds that the integration is not incompatible, showing compatibility within the " +
                    view +
                    ". ";
                this.y = this.y + 6;
                doc.text(p2View, this.x, this.y, {
                    align: "justify",
                    maxWidth: 150,
                });
                break;
            case "Incompatible":
                // Message for incompatible case
                p2View =
                    "The specification is found to be incompatible for the " +
                    view +
                    ", indicating fundamental conflicts that prevent integration.";
                this.y = this.y + 6;
                doc.text(p2View, this.x, this.y, {
                    align: "justify",
                    maxWidth: 150,
                });
                break;
            default:
                break;
        }
    }

    // Generate a PDF comparing two assessments.
    exportPDFCompare() {
        // Create a new PDF document (portrait, mm, A4)
        const doc = new jsPDF("p", "mm", "a4");

        // Get the data for the primary and secondary assessment
        const assessment1 = this.getPrimaryAssessmentData();
        const assessment2 = this.getSecondaryAssessmentData();

        // Add sections sequentially
        this.addCoverPage(doc, assessment1.specificationName, assessment2.specificationName);
        this.addTableOfContents(doc, assessment1.specificationName, assessment2.specificationName);
        this.addIntroductionSection(doc);
        this.addAssessmentSummarySection(doc, assessment1, assessment2);
        this.addAssessmentResultsSection(doc, assessment1, assessment2);

        // Save the PDF file with a default name
        return doc.save("assessment");
    }

    // Retrieve primary assessment data from the service
    public getPrimaryAssessmentData() {
        return {
            rieName: this.assessmentService.getRieName(),
            specificationName: this.assessmentService.getNewSpecification(),
            globalResult: this.assessmentService.getGlobalResult(),
            resultList: this.assessmentService.getResultList(),
            viewsLength: this.assessmentService.getViewsLengthFromCurrentAssessment(),
        };
    }

    // Retrieve secondary assessment data from the service
    public getSecondaryAssessmentData() {
        const secondAssessment = this.assessmentService.getSecondAssessment();
        return {
            rieName: secondAssessment.rieName,
            specificationName: secondAssessment.newSpecification,
            globalResult: secondAssessment.globalResult,
            resultList: this.assessmentService.getResultListFromSecondAssessment(),
            viewsLength: this.assessmentService.getViewsLengthFromSecondAssessment(),
        };
    }

    // Add the cover page of the PDF with title and specification names
    public addCoverPage(doc: jsPDF, spec1: string, spec2: string) {
        const img = new Image();
        img.src = "../../../../assets/CAMSS INCOMPATIBILITY SCENARIO.png";

        const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

        // Add the main image/logo
        doc.addImage(img, "png", 75, 60, 65, 65);

        // Add the title and specification names, centered
        doc.setFont("helvetica", "bold");
        doc.text("CAMSS Incompatibility scenario", pageWidth / 2, 135, { align: "center" });
        doc.text("Compare incompatibility assessment of ", pageWidth / 2, 145, { align: "center" });
        doc.text(spec1, pageWidth / 2, 155, { align: "center" });
        doc.text(" and ", pageWidth / 2, 165, { align: "center" });
        doc.text(spec2, pageWidth / 2, 175, { align: "center" });
    }

    // Add a table of contents page
    public addTableOfContents(doc: jsPDF, spec1: string, spec2: string) {
        doc.addPage(); // Start a new page for TOC
        this.x = 20;
        this.y = 20;

        const toc = 
            "\tTable of contents\n\n\t1.\tIntroduction\n\t2.\tAssessment summary per specification\n" +
            `\t\t1.\t${spec1}\n\t\t2.\t${spec2}\n\t3.\tAssessments Results`;

        doc.setFontSize(11);
        // Create a text cell for TOC
        doc.cell(this.x, this.y, 170, 52, toc, 0.1, "center");
    }

    // Add the introduction section
    public addIntroductionSection(doc: jsPDF) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");

        this.x = this.x + 10;
        this.y = this.y + 60;
        doc.text("Introduction", 30, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");

        const introText =
            "This report presents the findings from the CAMSS incompatibility assessment scenario, aimed at evaluating the impact of integrating new specifications or standards into an existing environment, referred to as the AS-IS environment. The primary objective is to determine whether these integrations threaten the interoperability of the environment with existing data and information exchange solutions. This assessment helps anticipate how the integration of new digital business capabilities or updated interoperability requirements might shape the future TO-BE Environment, aligning with desired interoperability outcomes.";

        this.y = this.y + 6;
        // Write the paragraph with justification and max width
        doc.text(introText, this.x, this.y, { align: "justify", maxWidth: 150 });
    }

    // Add the assessment summary section for both specifications
    public addAssessmentSummarySection(doc: jsPDF, assessment1: any, assessment2: any) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        this.y = this.y + 40;
        doc.text("Assessment summary per specification", this.x, 125);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");

        const summaryText =
            "This section provides a consolidated overview of the comparison of the assessments performed using the CAMSS Incompatibility Scenario for the following specifications:";

        this.y = this.y + 6;
        doc.text(summaryText, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Add summary blocks for each specification
        this.addAssessmentBlock(doc, assessment1.specificationName, assessment1.globalResult);
        this.addAssessmentBlock(doc, assessment2.specificationName, assessment2.globalResult);

        // Add overall comparison summary between the two specifications
        this.overallSummaryComparison(
            doc,
            assessment1.rieName,
            assessment1.globalResult,
            assessment2.rieName,
            assessment2.globalResult
        );
    }

    // Add individual assessment block (title + global result)
    public addAssessmentBlock(doc: jsPDF, specificationName: string, globalResult: any) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        this.y = this.y + 15;
        doc.text(specificationName, this.x, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");

        // Write global result paragraph
        this.writeGlobalResultsCompare(doc, globalResult, 6);
    }

    // Add the assessment results section (detailed per category/view)
    public addAssessmentResultsSection(doc: jsPDF, assessment1: any, assessment2: any) {
        doc.addPage(); // Start a new page
        this.y = 20;

        // Add section heading
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        doc.text("Assessments Results", this.x, this.y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor("#0D0D0D");

        const resultsIntroText =
            `This section depicts the incompatibility assessment results of the specification ${assessment1.specificationName}. ` +
            `The "Incompatibility" indicator measures the No Incompatibility or Incompatibility of the assessed specification ` +
            `${assessment2.specificationName} in regards to the applicable criteria`;

        this.y = this.y + 6;
        doc.text(resultsIntroText, this.x, this.y, { align: "justify", maxWidth: 150 });

        // Add primary assessment result
        this.y = this.y + 19;
        doc.text(`The assessment is ${assessment1.globalResult}`, this.x, this.y, {
            align: "justify",
            maxWidth: 150,
        });

        // Build table bodies for both assessments
        const body1 = this.buildResultsTable(assessment1);
        const body2 = this.buildResultsTable(assessment2);

        // Add results tables for both assessments
        this.addResultsTable(doc, assessment1.specificationName, body1);
        this.addResultsTable(doc, assessment2.specificationName, body2);

        // Include chart if available
        if (this.imageChart) {
            doc.addImage(this.imageChart, "jpeg", 35, 170, 140, 140);
        }
    }

    // Build the table body for a given assessment
    // Converts each result in the assessment to a RowInput array for autoTable
    public buildResultsTable(assessment: any): RowInput[] {
        const body: RowInput[] = [];

        // Iterate over each result in the assessment and push a row [category, result]
        for (const resultList of assessment.resultList) {
            body.push([resultList.interoperabilityName, resultList.resultString]);
        }

        // Return the table body array
        return body;
    }

    // Add a results table for a specification to the PDF
    public addResultsTable(doc: jsPDF, specificationName: string, body: RowInput[]) {
        // Set formatting for specification title
        doc.setFont("helvetica", "normal");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");

        this.y = this.y + 10; // Add spacing before the title
        doc.text(specificationName, this.x, this.y); // Write the specification name
        this.y = this.y + 5; // Add spacing before the table

        // Generate table using autoTable plugin
        autoTable(doc, {
            startY: this.y,
            head: [["Category", "Incompatibility result"]],
            body: body,
            theme: "striped",
            headStyles: { fillColor: "#343a40" },
        });

        this.y = this.y + 55; // Advance Y position after table to prevent overlapping
    }

    // Write the global assessment result paragraph in the PDF
    // Includes a detailed interpretation of "Not Incompatible" or "Incompatible"
    public writeGlobalResultsCompare(
        doc: jsPDF,
        result: string,
        firstY: number
    ) {
        let p2View = "";
        let p3View = "";

        p2View = result; // Display the raw result first

        switch (result) {
            case "Not Incompatible":
                // Add spacing before writing the result
                this.y = this.y + firstY;

                // Write the global result
                doc.text(p2View, this.x, this.y, { align: "justify", maxWidth: 150 });

                // Write an explanatory paragraph for a positive result
                p3View =
                    "The overall assessment indicates that the integration is not incompatible, demonstrating compatibility across various aspects.";
                this.y = this.y + 6;
                doc.text(p3View, this.x, this.y, { align: "justify", maxWidth: 150 });
                break;

            case "Incompatible":
                // Add spacing before writing the result
                this.y = this.y + firstY;

                // Write the global result
                doc.text(p2View, this.x, this.y, { align: "justify", maxWidth: 150 });

                // Write an explanatory paragraph for an incompatible result
                p3View =
                    "The overall assessment finds the specification incompatible, highlighting fundamental conflicts that prevent integration.";
                this.y = this.y + 6;
                doc.text(p3View, this.x, this.y, { align: "justify", maxWidth: 150 });
                break;

            default:
                break; // Do nothing if result is invalid
        }
    }

    // Write a detailed overall comparison between two specifications
    // Provides interpretation for all possible combinations of results
    public overallSummaryComparison(
        doc: jsPDF,
        specificationName1: string,
        result1: string,
        specificationName2: string,
        result2: string
    ) {
        // Section heading
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor("#2F5496");
        this.y = this.y + 15;
        doc.text("Overall summary comparison", this.x, this.y);

        let p1View = "";

        // CASE 1: Spec1 Not Incompatible, Spec2 Incompatible
        if (result1 == "Not Incompatible" && result2 == "Incompatibility") {
            p1View =
                "The assessment reveals that the " +
                specificationName1 +
                " demonstrates 'Not Incompatibility', while the " +
                specificationName2 +
                " exhibits 'Incompatibility'. This comparison underscores the superiority of 'Not Incompatibility' as it signifies complete alignment and compatibility without fundamental conflicts, whereas 'Incompatibility' indicates critical issues that prevent integration.";
            
            this.y = this.y + 6;
            doc.setTextColor("#0D0D0D");
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(p1View, this.x, this.y, { align: "justify", maxWidth: 150 });
        }

        // CASE 2: Spec1 Incompatible, Spec2 Not Incompatible
        else if (result1 == "Incompatible" && result2 == "Not Incompatible") {
            p1View =
                "In the assessment, both the " +
                specificationName1 +
                " and the " +
                specificationName2 +
                " exhibit 'Incompatibility', highlighting critical issues that impede the implementation of the specifications within the same reference integration environment. This situation underscores significant conflicts and discrepancies, posing substantial challenges to achieving synergy and collaboration between the specifications.";

            this.y = this.y + 6;
            doc.setTextColor("#0D0D0D");
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(p1View, this.x, this.y, { align: "justify", maxWidth: 150 });
        }

        // CASE 3: Both specifications Not Incompatible
        else if (result1 == "Not Incompatible" && result2 == "Not Incompatible") {
            p1View =
                "In the evaluation, both the " +
                specificationName1 +
                " and the " +
                specificationName2 +
                " demonstrate a state of 'Not Incompatibility', indicating complete alignment and compatibility within the same reference integration environment. This congruence suggests a harmonious relationship between the specifications, facilitating seamless implementation and collaboration with no inherent conflicts.";
            
            this.y = this.y + 6;
            doc.setTextColor("#0D0D0D");
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(p1View, this.x, this.y, { align: "justify", maxWidth: 150 });
        }

        // CASE 4: Both specifications Incompatible
        else if (result1 == "Incompatible" && result2 == "Incompatible") {
            p1View =
                "The overall assessment indicates that the integration is not incompatible, demonstrating compatibility across various aspects.";
            
            this.y = this.y + 6;
            doc.setTextColor("#0D0D0D");
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(p1View, this.x, this.y, { align: "justify", maxWidth: 150 });
        }
    }

}
