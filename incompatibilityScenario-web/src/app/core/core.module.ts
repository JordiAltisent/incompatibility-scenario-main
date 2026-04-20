import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EffectsModule } from '@ngrx/effects';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import {
    CachePreventionInterceptor,
    CorsSecurityInterceptor,
    CsrfPreventionInterceptor,
    EuLoginSessionTimeoutHandlingInterceptor,
    CoreModule as EuiCoreModule,
    translateConfig,
    EUI_CONFIG_TOKEN,
} from '@eui/core';

import { EuiLayoutModule } from '@eui/components/layout';

import { appConfig } from '../../config/index';
import { environment } from '../../environments/environment';

import { SharedModule } from '@shared/shared.module';

@NgModule({
    imports: [
        EuiLayoutModule,
        SharedModule,
        EuiCoreModule.forRoot(),
        EffectsModule.forRoot(),
        TranslateModule.forRoot(translateConfig),
        // HttpClientModule removed - use provideHttpClient() in main.ts instead
    ],
    declarations: [
    ],
    exports: [
        EuiLayoutModule,
        SharedModule,
    ],
    providers: [
        {
            // Provide EUI configuration (global + modules + environment).
            provide: EUI_CONFIG_TOKEN,
            useValue: { appConfig, environment }
        },
        {
            // CORS guard for API calls.
            provide: HTTP_INTERCEPTORS,
            useClass: CorsSecurityInterceptor,
            multi: true,
        },
        {
            // Session timeout handling for EU Login.
            provide: HTTP_INTERCEPTORS,
            useClass: EuLoginSessionTimeoutHandlingInterceptor,
            multi: true,
        },
        {
            // CSRF protection for state-changing requests.
            provide: HTTP_INTERCEPTORS,
            useClass: CsrfPreventionInterceptor,
            multi: true,
        },
        {
            // Prevent caching of sensitive responses.
            provide: HTTP_INTERCEPTORS,
            useClass: CachePreventionInterceptor,
            multi: true,
        },
    ]
})
export class CoreModule {

}
