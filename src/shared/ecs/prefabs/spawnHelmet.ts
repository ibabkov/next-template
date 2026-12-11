import type { Scene } from '@/shared/types';

import { FollowsPointer, IsHelmet, Position, Rotation, Scale } from '../traits/state';

/** A helmet at the origin that turns with the pointer. */
export function spawnHelmet(scene: Scene) {
	return scene.spawn(IsHelmet, Position, Rotation, Scale, FollowsPointer);
}
