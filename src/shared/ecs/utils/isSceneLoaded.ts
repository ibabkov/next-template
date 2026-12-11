import type { World } from 'koota';

import { Scene } from '@/shared/ecs/traits/state';

/** Whether the scene with this name is in the world. */
export function isSceneLoaded(world: World, name: string) {
	let isLoaded = false;

	world.query(Scene).readEach(([scene]) => {
		if (scene.name === name) isLoaded = true;
	});

	return isLoaded;
}
