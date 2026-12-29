import {
	type BufferGeometry,
	type EventDispatcher,
	Euler,
	type InstancedMesh,
	type Material,
	Matrix4,
	type Mesh,
	Quaternion,
	Vector3,
} from 'three';

import { pipeline } from '@/scenes';
import {
	FOX_NAME,
	HELMET_NAME,
	TITLE_NAME,
	TORI_NAME,
	RING_COUNT,
	RING_ITEM_SCALE,
	RING_RADIUS,
	SCENE_NAME,
} from '@/scenes/helmet/constants';
import { FADE_DURATION, INSTANCE_OPACITY_ATTRIBUTE, MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { createTestWorld, FAKE_MESH_NAME, FRAME, renderScene, waitUntil } from '@/shared/testing';

import { HelmetSceneController } from '..';

const WIDTH = 800;
const HEIGHT = 600;

describe('HelmetSceneController', () => {
	it('draws the helmet turned with the pointer', async () => {
		const world = createTestWorld();
		const { setViewport, setPointer } = actions(world);
		const renderer = await renderHelmetScene(world);

		// A first frame is drawn before the pointer moves, so the turn below is not the mesh's first write.
		await renderer.advanceFrames(1, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, 0);
		await renderer.advanceFrames(1, FRAME);

		const { rotation } = renderer.scene.findByProps({ name: HELMET_NAME }).instance;

		expect(rotation.x).toBeCloseTo(-MAX_ROTATION_X);
		expect(rotation.y).toBeCloseTo(MAX_ROTATION_Y);
	});

	it('draws the tori as a ring around the helmet, each one turned with the pointer', async () => {
		const world = createTestWorld();
		const { setViewport, setPointer } = actions(world);
		const renderer = await renderHelmetScene(world);

		await renderer.advanceFrames(1, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		await renderer.advanceFrames(1, FRAME);

		const items = itemsOf(renderer.scene.findByProps({ name: TORI_NAME }).instance as InstancedMesh);

		expect(items).toHaveLength(RING_COUNT);

		for (const item of items) {
			expect(item.distanceFromCentre).toBeCloseTo(RING_RADIUS);
			expect(item.scale).toBeCloseTo(RING_ITEM_SCALE);
			expect(item.rotationY).toBeCloseTo(MAX_ROTATION_Y);
		}
	});

	it('fades the helmet through its own material and each of the tori through the ring, and hides them at zero', async () => {
		const world = createTestWorld();
		const renderer = await renderHelmetScene(world);
		const helmet = renderer.scene.findByProps({ name: HELMET_NAME }).instance as Mesh<BufferGeometry, Material>;
		const tori = renderer.scene.findByProps({ name: TORI_NAME }).instance as InstancedMesh;
		const halfAFade = Math.round(FADE_DURATION / 2 / FRAME);

		await renderer.advanceFrames(1, FRAME);
		actions(world).setObjectsVisibility(false);
		await renderer.advanceFrames(halfAFade, FRAME);

		expect(helmet.material.opacity).toBeCloseTo(0.5, 1);
		expect(helmet.visible).toBe(true);
		expect(opacitiesOf(tori)).toEqual(Array.from({ length: RING_COUNT }, () => expect.closeTo(0.5, 1)));

		await renderer.advanceFrames(halfAFade + 2, FRAME);

		expect(helmet.material.opacity).toBe(0);
		expect(helmet.visible).toBe(false);
		expect(opacitiesOf(tori)).toEqual(Array.from({ length: RING_COUNT }, () => 0));
	});

	it('frees its geometries when the scene unmounts and no other scene holds them', async () => {
		const world = createTestWorld();
		const renderer = await renderHelmetScene(world);
		const disposals = [HELMET_NAME, TORI_NAME].map(name =>
			countDisposals((renderer.scene.findByProps({ name }).instance as Mesh).geometry),
		);

		await renderer.update(null);
		await waitUntil(() => disposals.every(disposal => disposal.count > 0));

		expect(disposals.map(disposal => disposal.count)).toEqual([1, 1]);
	});

	it("plays the fox's clip for as long as the scene is loaded", async () => {
		const world = createTestWorld();
		const renderer = await renderHelmetScene(world);

		await waitUntil(() => renderer.scene.findAllByProps({ name: FOX_NAME }).length === 1);

		const body = renderer.scene.findByProps({ name: FOX_NAME }).instance.getObjectByName(FAKE_MESH_NAME)!;

		expect((body as Mesh).castShadow).toBe(true);

		// The fake model's clip lifts its box by one unit over one second, and repeats.
		await renderer.advanceFrames(30, FRAME);

		expect(body.position.y).toBeCloseTo(0.5, 1);

		await renderer.advanceFrames(45, FRAME);

		expect(body.position.y).toBeCloseTo(0.25, 1);
	});

	it('shows its title, and frees the letters when the scene unmounts', async () => {
		const world = createTestWorld();
		const renderer = await renderHelmetScene(world);
		const title = renderer.scene.findByProps({ name: TITLE_NAME }).instance as Mesh;
		const disposals = countDisposals(title.geometry);

		// One square for each letter of the title, in the fake font.
		expect(title.geometry.getAttribute('position').count).toBeGreaterThan(0);

		await renderer.update(null);
		await waitUntil(() => disposals.count > 0);

		expect(disposals.count).toBe(1);
	});
});

/** Renders the scene and waits until both of its objects are drawn. */
async function renderHelmetScene(world: ReturnType<typeof createTestWorld>) {
	const renderer = await renderScene(world, SCENE_NAME, HelmetSceneController, pipeline);

	await waitUntil(() => [HELMET_NAME, TORI_NAME].every(name => renderer.scene.findAllByProps({ name }).length === 1));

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

/** Reads back the opacity the instanced mesh holds for each of its items. */
function opacitiesOf(mesh: InstancedMesh) {
	return Array.from(mesh.geometry.getAttribute(INSTANCE_OPACITY_ATTRIBUTE).array);
}

/** Counts how often a three.js object is disposed from now on. */
function countDisposals(object: EventDispatcher<{ dispose: object }>) {
	const disposals = { count: 0 };

	object.addEventListener('dispose', () => disposals.count++);

	return disposals;
}
