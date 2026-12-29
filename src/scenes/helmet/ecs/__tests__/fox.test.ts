import { pipeline } from '@/scenes';
import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { IsFox } from '@/scenes/helmet/ecs/traits/state';
import { actions } from '@/shared/ecs/actions';
import { Animation } from '@/shared/ecs/traits/state';
import { advance, createTestWorld } from '@/shared/testing';

describe("the fox's clip", () => {
	it('waits while the scene is being prepared, and plays once the scene is shown', () => {
		const world = createTestWorld();
		const { loadScene, markSceneReady } = actions(world);
		const scene = loadScene(SCENE_NAME, spawnHelmetScene);
		const fox = world.queryFirst(IsFox)!;

		advance(world, 0.5, pipeline);

		expect(fox.get(Animation)?.time).toBe(0);

		markSceneReady(scene);
		advance(world, 0.5, pipeline);

		expect(fox.get(Animation)?.time).toBeCloseTo(0.5, 1);
	});
});
