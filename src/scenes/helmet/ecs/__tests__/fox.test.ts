import { pipeline } from '@/scenes';
import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { IsFox } from '@/scenes/helmet/ecs/traits/state';
import { SCENE_PREPARATION_FRAMES } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { Animation } from '@/shared/ecs/traits/state';
import { advance, createTestWorld, FRAME } from '@/shared/testing';

describe("the fox's clip", () => {
	it('waits while the scene is being prepared, and plays once the scene is shown', () => {
		const world = createTestWorld();
		actions(world).loadScene(SCENE_NAME, spawnHelmetScene);

		const fox = world.queryFirst(IsFox)!;

		// The frames in which the scene is prepared: the clip has not moved on.
		advance(world, SCENE_PREPARATION_FRAMES * FRAME, pipeline);

		expect(fox.get(Animation)?.time).toBe(0);

		advance(world, 0.5, pipeline);

		expect(fox.get(Animation)?.time).toBeCloseTo(0.5, 1);
	});
});
