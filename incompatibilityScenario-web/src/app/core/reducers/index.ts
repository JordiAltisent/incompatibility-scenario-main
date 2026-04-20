import { MetaReducer, ActionReducerMap } from '@ngrx/store';
import { storeFreeze } from 'ngrx-store-freeze';
import { reducers as coreReducers, CoreState, localStorageSync } from '@eui/core';
import { environment } from '../../../environments/environment';

// AppState extends CoreState and can be augmented with feature slices.
export interface AppState extends CoreState {
  // Add feature slices here if needed
}

// Combine EUI core reducers with app-specific reducers.
const rootReducers: ActionReducerMap<AppState> = {
  ...(coreReducers as ActionReducerMap<CoreState>),
  // Feature reducers go here
};

// Meta reducers must match AppState.
// In dev, storeFreeze prevents accidental state mutation.
export const metaReducers: MetaReducer<AppState>[] = environment.production
  ? [localStorageSync]
  : [localStorageSync, storeFreeze];

// Expose reducers for use in provideStore().
export const getReducers = () => rootReducers;
