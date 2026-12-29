import { trait, type World } from 'koota';

import { actions } from '@/shared/ecs/actions';
import { createPipeline } from '@/shared/ecs/systems/pipeline';
import { sceneSystem } from '@/shared/ecs/systems/sceneSystem';
import { createTestWorld } from '@/shared/testing';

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

	it('runs a scene system only while its scene is loaded and shown', () => {
		const world = createTestWorld();
		const { loadScene, markSceneReady, unloadScene } = actions(world);
		const runPipeline = createPipeline([{ simulation: [testSceneSystem(countTick)] }]);

		world.add(Ticks);
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 0 });

		const scene = loadScene('test', spawnNothing);

		// Loaded, and still being prepared: the scene's systems wait.
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 0 });

		markSceneReady(scene);
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 1 });

		unloadScene(scene);
		runPipeline(world, FRAME);
		expect(world.get(Ticks)).toEqual({ count: 1 });
	});
});

function spawnNothing() {}

function countTick(world: World) {
	world.set(Ticks, ticks => ({ count: ticks.count + 1 }));
}
