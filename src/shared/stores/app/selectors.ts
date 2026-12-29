import type { IAppState } from './appStore';

export const selectActiveScene = (state: IAppState) => state.activeScene;

export const selectLoadingProgress = (state: IAppState) => state.loadingProgress;

export const selectLeakWarnings = (state: IAppState) => state.leakWarnings;

export const selectFailedScene = (state: IAppState) => state.failedScene;
export const selectSceneAttempt = (state: IAppState) => state.sceneAttempt;
