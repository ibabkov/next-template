import { RING_COUNT, RING_ITEM_SCALE, RING_RADIUS } from '@/scenes/torus/constants';
import { spawnHelmet, spawnInstances, spawnTorus } from '@/shared/ecs/prefabs';
import { IsHelmet } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';
import { pointOnRing } from '@/shared/utils';

/** Spawns everything the torus scene consists of: a torus ringed by instanced helmets. */
export function spawnTorusScene(scene: Scene) {
	spawnTorus(scene);

	const ring = spawnInstances(scene, IsHelmet);

	for (let index = 0; index < RING_COUNT; index++) {
		// Half a step round the ring, so that no item stands straight in front of the centre object.
		const position = pointOnRing(index + 0.5, RING_COUNT, RING_RADIUS);

		spawnHelmet(scene, { instanceOf: ring, index, position, scale: RING_ITEM_SCALE });
	}
}
