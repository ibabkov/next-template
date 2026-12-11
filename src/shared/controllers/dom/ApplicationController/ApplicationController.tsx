'use client';

import { Canvas } from '@react-three/fiber';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { useEffect, useState } from 'react';

import { MAX_PIXEL_RATIO } from '@/shared/constants';
import { FrameloopController } from '@/shared/controllers/canvas';
import { createAppWorld } from '@/shared/ecs/world';
import type { Pipeline } from '@/shared/types';
import { createRenderer, isRenderingSupported } from '@/shared/utils';
import { StatusPage } from '@/shared/views/dom';

export interface IApplicationControllerProps {
	pipeline: Pipeline;
	children: React.ReactNode;
}

/** Owns what lives as long as the app: the world and the canvas. Both exist in the browser only. */
export const ApplicationController = (props: IApplicationControllerProps) => {
	const { pipeline, children } = props;
	const [world, setWorld] = useState<World | null>(null);
	const [isSupported, setIsSupported] = useState(true);

	useEffect(() => {
		if (!isRenderingSupported()) {
			setIsSupported(false);

			return;
		}

		const world = createAppWorld();

		setWorld(world);

		// Freed one step later, after the controllers below have run their own cleanup against it.
		// eslint-disable-next-line no-restricted-syntax -- the app owns its world
		return () => queueMicrotask(() => world.destroy());
	}, []);

	if (!isSupported) return <StatusPage title={'Not supported'} description={'This browser cannot display 3D graphics'} />;

	return (
		<>
			{children}
			{world && (
				<WorldProvider world={world}>
					<Canvas frameloop="demand" dpr={[1, MAX_PIXEL_RATIO]} gl={({ canvas }) => createRenderer(canvas as HTMLCanvasElement)}>
						<FrameloopController pipeline={pipeline} />
					</Canvas>
				</WorldProvider>
			)}
		</>
	);
};
