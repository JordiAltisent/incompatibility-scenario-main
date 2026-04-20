import {
    Component,
    OnInit,
    ViewChild,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
} from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { EuiButtonComponent } from "@eui/components/eui-button";
import { EuiDialogComponent } from "@eui/components/eui-dialog";
import { Criteria } from "../criteria";
import { Router } from "@angular/router";
import exportFromJSON from "export-from-json";
import { InteroperabilityService } from "../../interoperability.service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { SharedModule } from "@shared/shared.module";
import { EuiTabsV2Component, EuiTabV2Component } from "@eui/components/eui-tabs-v2";
import { Interoperability } from "@shared/storage/interoperabilities";

/**
 * Criteria step component.
 *
 * Purpose:
 * - Present questions grouped by view or dimension.
 * - Validate required answers and justifications before proceeding.
 * - Track progress across tabs and guide the user to completion.
 *
 * Data sources:
 * - `AssessmentService` supplies active views/dimensions and saved answers.
 * - `InteroperabilityService` provides question metadata and mapping.
 *
 * Navigation and validation:
 * - The component blocks forward movement when required questions are missing.
 * - `missingQuestions` is populated to drive the warning dialog.
 * - The "Finish" button appears on the last tab only.
 *
 * Forms:
 * - A single `FormGroup` is built dynamically for all questions.
 * - Each question stores an answer value plus justification text.
 */
@Component({
    templateUrl: "./criteria.component.html", // HTML template for the component
    styleUrls: ["./criteria.component.css"],  // Component-specific styles
    imports: [SharedModule],                  // Shared Angular modules and UI components
    changeDetection: ChangeDetectionStrategy.OnPush, // Use OnPush for performance optimization
})
export class CriteriaComponent implements OnInit {
    // Tab titles for each interoperability/dimension section
    titles = [];

    // Map storing all questions grouped by interoperability/dimension ID
    assessment: Map<string, Array<Criteria>> = new Map([]);

    // Currently active views or dimensions selected by the user
    activeInteroperabilityOrDimensionList: Interoperability[] = [];

    // Flags controlling button visibility
    disablePrevious = true;  // Disable 'Previous' button on first tab
    isNextVisible = true;    // Show 'Next' button when not on last tab
    isFinishVisible = false; // Show 'Finish' button on last tab

    // Store missing or incomplete questions for validation
    missingQuestions: {
        questionId: number;
        title: string;
        questionText: string;
        disclaimer?: boolean;
        interoperabilityId?: string;
        interoperabilityIndex?: number;
    }[] = [];

    // New specification name from assessment service
    newSpecification: string = this.assessmentService.get().newSpecification;

    // Workflow flags
    isViews: boolean = true; // True if working with views, false if dimensions
    forms = 0;               // Total number of forms initialized
    tabs = 0;                // Total number of tabs initialized

    // Computed display title for the active tab (updated on navigation).
    // References to UI elements
    @ViewChild("euiTabs") euiTabs: EuiTabsV2Component;            // Tabs component
    @ViewChild("euiButtonNext") euiButtonNext: EuiButtonComponent; // Next button
    @ViewChild("dialog") dialog: EuiDialogComponent;               // Dialog for missing questions

    // Track current tab position and active tab name
    tabPosition = 0;
    activeTabString: string = "";

    result; // Placeholder for assessment results

    // Reactive form group for all questions
    questionsForm!: FormGroup;

    constructor(
        private readonly assessmentService: AssessmentService,
        public router: Router,
        private readonly fb: FormBuilder,
        private readonly interoperabilityService: InteroperabilityService,
        private readonly changeDetectorRef: ChangeDetectorRef
    ) {}

    ngOnInit() {
        // Load saved assessment from local storage
        this.assessmentService.getFromLocalStorage();
        this.assessmentService.get();

        // Guard: do not allow criteria without a selection context
        // Redirect to home if there are no views or dimensions
        if (
            this.assessmentService.getDimensionsLengthFromCurrentAssessment() == 0 &&
            this.assessmentService.getViewsLengthFromCurrentAssessment() == 0
        )
            this.router.navigate(["/editor/home"]);

        // Load active interoperability/dimensions based on workflow
        if (this.assessmentService.getIsViews()) {
            this.activeInteroperabilityOrDimensionList = this.assessmentService.getActiveInteroperabilities();
        } else {
            this.activeInteroperabilityOrDimensionList = this.assessmentService.getActiveDimensions();
        }

        // Set the first tab as active
        this.activeTabString = this.activeInteroperabilityOrDimensionList[0].name;

        // Initialize form group for all questions
        this.initForm();

        // Toggle button visibility based on tab count
        // Adjust buttons for single tab scenario
        if (this.activeInteroperabilityOrDimensionList.length === 1) {
            this.isNextVisible = false;
            this.isFinishVisible = true;
        } else {
            this.isNextVisible = true;
            this.isFinishVisible = false;
        }
    }

    /**
     * Initialize reactive form for all questions dynamically.
     * Each question gets its own FormGroup with controls for answer and justification.
     */
    /*
     * Form structure details:
     * - Each question id is used as a form group key.
     * - `answer` holds the selected PossibleAnswer id/value.
     * - `justification` is optional unless the question demands it.
     * - Missing answers are aggregated into `missingQuestions`.
     */
    initForm() {
        const formGroupConfig: { [key: string]: any } = {};

        // Build one FormGroup per question with answer + justification controls
        for (const interoperability of this.activeInteroperabilityOrDimensionList) {
            for (let question of interoperability.questions) {
                const questionKey = `question_${interoperability.id}_${question.id}`;
                const selectedAnswerValue = question.selectedAnswer ? question.selectedAnswer.value : null;

                // Each question has controls for selectedAnswer, the full object, and justification
                formGroupConfig[questionKey] = this.fb.group({
                    selectedAnswer: [selectedAnswerValue, Validators.required],
                    selectedAnswerObject: [question.selectedAnswer || null],
                    justification: [question.justification || "", Validators.required],
                });
            }
        }

        this.questionsForm = this.fb.group(formGroupConfig);
    }

    /**
     * Navigate to the next tab in the workflow
     */
    next(): void {
        // Save current state to local storage
        this.assessmentService.saveInLocalStorage();

        // Advance tabs only when there is another tab available
        if (this.tabPosition < this.activeInteroperabilityOrDimensionList.length - 1) { 
            this.tabPosition++;
            this.euiTabs.activateTab(this.tabPosition);
        }

        // Show Finish button if last tab reached
        if (this.tabPosition + 1 == this.activeInteroperabilityOrDimensionList.length) { 
            this.isNextVisible = false;
            this.isFinishVisible = true;
        }

        // Enable Previous button if not on first tab
        if (this.tabPosition > 0) {
            this.disablePrevious = false;
        }

        window.scroll({ top: 0, left: 0, behavior: "smooth" });
    }

    /**
     * Navigate to the previous tab in the workflow
     */
    previous(): void {
        this.tabPosition--;
        if (this.tabPosition == 0) {
            this.disablePrevious = true;
        }
        if (this.tabPosition + 1 < this.euiTabs.tabs.length) {
            this.isNextVisible = true;
            this.isFinishVisible = false;
        }
        this.euiTabs.activateTab(this.tabPosition);
        this.activeTabString = this.activeInteroperabilityOrDimensionList[this.tabPosition].name;

        window.scroll({ top: 0, left: 0, behavior: "smooth" });
    }

    // Generate unique key for a question in the form group
    getQuestionFormGroupKey(interoperabilityOrDimensionId: string, questionId: string): string {
        return `question_${interoperabilityOrDimensionId}_${questionId}`;
    }

    // Retrieve FormGroup for a specific question
    getQuestionFormGroup(interoperabilityOrDimensionId: string, questionId: string): FormGroup {
        const key = this.getQuestionFormGroupKey(interoperabilityOrDimensionId, questionId);
        return this.questionsForm.get(key) as FormGroup;
    }

    // Get control for selectedAnswer for a specific question
    getSelectedAnswerControl(interoperabilityOrDimensionId: string, questionId: string): any {
        const key = this.getQuestionFormGroupKey(interoperabilityOrDimensionId, questionId);
        const questionGroup = this.questionsForm.get(key) as FormGroup;
        return questionGroup?.get('selectedAnswer');
    }

    // Get control for justification for a specific question
    getJustificationControl(interoperabilityOrDimensionId: string, questionId: string): any {
        const key = this.getQuestionFormGroupKey(interoperabilityOrDimensionId, questionId);
        const questionGroup = this.questionsForm.get(key) as FormGroup;
        return questionGroup?.get('justification');
    }

    // Handle user selecting an answer and update form group
    onAnswerSelected(interoperabilityOrDimensionId: string, questionId: string, answer: any): void {
        const key = this.getQuestionFormGroupKey(interoperabilityOrDimensionId, questionId);
        const questionGroup = this.questionsForm.get(key) as FormGroup;
        
        if (questionGroup) {
            questionGroup.patchValue({
                selectedAnswer: answer.value,
                selectedAnswerObject: answer
            });
        }
    }

    // Save current answers to the assessment service
    saveAnswers(): void {
        if (this.assessmentService.getIsViews())
            this.assessmentService.setInteroperabilities(this.activeInteroperabilityOrDimensionList);
        else
            this.assessmentService.setDimensions(this.activeInteroperabilityOrDimensionList);
    }

    // Finish the assessment, validate all questions, and navigate to report page
    finish(): void {
        if (this.validateAllQuestions()) {
            this.saveAnswers();
            this.router.navigate(["/report"]);
        } else {
            this.dialog.openDialog(); // Open dialog showing missing questions
        }
    }

    /**
     * Validate all questions have answers and justification.
     * Stores missing questions for user feedback.
     */
    validateAllQuestions(): boolean {
        this.missingQuestions = [];
        let isValid = true;

        // Walk every question to ensure selected answer and justification are set
        for (let interopIndex = 0; interopIndex < this.activeInteroperabilityOrDimensionList.length; interopIndex++) {
            const interoperability = this.activeInteroperabilityOrDimensionList[interopIndex];
            for (let question of interoperability.questions) {
                const key = this.getQuestionFormGroupKey(interoperability.id, question.id);
                const questionFormGroup = this.questionsForm.get(key) as FormGroup;
                if (questionFormGroup) {
                    const selectedAnswer = questionFormGroup.value.selectedAnswerObject;

                    // Update justification and selected answer in the question model
                    if (questionFormGroup.value.justification && questionFormGroup.value.justification != "") {
                        question.justification = questionFormGroup.value.justification;
                    }
                    question.selectedAnswer = selectedAnswer;

                    // Track unanswered questions
                    if (!question.selectedAnswer || question.selectedAnswer == undefined) {
                        this.missingQuestions.push({
                            questionId: Number.parseInt(question.id),
                            title: interoperability.name,
                            questionText: question.text,
                            disclaimer: false,
                            interoperabilityId: interoperability.id,
                            interoperabilityIndex: interopIndex,
                        });
                        isValid = false;
                    }
                }
            }
        }

        return isValid;
    }

    // Export assessment to JSON file
    download() {
        const data = this.assessmentService.get();
        const fileName = "assessment";
        const exportType = exportFromJSON.types.json;

        exportFromJSON({ data, fileName, exportType });
    }

    // Update UI when tab is activated
    onTabActivated(event: { tab: EuiTabV2Component; index: number }): void {
        this.tabPosition = event.index;
        this.activeTabString = this.activeInteroperabilityOrDimensionList[this.tabPosition].name;

        const totalTabs = this.euiTabs.tabs.length;
        const isLastTab = this.tabPosition === totalTabs - 1;
        const isFirstTab = this.tabPosition === 0;

        this.isFinishVisible = isLastTab;
        this.isNextVisible = !isLastTab && totalTabs > 1;
        this.disablePrevious = isFirstTab;
    }

    // Navigate back to the previous selection component
    public previousComponent(): void {
        const isViews = this.assessmentService.getIsViews();
        this.assessmentService.setResultList([]);
        this.assessmentService.removeFromLocalStorage();

        isViews
            ? this.router.navigate(["/editor/selectViews"])
            : this.router.navigate(["/editor/selectDimensions"]);
    }

    // Group missing questions by category (interoperability/dimension)
    getGroupedMissingQuestions(): { categoryName: string; questions: any[] }[] {
        const grouped: { [key: string]: any[] } = {};

        for (const question of this.missingQuestions) {
            if (!grouped[question.title]) {
                grouped[question.title] = [];
            }
            grouped[question.title].push(question);
        }

        return Object.keys(grouped)
            .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
            .map(categoryName => ({
                categoryName,
                questions: grouped[categoryName]
            }));
    }

    /**
     * Scroll to a specific missing question and highlight it temporarily.
     */
    goToMissingQuestion(missingQuestion: any): void {
        this.dialog.closeDialog();

        // Switch tab if the missing question is on a different tab
        if (missingQuestion.interoperabilityIndex !== undefined && missingQuestion.interoperabilityIndex !== this.tabPosition) {
            this.tabPosition = missingQuestion.interoperabilityIndex;
            this.euiTabs.activateTab(this.tabPosition);
            
            const isLastTab = this.tabPosition + 1 === this.euiTabs.tabs.length;
            const isSingleTab = this.euiTabs.tabs.length === 1;
            
            this.isNextVisible = !(isSingleTab || isLastTab);
            this.isFinishVisible = isSingleTab || isLastTab;
            this.disablePrevious = this.tabPosition === 0;
        }

        this.changeDetectorRef.markForCheck();

        setTimeout(() => {
            const questionElement = document.getElementById(
                `question_${missingQuestion.interoperabilityId}_${missingQuestion.questionId}`
            );
            
            if (questionElement) {
                questionElement.scrollIntoView({ behavior: "smooth", block: "center" });
                questionElement.classList.add("highlight");
                setTimeout(() => {
                    questionElement.classList.remove("highlight");
                }, 2000);
            } else {
                window.scroll({ top: 0, left: 0, behavior: "smooth" });
            }
        }, 300);
    }

    // Return all missing questions for a specific interoperability/dimension
    getMissingQuestionsByInteroperability(interoperability: Interoperability) {
        const questions = [];
        for (const question of this.missingQuestions) {
            if (question.title == interoperability.name)
                questions.push(question);
        }
        return questions;
    }
}
