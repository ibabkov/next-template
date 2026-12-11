import type { SceneSystem, System } from '@/shared/types';

import { isSceneLoaded } from '../utils';

/**
 * Makes the wrapper for one scene's systems. A wrapped system runs only while that scene is loaded:
 *
 *   export const forestSystem = sceneSystem(SCENE_NAME);
 *   export const swayTrees = forestSystem(world => { ... });
 */
export const sceneSystem =
	(name: string) =>
	(system: System): SceneSystem =>
		(world => {
			if (isSceneLoaded(world, name)) system(world);
		}) as SceneSystem;
