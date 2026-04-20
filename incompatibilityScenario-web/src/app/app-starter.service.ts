import { Inject, Injectable } from "@angular/core";
import {
    CONFIG_TOKEN,
    UserService,
    EuiAppConfig,
    UserDetails,
    UserPreferences,
    I18nService,
} from "@eui/core";
import { HttpClient } from "@angular/common/http";
import { Observable, of, zip } from "rxjs";
import { switchMap } from "rxjs/operators";

@Injectable({
    providedIn: "root", // Service is available application-wide
})
export class AppStarterService {
    // Holds preferences resolved during startup (defaults + user settings).
    defaultUserPreferences: UserPreferences;

    constructor(
        protected userService: UserService,
        protected i18nService: I18nService,
        @Inject(CONFIG_TOKEN) private readonly config: EuiAppConfig,
        protected http: HttpClient
    ) {}

    // Entry point to initialize app services in a controlled order.
    start(): Observable<unknown> {
        return zip(
            this.initUserService().pipe(
                switchMap(() => this.i18nService.init())
            )
        );
    }

    /**
     * Fetches user details, creates a UserState object,
     * then initializes the UserService at runtime.
     */
    initUserService(): Observable<unknown> {
        return zip(this.fetchUserDetails()).pipe(
            switchMap(([userDetails]) => this.userService.init(userDetails))
        );
    }

    /**
     * Fetches user details. Falls back to an anonymous user when
     * the backend URL is not configured.
     */
    private fetchUserDetails(): Observable<UserDetails> {
        const moduleCoreApi = this.config.modules.core;
        const url = `${moduleCoreApi.base}${moduleCoreApi.userDetails}`;
        const user = { userId: "anonymous" };

        if (!url) {
            return of(user);
        }
        return this.http.get<UserDetails>(url);
    }
}
