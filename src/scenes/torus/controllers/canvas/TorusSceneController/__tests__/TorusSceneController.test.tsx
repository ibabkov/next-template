import { readFileSync } from 'node:fs';

import {
	type Audio,
	type BufferGeometry,
	Color,
	type EventDispatcher,
	Euler,
	type InstancedMesh,
	type Material,
	Matrix4,
	type Mesh,
	type MeshBasicMaterial,
	Quaternion,
	Vector3,
} from 'three';

import { pipeline } from '@/scenes';
import {
	CLICK_SOUND_NAME,
	SCREEN_NAME,
	TORUS_NAME,
	HELMETS_NAME,
	RING_COUNT,
	RING_ITEM_SCALE,
	RING_RADIUS,
	SCENE_NAME,
} from '@/scenes/torus/constants';
import { FADE_DURATION, INSTANCE_OPACITY_ATTRIBUTE, MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { createTestWorld, FRAME, renderScene, waitUntil } from '@/shared/testing';

import { TorusSceneController } from '..';

const WIDTH = 800;
const HEIGHT = 600;

/** The scene's palette file, which the test environment serves from the public folder. */
const PALETTE: string[] = JSON.parse(readFileSync('public/scenes/torus/data/palette.json', 'utf8'));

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

	it('fades the torus through its own material and each of the helmets through the ring, and hides them at zero', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const torus = renderer.scene.findByProps({ name: TORUS_NAME }).instance as Mesh<BufferGeometry, Material>;
		const helmets = renderer.scene.findByProps({ name: HELMETS_NAME }).instance as InstancedMesh;
		const halfAFade = Math.round(FADE_DURATION / 2 / FRAME);

		await renderer.advanceFrames(1, FRAME);
		actions(world).setObjectsVisibility(false);
		await renderer.advanceFrames(halfAFade, FRAME);

		expect(torus.material.opacity).toBeCloseTo(0.5, 1);
		expect(torus.visible).toBe(true);
		expect(opacitiesOf(helmets)).toEqual(Array.from({ length: RING_COUNT }, () => expect.closeTo(0.5, 1)));

		await renderer.advanceFrames(halfAFade + 2, FRAME);

		expect(torus.material.opacity).toBe(0);
		expect(torus.visible).toBe(false);
		expect(opacitiesOf(helmets)).toEqual(Array.from({ length: RING_COUNT }, () => 0));
	});

	it('tints the ring helmet that is clicked, and no other', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const helmets = renderer.scene.findByProps({ name: HELMETS_NAME });

		await renderer.advanceFrames(1, FRAME);
		await renderer.fireEvent(helmets, 'click', { instanceId: 2 });
		await renderer.advanceFrames(1, FRAME);

		expect(tintsOf(helmets.instance as InstancedMesh)).toEqual(
			Array.from({ length: RING_COUNT }, (_, index) => (index === 2 ? PALETTE[1] : PALETTE[0])),
		);
	});

	it('stops a click on the torus, so that it does not reach a helmet behind it', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const click = createClick();

		await renderer.advanceFrames(1, FRAME);
		await renderer.fireEvent(renderer.scene.findByProps({ name: TORUS_NAME }), 'click', click);
		await renderer.advanceFrames(1, FRAME);

		expect(click.stopPropagation).toHaveBeenCalledTimes(1);
		expect(tintsOf(renderer.scene.findByProps({ name: HELMETS_NAME }).instance as InstancedMesh)).toEqual(
			Array.from({ length: RING_COUNT }, () => PALETTE[0]),
		);
	});

	it('plays the click sound when a ring helmet is clicked', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const helmets = renderer.scene.findByProps({ name: HELMETS_NAME });
		const sound = renderer.scene.findByProps({ name: CLICK_SOUND_NAME }).instance as Audio;

		await renderer.advanceFrames(1, FRAME);

		expect(sound.isPlaying).toBe(false);

		await renderer.fireEvent(helmets, 'click', { instanceId: 2 });
		await renderer.advanceFrames(1, FRAME);

		expect(sound.isPlaying).toBe(true);
	});

	it('plays the film on its screen while the scene is loaded, and stops it when the scene unmounts', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);

		await waitUntil(() => renderer.scene.findAllByProps({ name: SCREEN_NAME }).length === 1);

		const screen = renderer.scene.findByProps({ name: SCREEN_NAME }).instance as Mesh<BufferGeometry, MeshBasicMaterial>;
		const film = screen.material.map!.image as HTMLVideoElement;

		await renderer.advanceFrames(2, FRAME);

		expect(film.paused).toBe(false);

		await renderer.update(null);
		await waitUntil(() => film.paused);

		expect(film.getAttribute('src')).toBeNull();
	});

	it('frees its geometries when the scene unmounts and no other scene holds them', async () => {
		const world = createTestWorld();
		const renderer = await renderTorusScene(world);
		const disposals = [TORUS_NAME, HELMETS_NAME].map(name =>
			countDisposals((renderer.scene.findByProps({ name }).instance as Mesh).geometry),
		);

		await renderer.update(null);
		await waitUntil(() => disposals.every(disposal => disposal.count > 0));

		expect(disposals.map(disposal => disposal.count)).toEqual([1, 1]);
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

/** Reads back the opacity the instanced mesh holds for each of its items. */
function opacitiesOf(mesh: InstancedMesh) {
	return Array.from(mesh.geometry.getAttribute(INSTANCE_OPACITY_ATTRIBUTE).array);
}

/** Reads back the tint the instanced mesh holds for each of its items, as a hex colour. */
function tintsOf(mesh: InstancedMesh) {
	const tint = new Color();

	return Array.from({ length: mesh.count }, (_, index) => {
		mesh.getColorAt(index, tint);

		return `#${tint.getHexString()}`;
	});
}

/** A click as React Three Fiber reports it, reduced to what the torus does with it. */
function createClick() {
	return { stopPropagation: jest.fn() };
}

/** Counts how often a three.js object is disposed from now on. */
function countDisposals(object: EventDispatcher<{ dispose: object }>) {
	const disposals = { count: 0 };

	object.addEventListener('dispose', () => disposals.count++);

	return disposals;
}
