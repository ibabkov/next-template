import { trait, type World } from 'koota';

import { SCENE_PREPARATION_FRAMES } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { createPipeline } from '@/shared/ecs/systems/pipeline';
import { sceneSystem } from '@/shared/ecs/systems/sceneSystem';
import { FrameRequest } from '@/shared/ecs/traits/input';
import { createTestWorld, showScenes } from '@/shared/testing';

const FRAME = 1 / 60;
const Ticks = trait({ count: 0 });
const testSceneSystem = sceneSystem('test');

describe('scenes', () => {
	it('leaves the world as it was once a scene is unloaded', () => {
		const world = createTestWorld();
		const { loadScene, unloadScene } = actions(world);
		const entitiesBefore = world.entities.length;

		const scene = loadScene('test', spawnNothing);

		expect(world.entities.length).toBeGreaterThan(entitiesBefore);

		unloadScene(scene);

		expect(world.entities.length).toBe(entitiesBefore);
	});

	it('shows a loaded scene after the frames it is prepared for, and runs its systems only from then on', () => {
		const world = createTestWorld();
		const { loadScene, unloadScene } = actions(world);
		const runPipeline = createPipeline([{ simulation: [testSceneSystem(countTick)] }]);

		world.add(Ticks);
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 0 });

		const scene = loadScene('test', spawnNothing);

		// Loaded, and still being prepared: the scene's systems wait.
		for (let frame = 0; frame < SCENE_PREPARATION_FRAMES; frame++) runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 0 });

		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 1 });

		unloadScene(scene);
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 1 });
	});

	it('keeps frames coming while a scene is being prepared, and no longer', () => {
		const world = createTestWorld();
		const runPipeline = createPipeline();

		actions(world).loadScene('test', spawnNothing);

		const requestsWhilePreparing = framesRequestedBy(world, () => runPipeline(world, FRAME));

		showScenes(world, runPipeline);

		expect(requestsWhilePreparing).toBeGreaterThan(0);
		expect(framesRequestedBy(world, () => runPipeline(world, FRAME))).toBe(0);
	});
});

function spawnNothing() {}

/** How many frames the world asked for while the given step ran. */
function framesRequestedBy(world: World, step: () => void) {
	const before = world.get(FrameRequest)!.count;

	step();

	return world.get(FrameRequest)!.count - before;
}

function countTick(world: World) {
	world.set(Ticks, ticks => ({ count: ticks.count + 1 }));
}
