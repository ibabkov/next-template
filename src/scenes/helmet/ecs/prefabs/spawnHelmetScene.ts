import { spawnHelmet } from '@/shared/ecs/prefabs';
import type { Scene } from '@/shared/types';

/** Spawns everything the helmet scene consists of: a helmet ringed by instanced tori. */
export function spawnHelmetScene(scene: Scene) {
	spawnHelmet(scene);
}
