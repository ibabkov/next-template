import { createContext, use } from 'react';

import type { IResourceManager } from '@/shared/utils';

/** Hands the app's resource manager down. `ApplicationController` provides it, once per app. */
export const ResourceManagerContext = createContext<IResourceManager | null>(null);

/** The app's resource manager. Scene code rarely needs it: `useScene` and `useResource` call it. */
export function useResourceManager() {
	const manager = use(ResourceManagerContext);

	if (!manager) throw new Error('useResourceManager must be used within ResourceManagerContext');

	return manager;
}
