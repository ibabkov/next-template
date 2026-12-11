import type { Scene } from '@/shared/types';

import { FollowsPointer, IsTorus, Position, Rotation, Scale } from '../traits/state';

/** A torus at the origin that turns with the pointer. */
export function spawnTorus(scene: Scene) {
	return scene.spawn(IsTorus, Position, Rotation, Scale, FollowsPointer);
}
