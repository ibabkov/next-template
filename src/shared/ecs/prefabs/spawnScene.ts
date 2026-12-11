import type { World } from 'koota';

import { InScene, Scene as SceneTrait } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';

/** Spawns the entity that stands for a scene, and the scope through which the scene's prefabs spawn. */
export function spawnScene(world: World, name: string) {
	const entity = world.spawn(SceneTrait({ name }));
	const scene: Scene = { spawn: (...traits) => world.spawn(...traits, InScene(entity)) };

	return { entity, scene };
}
