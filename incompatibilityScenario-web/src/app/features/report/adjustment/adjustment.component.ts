import { Component } from "@angular/core";
import { SharedModule } from "@shared/shared.module";

@Component({
    // Standalone component; template-only view with shared UI dependencies.
    templateUrl: "./adjustment.component.html",
    imports: [SharedModule]
})
export class AdjustmentComponent {
    // Reserved for future report-adjustment behaviors.
    constructor() {}
}
