import type { World } from 'koota';

import { createAppWorld } from '@/shared/ecs/world';

const worlds: World[] = [];

/** Creates an app world for one test. It is destroyed after the test, because koota allows 16 worlds at a time. */
export function createTestWorld() {
	const world = createAppWorld();

	worlds.push(world);

	return world;
}

afterEach(() => {
	for (const world of worlds.splice(0)) world.destroy();
});
