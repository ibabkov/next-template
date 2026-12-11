import { createAdded, createChanged, Or, type World } from 'koota';

import { Object3DRef } from '../../traits/refs';
import { Position, Rotation, Scale } from '../../traits/state';

const Added = createAdded();
const Changed = createChanged();

/** Copies the transform of an entity to its scene object when the transform changed or the object has just been attached. */
export function syncObject3D(world: World) {
	world
		.query(Object3DRef, Position, Rotation, Scale, Or(Added(Object3DRef), Changed(Position), Changed(Rotation), Changed(Scale)))
		.readEach(([object, position, rotation, scale]) => {
			// koota 0.6 fills a tracking query, the first time it runs, without checking the required traits,
			// so an entity that changed before any object was attached to it can turn up here once.
			if (!object) return;

			object.position.set(position.x, position.y, position.z);
			object.rotation.set(rotation.x, rotation.y, rotation.z);
			object.scale.set(scale.x, scale.y, scale.z);
		});
}
