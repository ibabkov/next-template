import { createStoreContext } from '../createStoreContext';
import { createSettingsStore } from './settingsStore';

export const { Provider: SettingsStoreProvider, useStoreValue: useSettingsStore } = createStoreContext('settings', createSettingsStore);
