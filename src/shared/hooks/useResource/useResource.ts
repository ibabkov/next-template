import { use, useEffect, useState } from 'react';

import type { Resource } from '@/shared/utils';

import { useResourceManager } from '../useResourceManager';

/**
 * Returns what a resource delivers, waiting for it if it is not there yet. Every caller gets the same object.
 * The calling component holds the resource while it is mounted, so the resource is freed once the last scene
 * and the last component that use it are gone. Pass the result to a view as a prop, and never dispose it.
 */
export function useResource<Value>(resource: Resource<Value>): Value {
	const manager = useResourceManager();
	// Stands for this component among the holders of the resource.
	const [holder] = useState(createHolder);

	useEffect(() => {
		manager.request(holder, [resource]);

		return () => manager.release(holder);
	}, [manager, holder, resource]);

	return use(manager.read(resource));
}

function createHolder() {
	return {};
}
