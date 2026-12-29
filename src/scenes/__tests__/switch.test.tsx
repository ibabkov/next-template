import React from 'react';
import type { Object3D } from 'three';

import * as helmet from '@/scenes/helmet';
import { HelmetSceneController } from '@/scenes/helmet/controllers/canvas/HelmetSceneController';
import * as torus from '@/scenes/torus';
import { TorusSceneController } from '@/scenes/torus/controllers/canvas/TorusSceneController';
import { FrameloopController } from '@/shared/controllers/canvas';
import { isSceneLoaded } from '@/shared/ecs/utils';
import { createTestWorld, renderScene, waitUntil } from '@/shared/testing';

import { pipeline } from '..';

describe('switching scenes', () => {
	it('mounts the objects of the next scene only once that scene is loaded, when it replaces another in one commit', async () => {
		const world = createTestWorld();
		const renderer = await renderScene(world, helmet.SCENE_NAME, HelmetSceneController, pipeline);
		const mounted = recordMounts(renderer.scene.instance, () => isSceneLoaded(world, torus.SCENE_NAME));

		// The model is loaded already, so the torus scene renders while the helmet scene's entities are still in the world.
		// Its torus must not be mounted for one of the helmet scene's tori.
		await renderer.update(
			<>
				<FrameloopController pipeline={pipeline} />
				<TorusSceneController />
			</>,
		);
		await waitUntil(() => isSceneLoaded(world, torus.SCENE_NAME));
		await renderer.advanceFrames(2, 1 / 60);

		expect(mounted.sort()).toEqual([
			'click sound, scene loaded: true',
			'helmets, scene loaded: true',
			'screen, scene loaded: true',
			'torus, scene loaded: true',
		]);
	});
});

/** Lists the objects that are added to the scene graph from now on, each with whether the scene was loaded at that moment. */
function recordMounts(sceneGraph: Object3D, isLoaded: () => boolean) {
	const mounted: string[] = [];

	sceneGraph.addEventListener('childadded', event => mounted.push(`${event.child.name}, scene loaded: ${isLoaded()}`));

	return mounted;
}
