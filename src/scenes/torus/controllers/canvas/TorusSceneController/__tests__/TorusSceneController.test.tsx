import { type EventDispatcher, Euler, type InstancedMesh, Matrix4, type Mesh, Quaternion, Vector3 } from 'three';

import { pipeline } from '@/scenes';
import { TORUS_NAME, HELMETS_NAME, RING_COUNT, RING_ITEM_SCALE, RING_RADIUS, SCENE_NAME } from '@/scenes/torus/constants';
import { MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { createTestWorld, renderScene, waitUntil } from '@/shared/testing';

import { TorusSceneController } from '..';

const FRAME = 1 / 60;
const WIDTH = 800;
const HEIGHT = 600;

describe('TorusSceneController', () => {
	it('draws the torus turned with the pointer', async () => {
		const world = createTestWorld();
		const { setViewport, setPointer } = actions(world);
		const renderer = await renderTorusScene(world);

		// A first frame is drawn before the pointer moves, so the turn below is not the mesh's first write.
		await renderer.advanceFrames(1, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, 0);
		await renderer.advanceFrames(1, FRAME);

		const { rotation } = renderer.scene.findByProps({ name: TORUS_NAME }).instance;

		expect(rotation.x).toBeCloseTo(-MAX_ROTATION_X);
		expect(rotation.y).toBeCloseTo(MAX_ROTATION_Y);
	});

	it('draws the helmets as a ring around the torus, each one turned with the pointer', async () => {
		const world = createTestWorld();
		const { setViewport, setPointer } = actions(world);
		const renderer = await renderTorusScene(world);

		await renderer.advanceFrames(1, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		await renderer.advanceFrames(1, FRAME);

		const items = itemsOf(renderer.scene.findByProps({ name: HELMETS_NAME }).instance as InstancedMesh);

		expect(items).toHaveLength(RING_COUNT);

		for (const item of items) {
			expect(item.distanceFromCentre).toBeCloseTo(RING_RADIUS);
			expect(item.scale).toBeCloseTo(RING_ITEM_SCALE);
			expect(item.rotationY).toBeCloseTo(MAX_ROTATION_Y);
		}
	});

	it('leaves the shared geometries alone when the scene unmounts', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const disposals = [TORUS_NAME, HELMETS_NAME].map(name =>
			countDisposals((renderer.scene.findByProps({ name }).instance as Mesh).geometry),
		);

		await renderer.update(null);

		expect(disposals.map(disposal => disposal.count)).toEqual([0, 0]);
	});
});

/** Renders the scene and waits until both of its objects are drawn. */
async function renderTorusScene(world: ReturnType<typeof createTestWorld>) {
	const renderer = await renderScene(world, SCENE_NAME, TorusSceneController, pipeline);

	await waitUntil(() => [TORUS_NAME, HELMETS_NAME].every(name => renderer.scene.findAllByProps({ name }).length === 1));

	return renderer;
}

/** Reads back where the instanced mesh draws each of its items. */
function itemsOf(mesh: InstancedMesh) {
	const matrix = new Matrix4();
	const position = new Vector3();
	const quaternion = new Quaternion();
	const scale = new Vector3();
	const items: { distanceFromCentre: number; scale: number; rotationY: number }[] = [];

	for (let index = 0; index < mesh.count; index++) {
		mesh.getMatrixAt(index, matrix);
		matrix.decompose(position, quaternion, scale);
		items.push({ distanceFromCentre: position.length(), scale: scale.x, rotationY: new Euler().setFromQuaternion(quaternion).y });
	}

	return items;
}

/** Counts how often a three.js object is disposed from now on. */
function countDisposals(object: EventDispatcher<{ dispose: object }>) {
	const disposals = { count: 0 };

	object.addEventListener('dispose', () => disposals.count++);

	return disposals;
}
