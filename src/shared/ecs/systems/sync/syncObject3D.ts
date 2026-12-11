import { createAdded, createChanged, type World } from 'koota';

import { Object3DRef } from '@/shared/ecs/traits/refs';
import { Position, Rotation, Scale } from '@/shared/ecs/traits/state';

const Added = createAdded();
const Changed = createChanged();

/**
 * What makes an entity's object out of date: the object has just been attached, or a part of the transform changed.
 * Each is asked for in a query of its own: koota 0.6 leaves Or(Changed(...)) out of a query's cache key,
 * so a query with it is mixed up with the same query without it.
 */
const changes = [Added(Object3DRef), Changed(Position), Changed(Rotation), Changed(Scale)];

/** Copies the transform of an entity to its scene object when the transform changed or the object has just been attached. */
export function syncObject3D(world: World) {
	for (const change of changes) {
		world.query(Object3DRef, Position, Rotation, Scale, change).readEach(([object, position, rotation, scale]) => {
			// koota 0.6 fills a tracking query, the first time it runs, without checking the required traits,
			// so an entity that changed before any object was attached to it can turn up here once.
			if (!object) return;

			object.position.set(position.x, position.y, position.z);
			object.rotation.set(rotation.x, rotation.y, rotation.z);
			object.scale.set(scale.x, scale.y, scale.z);
		});
	}
}
