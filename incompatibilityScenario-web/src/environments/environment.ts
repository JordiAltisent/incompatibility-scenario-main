import { EuiEnvConfig } from '@eui/core';

export const environment: EuiEnvConfig = {
    // Development build flags.
    production: false,
    enableDevToolRedux: true,
    envDynamicConfig: {
        // JSON config can be swapped per environment without rebuilding.
        uri: 'assets/env-json-config.json',
        deepMerge: true,
        merge: ['modules'],
    },
};
