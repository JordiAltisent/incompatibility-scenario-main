import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { SharedModule } from "@shared/shared.module";
import { AssessmentService } from "src/app/features/assessment.service";

/**
 * Manual environment entry component.
 *
 * Purpose:
 * - Allow users to define SBBs and specifications without XML files.
 * - Keep a simple editable table with add/remove row actions.
 * - Persist the current environment and candidate specification selections.
 *
 * Data handling:
 * - Table rows are converted into assessment `rieSbbs` and `rieSpecifications`.
 * - Exactly one row can be marked as the candidate specification.
 * - The candidate selection updates `newSpecification` in storage.
 */
// Interface representing a row in the manual SBB table
export interface EnvironmentRow {
  id: string;                      // Unique identifier for tracking rows
  sbb: string;                      // Name of the Solution Building Block
  existingSpecification: string;    // Existing specification for the SBB
  selectedForCandidate: boolean;    // Whether this row is chosen as candidate
  newCandidateSpecification?: string; // New specification for the candidate
}

// Helper interface for candidate specification
interface Specification {
  sbb: string;
  existing: string;
  new: string;
}

@Component({
  templateUrl: "./manual.component.html", // Template HTML
  styleUrls: ["./manual.component.css"],  // Styles
  imports: [SharedModule]                 // Shared module for common components/pipes
})
export class ManualCreationComponent implements OnInit {
  environmentRows: EnvironmentRow[] = []; // Stores all rows displayed in the table
  private rowCounter: number = 0;         // Counter to generate unique row IDs

  constructor(
    private readonly assessmentService: AssessmentService, // Service to save/load assessment data
    public router: Router,                                 // Angular Router for navigation
  ) {}

  ngOnInit(): void {
    // Load assessment data from local storage
    const assessment = this.assessmentService.getFromLocalStorage();

    // Add an empty row for the environment
    this.addEnvironmentRow(false);

    // Populate table rows from existing RIE SBBs and specifications
    this.environmentRows = assessment.rieSbbs.map((sbb: string, index: number) => {
      return {
        id: `row_${this.rowCounter++}`,                 // Unique row ID
        sbb: sbb || "",                                 // Existing SBB name
        existingSpecification: assessment.rieSpecifications[index] || "", // Existing spec
        selectedForCandidate: false,                   // Initially not selected
        newCandidateSpecification: ""                  // No new specification yet
      };
    });

    // If there is a new candidate specification, mark the corresponding row
    if (assessment.newSpecification) {
      const candidateIndex = assessment.rieSpecifications.indexOf(assessment.newSpecification);    
  
      if (candidateIndex !== -1) {
        this.environmentRows[candidateIndex].selectedForCandidate = true;
        this.environmentRows[candidateIndex].newCandidateSpecification =
          assessment.newSpecification;
      }
    }
  }

  // Navigate back to the previous page (information page)
  onNavigateBack() {
    this.router.navigate(['editor/information']);
  }

  // Add a new blank environment row
  addEnvironmentRow(saveToStorage: boolean = true): void {
    const newRow: EnvironmentRow = {
      id: `row_${this.rowCounter++}`,
      sbb: "",
      existingSpecification: "",
      selectedForCandidate: false,
      newCandidateSpecification: ""
    };
    this.environmentRows.push(newRow);

    // Optionally save updated rows to local storage
    if (saveToStorage) {
      this.saveToLocalStorage();
    }
  }

  // Track function for Angular ngFor to improve performance
  trackByRowId(index: number, row: EnvironmentRow): string {
    return row.id;
  }

  // Remove a specific row by ID
  removeEnvironmentRow(rowId: string): void {
    this.environmentRows = this.environmentRows.filter(row => row.id !== rowId);
    this.saveToLocalStorage(); // Save changes after removal
  }

  // Save all environment rows and candidate selection to local storage
  /**
   * Storage mapping:
   * - `environmentRows[].sbb` -> `assessment.rieSbbs[]`
   * - `environmentRows[].existingSpecification` -> `assessment.rieSpecifications[]`
   * - selected candidate row -> `assessment.newSpecification`
   *
   * The storage update is intentionally lossy for UI-only fields like row IDs.
   */
  saveToLocalStorage() {
    const form = this.getFormData();

    // Extract SBBs and existing specifications
    const sbbs = form.currentEnvironment.map(r => r.sbb);
    const existingSpecs = form.currentEnvironment.map(r => r.existingSpecification);

    // Get new candidate specification if available
    const newSpec = form.candidateSpecification?.new || "";

    // Save to assessment service
    this.assessmentService.setSbbs(sbbs);
    this.assessmentService.setExistingSpecifications(existingSpecs);
    this.assessmentService.setNewSpecification(newSpec);
    this.assessmentService.saveInLocalStorage();
  }

  // Select a row to be the candidate specification
  selectRowForCandidate(row: EnvironmentRow): void {
    for (const r of this.environmentRows) {
      r.selectedForCandidate = false;   // Deselect all rows
      if (r !== row) r.newCandidateSpecification = ""; // Clear new candidate spec
    }
    row.selectedForCandidate = true;    // Mark selected row

    this.saveToLocalStorage();          // Persist changes
  }

  // Extract form data including current environment and candidate spec
  getFormData() {
    const selected = this.environmentRows.find(r => r.selectedForCandidate);

    const candidateSpecification: Specification | null = selected
      ? {
          sbb: selected.sbb,
          existing: selected.existingSpecification,
          new: selected.newCandidateSpecification || ""
        }
      : null;

    return {
      currentEnvironment: this.environmentRows,
      candidateSpecification
    };
  }

  // Triggered when user presses "Next" or "Send" button
  onSend() {
    const info = this.getFormData();
    let sbbs: string[] = [];
    let existingSpecs: string[] = [];

    // Collect all current SBBs and specifications
    for (const current of info.currentEnvironment) {
        sbbs.push(current.sbb);
        existingSpecs.push(current.existingSpecification);
    }

    // Save to assessment service
    this.assessmentService.setSbbs(sbbs);
    this.assessmentService.setExistingSpecifications(existingSpecs);
    this.assessmentService.setNewSpecification(info.candidateSpecification.new);

    // Mark assessment as manually created
    this.assessmentService.setManual(true);

    // Navigate to starting page for next step
    this.router.navigate(["/editor/starting"]);
  }

  // Disable "Next" button if no candidate row is selected or if new specification is empty
  isNextButtonDisabled(): boolean {
    const selectedCandidateRow = this.environmentRows.find(row => row.selectedForCandidate);

    if (!selectedCandidateRow) {
      return true; // No row selected
    }

    const candidateSpec = selectedCandidateRow.newCandidateSpecification;
    if (!candidateSpec || candidateSpec.trim() === '') {
      return true; // Candidate specification empty
    }
    return false;
  }
}
