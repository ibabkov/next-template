import type { World } from 'koota';
import React, { type ComponentType } from 'react';

import { SCENE_PREPARATION_FRAMES } from '@/shared/constants';
import { FrameloopController } from '@/shared/controllers/canvas';
import { isSceneLoaded } from '@/shared/ecs/utils';
import type { Pipeline } from '@/shared/types';

import { FRAME } from './advance';
import { renderInCanvas } from './renderInCanvas';
import { waitUntil } from './waitUntil';

/** Renders a scene with the pipeline running, as the app does, and waits until the scene is loaded and shown. */
export async function renderScene(world: World, name: string, SceneController: ComponentType, pipeline: Pipeline) {
	const renderer = await renderInCanvas(
		world,
		<>
			<FrameloopController pipeline={pipeline} />
			<SceneController />
		</>,
	);

	await waitUntil(() => isSceneLoaded(world, name));
	await renderer.advanceFrames(SCENE_PREPARATION_FRAMES + 1, FRAME);

	return renderer;
}
