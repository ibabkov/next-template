import ReactThreeTestRenderer from '@react-three/test-renderer';
import type { World } from 'koota';
import React from 'react';

import { isSceneLoaded } from '@/shared/ecs/utils';
import { createTestWorld, renderInCanvas } from '@/shared/testing';

import { scenes } from '..';

const FRAME = 1 / 60;

// One generic check for every scene in the list: a new scene is covered without writing a test.
describe.each(Object.keys(scenes))('the %s scene', name => {
	it('leaves nothing behind when it unloads', async () => {
		const world = createTestWorld();
		const first = await loadAndUnload(world, name);
		const second = await loadAndUnload(world, name);

		// Two rounds are compared, not before against after: what is shared or cached is meant to stay.
		expect(second).toEqual(first);
	});
});

/** Loads a scene, runs it for a few frames, unloads it, and counts what is left in the world and in the scene graph. */
async function loadAndUnload(world: World, name: string) {
	const SceneController = scenes[name];
	const renderer = await renderInCanvas(world, <SceneController />);

	for (let attempt = 0; attempt < 50 && !isSceneLoaded(world, name); attempt++) {
		await ReactThreeTestRenderer.act(async () => new Promise(resolve => setTimeout(resolve, 0)));
	}

	if (!isSceneLoaded(world, name)) throw new Error(`The ${name} scene did not load`);

	await renderer.advanceFrames(3, FRAME);
	await renderer.update(null);

	let objects = 0;

	renderer.scene.instance.traverse(() => objects++);
	await renderer.unmount();

	return { entities: world.entities.length, objects };
}
