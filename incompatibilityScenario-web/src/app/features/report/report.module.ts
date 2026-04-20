import { NgModule } from "@angular/core";
import { Module2RoutingModule } from "./report-routing.module";
import { SummaryComponent } from "./summary/summary.component";
import { AdjustmentComponent } from "./adjustment/adjustment.component";

import { SharedModule } from "@shared/shared.module";

@NgModule({
    // Report area bundles summary and adjustment views as standalone imports.
    imports: [SharedModule, Module2RoutingModule, AdjustmentComponent, SummaryComponent],
})
export class Module {}
