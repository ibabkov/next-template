import type { Entity } from 'koota';
import { BufferGeometry, Euler, InstancedMesh, Material, Matrix4, Quaternion, Vector3 } from 'three';

import { MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnInstances, spawnTorus } from '@/shared/ecs/prefabs';
import { runPipeline } from '@/shared/ecs/systems/pipeline';
import { InstanceOf, IsTorus } from '@/shared/ecs/traits/state';
import { createTestWorld } from '@/shared/testing';
import type { Scene } from '@/shared/types';

const FRAME = 1 / 60;
const WIDTH = 800;
const HEIGHT = 600;
/** A matrix no item can produce: a slot that still holds it has not been written. */
const UNTOUCHED = new Matrix4().makeScale(0, 0, 0);

describe('instanced sets', () => {
	it('writes every item to its slot once the mesh of the set is bound', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances } = actions(world);
		const mesh = createInstancedMesh(3);

		loadScene('test', spawnThreeTori);
		// As in the app, frames may pass between the spawn and the moment React mounts the mesh.
		runPipeline(world, FRAME);
		bindInstances(findSet(world), mesh);
		runPipeline(world, FRAME);

		expect(slotsOf(mesh).map(slot => slot.position)).toEqual([
			[1, 0, 0],
			[2, 0, 0],
			[3, 0, 0],
		]);
		expect(slotsOf(mesh).map(slot => slot.scale)).toEqual([0.5, 0.5, 0.5]);
	});

	it('turns the items of a set with the pointer, like everything else that follows it', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances, setViewport, setPointer } = actions(world);
		const mesh = createInstancedMesh(3);

		loadScene('test', spawnThreeTori);
		bindInstances(findSet(world), mesh);
		runPipeline(world, FRAME);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);

		expect(slotsOf(mesh).map(slot => slot.rotationY)).toEqual([
			expect.closeTo(MAX_ROTATION_Y),
			expect.closeTo(MAX_ROTATION_Y),
			expect.closeTo(MAX_ROTATION_Y),
		]);
	});

	it('writes only the slots of the items that are new or changed', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances, setViewport, setPointer } = actions(world);
		const mesh = createInstancedMesh(4);

		loadScene('test', spawnThreeTori);
		bindInstances(findSet(world), mesh);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);
		markUntouched(mesh);
		// The pointer is still, so the three tori keep their rotation; the one spawned now takes the pointer's.
		loadScene('later', scene => spawnTorus(scene, { instanceOf: findSet(world), index: 3 }));
		runPipeline(world, FRAME);

		expect(untouchedSlotsOf(mesh)).toEqual([0, 1, 2]);
		expect(slotsOf(mesh)[3].rotationY).toBeCloseTo(MAX_ROTATION_Y);
	});

	it('writes an item that is spawned after the mesh was bound', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances } = actions(world);
		const mesh = createInstancedMesh(4);

		loadScene('test', spawnThreeTori);
		bindInstances(findSet(world), mesh);
		runPipeline(world, FRAME);
		loadScene('later', scene => spawnTorus(scene, { instanceOf: findSet(world), index: 3, position: [4, 0, 0] }));
		runPipeline(world, FRAME);

		expect(slotsOf(mesh)[3].position).toEqual([4, 0, 0]);
	});

	it('uploads the instances once in a frame that changed some, and not at all in a frame that changed none', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances, setViewport, setPointer } = actions(world);
		const mesh = createInstancedMesh(3);

		loadScene('test', spawnThreeTori);
		bindInstances(findSet(world), mesh);
		runPipeline(world, FRAME);
		const uploadsAfterBinding = mesh.instanceMatrix.version;

		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);
		runPipeline(world, FRAME);

		expect(mesh.instanceMatrix.version).toBe(uploadsAfterBinding + 1);
	});

	it('leaves a mesh alone once it is no longer bound', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances, setViewport, setPointer } = actions(world);
		const mesh = createInstancedMesh(3);

		loadScene('test', spawnThreeTori);
		bindInstances(findSet(world), mesh);
		runPipeline(world, FRAME);
		bindInstances(findSet(world), null);
		markUntouched(mesh);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);

		expect(untouchedSlotsOf(mesh)).toEqual([0, 1, 2]);
	});

	it('keeps a single mesh and a set apart: an entity without a set takes no slot', () => {
		const world = createTestWorld();
		const { loadScene, bindInstances } = actions(world);
		const mesh = createInstancedMesh(3);

		loadScene('test', spawnHelmetBesideThreeTori);
		bindInstances(findSet(world), mesh);
		markUntouched(mesh);
		runPipeline(world, FRAME);

		expect(untouchedSlotsOf(mesh)).toEqual([]);
		expect(slotsOf(mesh).map(slot => slot.position)).toEqual([
			[1, 0, 0],
			[2, 0, 0],
			[3, 0, 0],
		]);
	});
});

function spawnThreeTori(scene: Scene) {
	const set = spawnInstances(scene, IsTorus);

	for (let index = 0; index < 3; index++) spawnTorus(scene, { instanceOf: set, index, position: [index + 1, 0, 0], scale: 0.5 });
}

function spawnHelmetBesideThreeTori(scene: Scene) {
	spawnHelmet(scene, { position: [9, 9, 9] });
	spawnThreeTori(scene);
}

function findSet(world: ReturnType<typeof createTestWorld>): Entity {
	const item = world.queryFirst(InstanceOf('*'));
	const set = item?.targetFor(InstanceOf);

	if (set === undefined) throw new Error('The scene has no instanced set');

	return set;
}

function createInstancedMesh(capacity: number) {
	return new InstancedMesh(new BufferGeometry(), new Material(), capacity);
}

function markUntouched(mesh: InstancedMesh) {
	for (let index = 0; index < mesh.count; index++) mesh.setMatrixAt(index, UNTOUCHED);
}

function untouchedSlotsOf(mesh: InstancedMesh) {
	const matrix = new Matrix4();
	const untouched: number[] = [];

	for (let index = 0; index < mesh.count; index++) {
		mesh.getMatrixAt(index, matrix);
		if (matrix.equals(UNTOUCHED)) untouched.push(index);
	}

	return untouched;
}

/** Reads back what each slot of the mesh holds. */
function slotsOf(mesh: InstancedMesh) {
	const matrix = new Matrix4();
	const position = new Vector3();
	const quaternion = new Quaternion();
	const scale = new Vector3();
	const slots: { position: number[]; scale: number; rotationY: number }[] = [];

	for (let index = 0; index < mesh.count; index++) {
		mesh.getMatrixAt(index, matrix);
		matrix.decompose(position, quaternion, scale);
		slots.push({ position: position.toArray(), scale: scale.x, rotationY: new Euler().setFromQuaternion(quaternion).y });
	}

	return slots;
}
