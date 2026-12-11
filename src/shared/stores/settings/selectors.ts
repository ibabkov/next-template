import type { ISettingsState } from './settingsStore';

export const selectAreObjectsVisible = (state: ISettingsState) => state.areObjectsVisible;
