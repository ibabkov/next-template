import type { Entity } from 'koota';
import { useActions } from 'koota/react';
import { useCallback } from 'react';
import type { InstancedMesh } from 'three';

import { actions } from '@/shared/ecs/actions';

/**
 * A ref callback for the instanced mesh that draws the items of a set: it links the set's entity to the mesh
 * while the mesh is mounted, so the sync stage can write each item to its slot.
 */
export function useInstancesRef(set: Entity) {
	const { bindInstances } = useActions(actions);

	return useCallback(
		(mesh: InstancedMesh | null) => {
			if (!mesh) return;

			bindInstances(set, mesh);

			return () => bindInstances(set, null);
		},
		[set, bindInstances],
	);
}
