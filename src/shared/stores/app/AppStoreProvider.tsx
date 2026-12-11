import React, { createContext, useContext, useRef } from 'react';
import { useStore } from 'zustand';

import { type AppStore, createAppStore, type IAppActions, type IAppState } from './appStore';

const AppStoreContext = createContext<AppStore | null>(null);

export interface IAppStoreProviderProps {
	children: React.ReactNode;
}

/** Gives the tree below its own app store, so no state is shared between requests on the server. */
export const AppStoreProvider = (props: IAppStoreProviderProps) => {
	const { children } = props;
	const storeRef = useRef<AppStore>(undefined);

	if (!storeRef.current) storeRef.current = createAppStore();

	return <AppStoreContext.Provider value={storeRef.current}>{children}</AppStoreContext.Provider>;
};

/** Reads one value from the app store; the component re-renders only when that value changes. */
export const useAppStore = <T,>(selector: (state: IAppState & IAppActions) => T): T => {
	const store = useContext(AppStoreContext);

	if (!store) throw new Error('useAppStore must be used within AppStoreProvider');

	return useStore(store, selector);
};
