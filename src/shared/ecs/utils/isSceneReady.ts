import type { Entity, World } from 'koota';

import { IsShown } from '@/shared/ecs/traits/input';
import { InScene, Scene } from '@/shared/ecs/traits/state';

/** Whether the scene with this name is loaded and shown. */
export function isSceneReady(world: World, name: string) {
	let isReady = false;

	world.query(Scene, IsShown).readEach(([scene]) => {
		if (scene.name === name) isReady = true;
	});

	return isReady;
}

/** Whether the entity may act: it belongs to no scene, or its scene is shown. What plays waits for this. */
export function isInReadyScene(entity: Entity) {
	const scene = entity.targetFor(InScene);

	return scene === undefined || scene.has(IsShown);
}
