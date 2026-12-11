import type { Entity, World } from 'koota';
import type { Object3D } from 'three';

import { Object3DRef } from '../traits/refs';

export const refActions = (world: World) => ({
	/** Links an entity to the scene object that draws it. Given null, it removes the link. */
	attachObject3D: (entity: Entity, object: Object3D | null) => {
		if (!world.has(entity)) return;

		entity.remove(Object3DRef);

		if (object) entity.add(Object3DRef(object));
	},
});
