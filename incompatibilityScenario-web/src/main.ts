import { enableProdMode, importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { appRoutes } from './app/app-routing.module';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';

import { provideStore } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';

import { environment } from './environments/environment';
import { getReducers, metaReducers } from './app/core/reducers';
import { translateConfig, preInitApp } from '@eui/core';
import { CoreModule } from './app/core/core.module';

if (environment.production) {
  enableProdMode();
}

// Devtools are only enabled for non-production builds.
const devtools = environment.production
  ? []
  : [StoreDevtoolsModule.instrument({ maxAge: 50 })];

// Pre-initialize EUI before bootstrapping the Angular app.
// eslint-disable-next-line @typescript-eslint/no-floating-promises
preInitApp(environment)
  .then(() =>
    bootstrapApplication(AppComponent, {
      providers: [
        importProvidersFrom(
          BrowserAnimationsModule,
          CoreModule,
          TranslateModule.forRoot(translateConfig),
          EffectsModule.forRoot([]),
          ...devtools
        ),
        // App-wide router config and HTTP client.
        provideRouter(appRoutes),
        provideHttpClient(),
        // NgRx store with environment-aware meta reducers.
        provideStore(getReducers(), { metaReducers })
      ],
    })
  )
  .catch((err) => console.error(err));

declare global {
  interface Window {
    global: Window;
  }
}
// Some libraries still expect a Node-like global object.
globalThis.global = globalThis;
