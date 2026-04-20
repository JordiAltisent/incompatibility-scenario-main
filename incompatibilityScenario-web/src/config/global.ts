import { GlobalConfig } from '@eui/core';

export const GLOBAL: GlobalConfig = {
    // Default title shown in EUI chrome and browser tab.
    appTitle: 'Incompatibility scenario',

    user: {
        // Baseline user preferences used before any profile overrides.
        defaultUserPreferences: {
            dashboard: { },
            // Default UI language; can be overridden by user settings.
            lang: 'es',
        },
    },
};
