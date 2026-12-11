'use client';

import { Canvas } from '@react-three/fiber';
import type { World } from 'koota';
import { WorldProvider } from 'koota/react';
import React, { lazy, Suspense, useEffect, useState } from 'react';

import { MAX_PIXEL_RATIO } from '@/shared/constants';
import {
	EffectsController,
	EnvironmentController,
	FrameloopController,
	InputController,
	SceneSwitchController,
} from '@/shared/controllers/canvas';
import { createAppWorld } from '@/shared/ecs/world';
import { selectActiveScene, useAppStore } from '@/shared/stores';
import type { Pipeline, SceneList, SceneRoutes } from '@/shared/types';
import { createRenderer, isRenderingSupported } from '@/shared/utils';
import { StatusPage } from '@/shared/views/dom';

import { LoadingController } from '../LoadingController';
import { VisibilitySyncController } from '../VisibilitySyncController';

/** The development panel is downloaded in development only: in a production build this import does not exist. */
const DevHudController =
	process.env.NODE_ENV === 'development'
		? lazy(() => import('../DevHudController').then(module => ({ default: module.DevHudController })))
		: null;

export interface IApplicationControllerProps {
	scenes: SceneList;
	/** Where each scene is reached, for the development panel's scene buttons. */
	routes: SceneRoutes;
	pipeline: Pipeline;
	children: React.ReactNode;
}

/**
 * Owns what lives as long as the app: the world, and the canvas while a scene is requested.
 * Both exist in the browser only. One canvas serves every scene, so a scene change never recreates the renderer.
 */
export const ApplicationController = (props: IApplicationControllerProps) => {
	const { scenes, routes, pipeline, children } = props;
	const activeScene = useAppStore(selectActiveScene);
	const [world, setWorld] = useState<World | null>(null);
	const [isSupported, setIsSupported] = useState(true);

	useEffect(() => {
		const world = createAppWorld();

		setWorld(world);
		setIsSupported(isRenderingSupported());

		// Freed one step later, after the controllers below have run their own cleanup against it.
		// eslint-disable-next-line no-restricted-syntax -- the app owns its world
		return () => queueMicrotask(() => world.destroy());
	}, []);

	if (activeScene && !isSupported) {
		return <StatusPage title={'Not supported'} description={'This browser cannot display 3D graphics'} />;
	}

	return (
		<>
			{children}
			<LoadingController />
			{world && (
				<WorldProvider world={world}>
					<VisibilitySyncController />
					{DevHudController && (
						<Suspense fallback={null}>
							<DevHudController routes={routes} />
						</Suspense>
					)}
					{activeScene && (
						<Canvas
							frameloop="demand"
							shadows="percentage"
							dpr={[1, MAX_PIXEL_RATIO]}
							gl={({ canvas }) => createRenderer(canvas as HTMLCanvasElement)}
						>
							<FrameloopController pipeline={pipeline} />
							<InputController />
							<EnvironmentController />
							<EffectsController />
							<SceneSwitchController scenes={scenes} />
						</Canvas>
					)}
				</WorldProvider>
			)}
		</>
	);
};
