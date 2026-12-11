import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export interface IAppState {
	/** The scene a route or a controller asked for, by name; null while none is asked for. */
	activeScene: string | null;
}

export interface IAppActions {
	/** Asks for a scene. The canvas is mounted for as long as one is asked for. */
	requestScene: (name: string) => void;
	/** Withdraws the request for a scene. A newer request for another scene stays. */
	releaseScene: (name: string) => void;
}

export type AppStore = ReturnType<typeof createAppStore>;

/** Creates the store of one app instance. It holds app and UI state that no system reads. */
export const createAppStore = () => {
	return createStore<IAppState & IAppActions>()(
		devtools(
			set => ({
				activeScene: null,
				requestScene: name => set({ activeScene: name }, undefined, 'requestScene'),
				releaseScene: name => set(state => (state.activeScene === name ? { activeScene: null } : state), undefined, 'releaseScene'),
			}),
			{ name: 'app', enabled: process.env.NODE_ENV === 'development' },
		),
	);
};
