import React from 'react';

import { MAX_ROTATION_X, MAX_ROTATION_Y } from '@/shared/constants';
import { FrameloopController } from '@/shared/controllers/canvas';
import { actions } from '@/shared/ecs/actions';
import { spawnTorus } from '@/shared/ecs/prefabs';
import { runPipeline } from '@/shared/ecs/systems/pipeline';
import { FollowsPointer, Rotation } from '@/shared/ecs/traits/state';
import { createTestWorld, movePointer, renderInCanvas } from '@/shared/testing';

import { InputController } from '..';

const FRAME = 1 / 60;
/** The size the test renderer gives its canvas. */
const WIDTH = 1280;
const HEIGHT = 800;

describe('InputController', () => {
	it('turns what follows the pointer when the pointer moves over the canvas', async () => {
		const world = createTestWorld();
		const renderer = await renderInCanvas(
			world,
			<>
				<FrameloopController pipeline={runPipeline} />
				<InputController />
			</>,
		);

		actions(world).loadScene('test', spawnTorus);
		await movePointer(renderer.canvas, WIDTH, HEIGHT);
		await renderer.advanceFrames(1, FRAME);

		const rotation = world.queryFirst(FollowsPointer, Rotation)?.get(Rotation);

		expect(rotation?.x).toBeCloseTo(MAX_ROTATION_X);
		expect(rotation?.y).toBeCloseTo(MAX_ROTATION_Y);
	});

	it('stops listening when it unmounts', async () => {
		const world = createTestWorld();
		const renderer = await renderInCanvas(
			world,
			<>
				<FrameloopController pipeline={runPipeline} />
				<InputController />
			</>,
		);

		actions(world).loadScene('test', spawnTorus);
		await renderer.update(<FrameloopController pipeline={runPipeline} />);
		await movePointer(renderer.canvas, WIDTH, HEIGHT);
		await renderer.advanceFrames(1, FRAME);

		expect(world.queryFirst(FollowsPointer, Rotation)?.get(Rotation)?.y).toBeCloseTo(0);
	});
});
