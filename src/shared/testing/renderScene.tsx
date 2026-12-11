import type { World } from 'koota';
import React, { type ComponentType } from 'react';

import { FrameloopController } from '@/shared/controllers/canvas';
import { isSceneLoaded } from '@/shared/ecs/utils';
import type { Pipeline } from '@/shared/types';

import { renderInCanvas } from './renderInCanvas';
import { waitUntil } from './waitUntil';

/** Renders a scene with the pipeline running, as the app does, and waits until the scene is loaded. */
export async function renderScene(world: World, name: string, SceneController: ComponentType, pipeline: Pipeline) {
	const renderer = await renderInCanvas(
		world,
		<>
			<FrameloopController pipeline={pipeline} />
			<SceneController />
		</>,
	);

	await waitUntil(() => isSceneLoaded(world, name));

	return renderer;
}
