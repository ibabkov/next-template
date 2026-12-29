import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export interface IAppState {
	/** The scene a route or a controller asked for, by name; null while none is asked for. */
	activeScene: string | null;
	/** The scene whose files could not be loaded, until it is tried again or another scene is asked for. */
	failedScene: string | null;
	/** Counts the tries to load a scene. A new number mounts the scene afresh. */
	sceneAttempt: number;
	/** The loaded share of the requested scene's files, from 0 to 1; null while it is not known. */
	loadingProgress: number | null;
	/** What scenes left behind when they unloaded. Filled in development only, for the dev HUD. */
	leakWarnings: string[];
}

export interface IAppActions {
	/** Asks for a scene. The canvas is mounted for as long as one is asked for. */
	requestScene: (name: string) => void;
	/** Withdraws the request for a scene. A newer request for another scene stays. */
	releaseScene: (name: string) => void;
	/** Records that a scene's files could not be loaded. */
	failScene: (name: string) => void;
	/** Tries the failed scene again. */
	retryScene: () => void;
	/** Records the loaded share of a scene's files. A scene that is no longer the requested one is ignored. */
	setLoadingProgress: (scene: string, progress: number) => void;
	addLeakWarnings: (warnings: string[]) => void;
}

export type AppStore = ReturnType<typeof createAppStore>;

/** Creates the store of one app instance. It holds app and UI state that no system reads. */
export const createAppStore = () => {
	return createStore<IAppState & IAppActions>()(
		devtools(
			set => ({
				activeScene: null,
				failedScene: null,
				sceneAttempt: 0,
				loadingProgress: null,
				leakWarnings: [],
				requestScene: name => set({ activeScene: name, loadingProgress: null, failedScene: null }, undefined, 'requestScene'),
				releaseScene: name => set(state => (state.activeScene === name ? { activeScene: null } : state), undefined, 'releaseScene'),
				failScene: name => set({ failedScene: name, loadingProgress: null }, undefined, 'failScene'),
				retryScene: () => set(state => ({ failedScene: null, sceneAttempt: state.sceneAttempt + 1 }), undefined, 'retryScene'),
				setLoadingProgress: (scene, progress) =>
					set(state => (state.activeScene === scene ? { loadingProgress: progress } : state), undefined, 'setLoadingProgress'),
				addLeakWarnings: warnings =>
					set(
						state => (warnings.length > 0 ? { leakWarnings: [...state.leakWarnings, ...warnings] } : state),
						undefined,
						'addLeakWarnings',
					),
			}),
			{ name: 'app', enabled: process.env.NODE_ENV === 'development' },
		),
	);
};
