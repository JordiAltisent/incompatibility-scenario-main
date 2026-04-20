import { Routes } from "@angular/router";

// Application route configuration
export const appRoutes: Routes = [
    // Redirect root path to the editor feature
    { path: "", redirectTo: "editor", pathMatch: "full" },

    // Lazy-loaded editor feature module
    {
        path: "editor",
        loadChildren: () =>
            import("./features/editor/editor.module").then((m) => m.Module),
    },

    // Lazy-loaded report feature module
    {
        path: "report",
        loadChildren: () =>
            import("./features/report/report.module").then((m) => m.Module),
    },
];
