import React, { createContext, useContext, useRef } from 'react';
import { type StoreApi, useStore } from 'zustand';

/**
 * Builds the provider and the hook of a store that exists once per app instance, so that no state is shared
 * between requests on the server. `name` appears in the error for a hook used outside the provider.
 */
export function createStoreContext<State>(name: string, createStore: () => StoreApi<State>) {
	const Context = createContext<StoreApi<State> | null>(null);

	const Provider = (props: { children: React.ReactNode }) => {
		const storeRef = useRef<StoreApi<State>>(undefined);

		if (!storeRef.current) storeRef.current = createStore();

		return <Context.Provider value={storeRef.current}>{props.children}</Context.Provider>;
	};

	/** Reads one value from the store; the component re-renders only when that value changes. */
	const useStoreValue = <Value,>(selector: (state: State) => Value): Value => {
		const store = useContext(Context);

		if (!store) throw new Error(`The ${name} store is used outside its provider`);

		return useStore(store, selector);
	};

	return { Provider, useStoreValue };
}
