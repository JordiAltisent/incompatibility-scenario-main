import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SummaryComponent } from "./summary/summary.component";
import { AdjustmentComponent } from "./adjustment/adjustment.component";

// Define routes for this feature module
const routes: Routes = [
    // Default route redirects to "summary"
    { path: "", redirectTo: "summary", pathMatch: "full" },
    // Route for the summary view
    { path: "summary", component: SummaryComponent },
    // Route for the adjustment view
    { path: "adjustment", component: AdjustmentComponent },
];

@NgModule({
    // Configure the router with the module's routes
    imports: [RouterModule.forChild(routes)],
    // Export RouterModule to make routing available in this module
    exports: [RouterModule],
})
export class Module2RoutingModule {}
