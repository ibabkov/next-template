import type { IAppState } from './appStore';

export const selectActiveScene = (state: IAppState) => state.activeScene;
