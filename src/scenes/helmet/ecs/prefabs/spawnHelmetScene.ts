import { RING_COUNT, RING_ITEM_SCALE, RING_RADIUS } from '@/scenes/helmet/constants';
import { spawnHelmet, spawnInstances, spawnTorus } from '@/shared/ecs/prefabs';
import { IsTorus } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';
import { pointOnRing } from '@/shared/utils';

import { spawnFox } from './spawnFox';

/** Spawns everything the helmet scene consists of: a helmet ringed by instanced tori, and a fox beside them. */
export function spawnHelmetScene(scene: Scene) {
	spawnHelmet(scene);

	const ring = spawnInstances(scene, IsTorus);

	for (let index = 0; index < RING_COUNT; index++) {
		// Half a step round the ring, so that no item stands straight in front of the centre object.
		const position = pointOnRing(index + 0.5, RING_COUNT, RING_RADIUS);

		spawnTorus(scene, { instanceOf: ring, index, position, scale: RING_ITEM_SCALE });
	}

	spawnFox(scene);
}
