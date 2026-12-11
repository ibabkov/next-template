import { Euler, Matrix4, Quaternion, Vector3 } from 'three';

import { InstanceRef } from '@/shared/ecs/traits/refs';
import { Position, Rotation, Scale } from '@/shared/ecs/traits/state';
import { createInstanceSync } from '@/shared/ecs/utils';

// Reused by every call, so a frame allocates nothing.
const matrix = new Matrix4();
const translation = new Vector3();
const euler = new Euler();
const quaternion = new Quaternion();
const size = new Vector3();

/** Copies the transform of each item of an instanced set to its slot in the set's mesh. */
export const syncInstances = createInstanceSync({
	ref: InstanceRef,
	traits: [Position, Rotation, Scale],
	write: (mesh, index, item) => {
		const position = item.get(Position)!;
		const rotation = item.get(Rotation)!;
		const scale = item.get(Scale)!;

		matrix.compose(
			translation.set(position.x, position.y, position.z),
			quaternion.setFromEuler(euler.set(rotation.x, rotation.y, rotation.z)),
			size.set(scale.x, scale.y, scale.z),
		);
		mesh.setMatrixAt(index, matrix);
	},
	// The instances are uploaded once, and the mesh's bounds follow its items.
	flush: mesh => {
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
	},
});
