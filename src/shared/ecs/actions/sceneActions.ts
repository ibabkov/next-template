import type { Entity, World } from 'koota';

import { spawnScene } from '@/shared/ecs/prefabs';
import { IsShown } from '@/shared/ecs/traits/input';
import type { ScenePrefab } from '@/shared/types';

export const sceneActions = (world: World) => ({
	/** Creates a scene and lets its prefab fill it. Returns the scene's entity, which unloadScene takes. */
	loadScene: (name: string, spawnContents: ScenePrefab) => {
		const { entity, scene } = spawnScene(world, name);

		spawnContents(scene);

		return entity;
	},

	/** Records that the renderer has prepared the scene and the scene is shown. Its systems run from then on. */
	markSceneReady: (scene: Entity) => {
		if (world.has(scene)) scene.add(IsShown);
	},

	/** Destroys the scene's entity and, with it, everything that was spawned through the scene. */
	unloadScene: (scene: Entity) => {
		scene.destroy();
	},
});
