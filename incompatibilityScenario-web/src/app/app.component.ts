// Import the base Component decorator from Angular core
import { Component } from "@angular/core";

// Import the SharedModule, which contains shared components, directives, and pipes
import { SharedModule } from "@shared/shared.module";

@Component({
    // Selector used to reference this component in HTML (e.g. <app-root></app-root>)
    selector: 'app-root',

    // Path to the HTML template associated with this component
    templateUrl: './app.component.html',

    // Marks this component as standalone (no need to declare it in an NgModule)
    standalone: true,

    // Modules that this standalone component depends on
    imports: [
        SharedModule
    ]
})
// Root component of the Angular application
export class AppComponent {}
