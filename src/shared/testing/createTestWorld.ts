import { createAppWorld, destroyAppWorld } from '@/shared/ecs/world';

import { afterTest } from './afterTest';

/** Creates an app world for one test. It is destroyed after the test, because koota allows 16 worlds at a time. */
export function createTestWorld() {
	const world = createAppWorld();

	afterTest(() => destroyAppWorld(world));

	return world;
}
