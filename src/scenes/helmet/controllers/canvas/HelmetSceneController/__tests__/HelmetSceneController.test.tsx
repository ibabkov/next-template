import type { EventDispatcher, Mesh } from 'three';

import { pipeline } from '@/scenes';
import { SCENE_NAME } from '@/scenes/helmet/constants';
import { MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { createTestWorld, renderScene, waitUntil } from '@/shared/testing';

import { HelmetSceneController } from '..';

const FRAME = 1 / 60;
const WIDTH = 800;
const HEIGHT = 600;

describe('HelmetSceneController', () => {
	it('draws the helmet turned with the pointer', async () => {
		const world = createTestWorld();
		const { setViewport, setPointer } = actions(world);
		const renderer = await renderScene(world, SCENE_NAME, HelmetSceneController, pipeline);

		await waitUntil(() => renderer.scene.findAllByType('Mesh').length === 1);
		// A first frame is drawn before the pointer moves, so the turn below is not the mesh's first write.
		await renderer.advanceFrames(1, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, 0);
		await renderer.advanceFrames(1, FRAME);

		const { rotation } = renderer.scene.findByType('Mesh').instance;

		expect(rotation.x).toBeCloseTo(-MAX_ROTATION_X);
		expect(rotation.y).toBeCloseTo(MAX_ROTATION_Y);
	});

	it('leaves the shared geometry of the helmet alone when the scene unmounts', async () => {
		const world = createTestWorld();
		const renderer = await renderScene(world, SCENE_NAME, HelmetSceneController, pipeline);

		await waitUntil(() => renderer.scene.findAllByType('Mesh').length === 1);
		const mesh = renderer.scene.findByType('Mesh').instance as Mesh;
		const disposals = countDisposals(mesh.geometry);

		await renderer.update(null);

		expect(disposals.count).toBe(0);
	});
});

/** Counts how often a three.js object is disposed from now on. */
function countDisposals(object: EventDispatcher<{ dispose: object }>) {
	const disposals = { count: 0 };

	object.addEventListener('dispose', () => disposals.count++);

	return disposals;
}
