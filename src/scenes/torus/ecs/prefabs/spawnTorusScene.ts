import { RING_COUNT, RING_ITEM_SCALE, RING_RADIUS } from '@/scenes/torus/constants';
import { Color, PaletteIndex } from '@/scenes/torus/ecs/traits/state';
import { spawnHelmet, spawnInstances, spawnTorus } from '@/shared/ecs/prefabs';
import { IsHelmet } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';
import { pointOnRing } from '@/shared/utils';

import { spawnScreen } from './spawnScreen';

/** Spawns everything the torus scene consists of: a torus ringed by instanced helmets, each of which can be tinted, and a screen behind them. */
export function spawnTorusScene(scene: Scene) {
	spawnTorus(scene);

	const ring = spawnInstances(scene, IsHelmet);

	for (let index = 0; index < RING_COUNT; index++) {
		// Half a step round the ring, so that no item stands straight in front of the centre object.
		const position = pointOnRing(index + 0.5, RING_COUNT, RING_RADIUS);

		spawnHelmet(scene, { instanceOf: ring, index, position, scale: RING_ITEM_SCALE }).add(Color, PaletteIndex);
	}

	spawnScreen(scene);
}
