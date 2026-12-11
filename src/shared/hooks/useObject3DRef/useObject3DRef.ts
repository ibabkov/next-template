import type { Entity } from 'koota';
import { useActions } from 'koota/react';
import { useCallback } from 'react';
import type { Object3D } from 'three';

import { actions } from '@/shared/ecs/actions';

/**
 * A ref callback for the scene object that draws an entity: it links the two while the object is mounted,
 * so the sync stage can write the entity's transform to it.
 */
export function useObject3DRef(entity: Entity) {
	const { attachObject3D } = useActions(actions);

	return useCallback(
		(object: Object3D | null) => {
			if (!object) return;

			attachObject3D(entity, object);

			return () => attachObject3D(entity, null);
		},
		[entity, attachObject3D],
	);
}
