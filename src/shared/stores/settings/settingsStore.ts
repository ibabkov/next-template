import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export interface ISettingsState {
	/** Whether the helmets and tori are shown. Not saved: it is back to shown after a reload. */
	areObjectsVisible: boolean;
}

export interface ISettingsActions {
	setObjectsVisible: (areVisible: boolean) => void;
}

/** Creates the settings store of one app instance: what the user chose, which the world learns through a sync controller. */
export const createSettingsStore = () => {
	return createStore<ISettingsState & ISettingsActions>()(
		devtools(
			set => ({
				areObjectsVisible: true,
				setObjectsVisible: areVisible => set({ areObjectsVisible: areVisible }, undefined, 'setObjectsVisible'),
			}),
			{ name: 'settings', enabled: process.env.NODE_ENV === 'development' },
		),
	);
};
