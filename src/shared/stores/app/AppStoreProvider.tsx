import { createStoreContext } from '../createStoreContext';
import { createAppStore } from './appStore';

export const { Provider: AppStoreProvider, useStoreValue: useAppStore } = createStoreContext('app', createAppStore);
