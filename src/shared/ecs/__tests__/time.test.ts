import { runPipeline } from '@/shared/ecs/systems/pipeline';
import { Time } from '@/shared/ecs/traits/state';
import { createTestWorld } from '@/shared/testing';

const FRAME = 1 / 60;

describe('pipeline time', () => {
	it('advances by the delta of each frame', () => {
		const world = createTestWorld();

		runPipeline(world, FRAME);
		runPipeline(world, FRAME);

		expect(world.get(Time)).toEqual({ delta: FRAME, elapsed: 2 * FRAME });
	});
});
