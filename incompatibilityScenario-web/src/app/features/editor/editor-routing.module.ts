import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

// Import components used in the routes
import { HomeComponent } from "./home/home.component";
import { InformationComponent } from "./information/information.component";
import { CompareComponent } from "./compare/compare.component";
import { StartingComponent } from "./starting/starting.component";
import { SelectViewsComponent } from "./selectViews/selectViews.component";
import { SelectDimensionsComponent } from "./selectDimensions/selectDimensions.component";
import { CriteriaComponent } from "./criteria/criteria.component";
import { ManualCreationComponent } from "./information/manual/manual.component";

// Define the routes for this module
const routes: Routes = [
    // Default path redirects to 'home'
    { path: "", redirectTo: "home", pathMatch: "full" },

    // Route for home page
    { path: "home", component: HomeComponent },

    // Route for general information page
    { path: "information", component: InformationComponent },

    // Route for manual creation under information
    { path: "information/manual", component: ManualCreationComponent },

    // Route for compare page
    { path: "compare", component: CompareComponent },

    // Route for starting page
    { path: "starting", component: StartingComponent },

    // Route for selecting views
    { path: "selectViews", component: SelectViewsComponent },

    // Route for selecting dimensions
    { path: "selectDimensions", component: SelectDimensionsComponent },

    // Route for criteria page
    { path: "criteria", component: CriteriaComponent },
];

// Configure routing module with defined routes
@NgModule({
    imports: [RouterModule.forChild(routes)], // Use forChild since this is a feature module
    exports: [RouterModule],                  // Export RouterModule so other modules can use routing
})
export class HomeRoutingModule {}            // Export the routing module
