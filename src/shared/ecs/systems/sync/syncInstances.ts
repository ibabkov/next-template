import { createAdded, createChanged, type Entity, type World } from 'koota';
import { Euler, type InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';

import { InstanceRef } from '../../traits/refs';
import { InstanceOf, Position, Rotation, Scale } from '../../traits/state';

const Added = createAdded();
const Changed = createChanged();

/**
 * What makes an item's slot out of date: the item has just been spawned, or a part of its transform changed.
 * Each is asked for in a query of its own: koota 0.6 leaves Or(Changed(...)) out of a query's cache key,
 * so a query with it is mixed up with the same query without it.
 */
const changes = [Added(Position), Changed(Position), Changed(Rotation), Changed(Scale)];

// Reused by every call, so a frame allocates nothing.
const matrix = new Matrix4();
const translation = new Vector3();
const euler = new Euler();
const quaternion = new Quaternion();
const size = new Vector3();
const written = new Set<InstancedMesh>();

/**
 * Copies the transform of each item of an instanced set to its slot in the set's mesh:
 * every item when the mesh has just been bound, and from then on only the items that are new or changed.
 */
export function syncInstances(world: World) {
	world.query(Added(InstanceRef)).forEach(set => {
		const mesh = set.get(InstanceRef);

		// koota 0.6 fills a tracking query, the first time it runs, without checking that the entity still has the trait.
		if (!mesh) return;

		world.query(InstanceOf(set), Position, Rotation, Scale).forEach(item => writeSlot(mesh, set, item));
	});

	for (const change of changes) {
		world.query(InstanceOf('*'), Position, Rotation, Scale, change).forEach(item => {
			const set = item.targetFor(InstanceOf);
			const mesh = set?.get(InstanceRef);

			if (set && mesh) writeSlot(mesh, set, item);
		});
	}

	// Each mesh that was written to uploads its instances once, and its bounds follow the items.
	for (const mesh of written) {
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
	}

	written.clear();
}

function writeSlot(mesh: InstancedMesh, set: Entity, item: Entity) {
	const position = item.get(Position)!;
	const rotation = item.get(Rotation)!;
	const scale = item.get(Scale)!;
	const { index } = item.get(InstanceOf(set))!;

	matrix.compose(
		translation.set(position.x, position.y, position.z),
		quaternion.setFromEuler(euler.set(rotation.x, rotation.y, rotation.z)),
		size.set(scale.x, scale.y, scale.z),
	);
	mesh.setMatrixAt(index, matrix);
	written.add(mesh);
}
