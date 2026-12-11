import { spawnTorus } from '@/shared/ecs/prefabs';
import type { Scene } from '@/shared/types';

/** Spawns everything the torus scene consists of: a torus ringed by instanced helmets. */
export function spawnTorusScene(scene: Scene) {
	spawnTorus(scene);
}
