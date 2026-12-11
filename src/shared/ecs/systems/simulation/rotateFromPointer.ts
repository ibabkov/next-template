import { createAdded, type World } from 'koota';

import { MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { FollowsPointer, Pointer, Rotation } from '@/shared/ecs/traits/state';

const Added = createAdded();

/**
 * Maps the pointer directly to the rotation of everything that follows it: sideways turns about the vertical axis,
 * up and down about the horizontal one. A still pointer turns nothing, except what has just started to follow it.
 */
export function rotateFromPointer(world: World) {
	const pointer = world.get(Pointer)!;
	const followers = pointer.hasMoved ? world.query(FollowsPointer, Rotation) : world.query(Added(FollowsPointer), Rotation);

	followers.updateEach(
		([rotation]) => {
			rotation.x = -pointer.y * MAX_ROTATION_X;
			rotation.y = pointer.x * MAX_ROTATION_Y;
		},
		// Reports the entities whose rotation really changed, so that the sync stage copies those and no others.
		{ changeDetection: 'always' },
	);
}
