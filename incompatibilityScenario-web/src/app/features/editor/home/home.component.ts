import { Component, OnInit } from "@angular/core";
import { AssessmentService } from "src/app/features/assessment.service";
import { SharedModule } from "@shared/shared.module";
import { Router } from '@angular/router'; // 1. Router to navigate between pages

@Component({
    templateUrl: "./home.component.html", // The HTML template for the Home page
    imports: [SharedModule]               // Shared module for common UI components
})
export class HomeComponent implements OnInit {
    constructor(
        private readonly assessmentService: AssessmentService, // Service to manage assessments
        private readonly router: Router                         // Router to navigate between pages
    ) {
        // Reset any assessment data in service on component creation
        this.assessmentService.reset();
    }

    ngOnInit() {
        // Clear stored assessments when Home page initializes
        this.assessmentService.removeFromLocalStorage();          // Remove first assessment from local storage
        this.assessmentService.resetSecondAssessment();           // Reset second assessment in memory
        this.assessmentService.reset();                            // Reset first assessment in memory
        this.assessmentService.removeSecondAssessmentFromLocalStorage(); // Remove second assessment from local storage
    }

    // Navigate to the "Information" page to start a new assessment
    onStartAssessment() {
        this.router.navigate(['editor/information']);
    }

    // Navigate to the "Compare" page to compare assessments
    onCompare() {
        this.router.navigate(['editor/compare']);
    }
}
