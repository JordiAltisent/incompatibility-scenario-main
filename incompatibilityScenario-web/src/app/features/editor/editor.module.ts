/**
 * HomeModule (Editor Module)
 * 
 * This module encapsulates all components and routes related to the assessment editor workflow.
 * It includes components for starting a new assessment, entering environment information, 
 * selecting interoperability views or dimensions, performing comparisons, defining criteria, 
 * and manually creating assessments. The SharedModule is imported to provide common UI 
 * components, pipes, and directives across these components.
 */
import { NgModule } from "@angular/core";

import { SharedModule } from "@shared/shared.module";

import { HomeRoutingModule } from "./editor-routing.module";

import { HomeComponent } from "./home/home.component";
import { InformationComponent } from "./information/information.component";
import { CompareComponent } from "./compare/compare.component";
import { StartingComponent } from "./starting/starting.component";
import { SelectViewsComponent } from "./selectViews/selectViews.component";
import { SelectDimensionsComponent } from "./selectDimensions/selectDimensions.component";
import { CriteriaComponent } from "./criteria/criteria.component";
import { ManualCreationComponent } from "./information/manual/manual.component";

@NgModule({
    imports: [
        SharedModule,          // Shared UI components, directives, and pipes
        HomeRoutingModule,     // Routing for the editor workflow
        HomeComponent,
        InformationComponent,
        ManualCreationComponent,
        CompareComponent,
        StartingComponent,
        SelectViewsComponent,
        SelectDimensionsComponent,
        CriteriaComponent,
    ]
})
export class Module {}
