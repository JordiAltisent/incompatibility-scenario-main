import { EuiAppConfig } from '@eui/core';
import { GLOBAL } from './global';
import { MODULES } from './modules';

export const appConfig: EuiAppConfig = {
    // Application-level EUI config assembled from local modules.
    global: GLOBAL,
    modules: MODULES,
};
