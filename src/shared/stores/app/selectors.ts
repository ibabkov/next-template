import type { IAppState } from './appStore';

export const selectActiveScene = (state: IAppState) => state.activeScene;

export const selectLoadingProgress = (state: IAppState) => state.loadingProgress;

export const selectLeakWarnings = (state: IAppState) => state.leakWarnings;

/** A scene is asked for and is not on screen yet: its code or its files are still loading, or the renderer is starting. */
export const selectIsSceneLoading = (state: IAppState) => state.activeScene !== null && state.activeScene !== state.readyScene;
