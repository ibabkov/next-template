import { MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnTorus } from '@/shared/ecs/prefabs';
import { runPipeline } from '@/shared/ecs/systems/pipeline';
import { FollowsPointer, Rotation } from '@/shared/ecs/traits/state';
import { createTestWorld } from '@/shared/testing';
import type { Scene } from '@/shared/types';

const FRAME = 1 / 60;
const WIDTH = 800;
const HEIGHT = 600;

describe('pointer rotation', () => {
	it('turns everything that follows the pointer about the vertical axis as the pointer moves sideways', () => {
		const world = createTestWorld();
		const { loadScene, setViewport, setPointer } = actions(world);

		loadScene('test', spawnHelmetAndTorus);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([
			{ x: expect.closeTo(0), y: expect.closeTo(MAX_ROTATION_Y), z: 0 },
			{ x: expect.closeTo(0), y: expect.closeTo(MAX_ROTATION_Y), z: 0 },
		]);

		setPointer(0, HEIGHT / 2);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([
			{ x: expect.closeTo(0), y: expect.closeTo(-MAX_ROTATION_Y), z: 0 },
			{ x: expect.closeTo(0), y: expect.closeTo(-MAX_ROTATION_Y), z: 0 },
		]);
	});

	it('tilts a follower up when the pointer is at the top and down when it is at the bottom', () => {
		const world = createTestWorld();
		const { loadScene, setViewport, setPointer } = actions(world);

		loadScene('test', spawnHelmet);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH / 2, 0);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(-MAX_ROTATION_X), y: expect.closeTo(0), z: 0 }]);

		setPointer(WIDTH / 2, HEIGHT);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(MAX_ROTATION_X), y: expect.closeTo(0), z: 0 }]);
	});

	it('leaves a follower facing forward until the pointer is first reported', () => {
		const world = createTestWorld();
		const { loadScene, setViewport } = actions(world);

		loadScene('test', spawnHelmet);
		setViewport(WIDTH, HEIGHT);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(0), y: expect.closeTo(0), z: 0 }]);
	});

	it('holds the last rotation while the pointer is still', () => {
		const world = createTestWorld();
		const { loadScene, setViewport, setPointer } = actions(world);

		loadScene('test', spawnHelmet);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);
		runPipeline(world, FRAME);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(0), y: expect.closeTo(MAX_ROTATION_Y), z: 0 }]);
	});

	it('turns an entity that starts to follow while the pointer is still', () => {
		const world = createTestWorld();
		const { loadScene, setViewport, setPointer } = actions(world);

		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH, HEIGHT / 2);
		runPipeline(world, FRAME);
		runPipeline(world, FRAME);
		loadScene('test', spawnTorus);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(0), y: expect.closeTo(MAX_ROTATION_Y), z: 0 }]);
	});

	it('measures the pointer against the canvas, so a resize turns the followers', () => {
		const world = createTestWorld();
		const { loadScene, setViewport, setPointer } = actions(world);

		loadScene('test', spawnHelmet);
		setViewport(WIDTH, HEIGHT);
		setPointer(WIDTH / 2, HEIGHT / 2);
		runPipeline(world, FRAME);
		// The pointer has not moved, but it is now on the right edge of a canvas half as wide.
		setViewport(WIDTH / 2, HEIGHT);
		runPipeline(world, FRAME);

		expect(rotationsOf(world)).toEqual([{ x: expect.closeTo(0), y: expect.closeTo(MAX_ROTATION_Y), z: 0 }]);
	});
});

function spawnHelmetAndTorus(scene: Scene) {
	spawnHelmet(scene);
	spawnTorus(scene);
}

function rotationsOf(world: ReturnType<typeof createTestWorld>) {
	const rotations: { x: number; y: number; z: number }[] = [];

	world.query(FollowsPointer, Rotation).readEach(([rotation]) => rotations.push({ ...rotation }));

	return rotations;
}
