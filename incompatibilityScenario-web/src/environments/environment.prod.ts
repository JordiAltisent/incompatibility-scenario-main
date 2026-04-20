import { EuiEnvConfig } from '@eui/core';

export const environment: EuiEnvConfig = {
    // Production build flags.
    production: true,
    enableDevToolRedux: false,
    envDynamicConfig: {
        // JSON config can be swapped per environment without rebuilding.
        uri: 'assets/env-json-config.json',
        deepMerge: true,
        merge: ['modules'],
    },
};
