import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export interface IAppState {
	/** The scene a route or a controller asked for, by name; null while none is asked for. */
	activeScene: string | null;
	/** The scene that is on screen. While it is not the requested one, the loader shows. */
	readyScene: string | null;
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
	/** Records which scene is on screen; null once it has left. */
	markSceneReady: (name: string | null) => void;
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
				readyScene: null,
				loadingProgress: null,
				leakWarnings: [],
				requestScene: name => set({ activeScene: name, loadingProgress: null }, undefined, 'requestScene'),
				releaseScene: name => set(state => (state.activeScene === name ? { activeScene: null } : state), undefined, 'releaseScene'),
				markSceneReady: name => set({ readyScene: name }, undefined, 'markSceneReady'),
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
