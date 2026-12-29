'use client';

import { Canvas } from '@react-three/fiber';
import { WorldProvider } from 'koota/react';
import React, { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { MAX_PIXEL_RATIO } from '@/shared/constants';
import {
	EffectsController,
	EnvironmentController,
	FrameloopController,
	InputController,
	SceneSwitchController,
} from '@/shared/controllers/canvas';
import { createAppWorldLifetime } from '@/shared/ecs/world';
import { ResourceManagerContext } from '@/shared/hooks';
import { selectActiveScene, useAppStore } from '@/shared/stores';
import type { Pipeline, SceneList, SceneRoutes } from '@/shared/types';
import { createRenderer, createResourceManager, isRenderingSupported } from '@/shared/utils';
import { StatusPage } from '@/shared/views/dom';

import { LoadingController } from '../LoadingController';
import { VisibilitySyncController } from '../VisibilitySyncController';

/** The development tools are downloaded in development only: in a production build these imports do not exist. */
const isDevelopment = process.env.NODE_ENV === 'development';
const DevHudController = isDevelopment
	? lazy(() => import('../DevHudController').then(module => ({ default: module.DevHudController })))
	: null;
const PerfController = isDevelopment
	? lazy(() => import('@/shared/controllers/canvas/PerfController').then(module => ({ default: module.PerfController })))
	: null;

const getNoWorld = () => null;
const assumeSupported = () => true;
const subscribeToNothing = () => () => {};

export interface IApplicationControllerProps {
	scenes: SceneList;
	/** Where each scene is reached, for the development panel's scene buttons. */
	routes: SceneRoutes;
	pipeline: Pipeline;
	children: React.ReactNode;
}

/**
 * Owns what lives as long as the app: the world, the resource manager, and the canvas while a scene is requested.
 * Both exist in the browser only. One canvas serves every scene, so a scene change never recreates the renderer.
 */
export const ApplicationController = (props: IApplicationControllerProps) => {
	const { scenes, routes, pipeline, children } = props;
	const activeScene = useAppStore(selectActiveScene);
	const [worldLifetime] = useState(createAppWorldLifetime);
	const [resourceManager] = useState(createResourceManager);
	const isMounted = useRef(false);

	// Everything loaded is freed with the app: one step after it unmounts, unless it has mounted again by then,
	// as it does in React's StrictMode.
	useEffect(() => {
		isMounted.current = true;

		return () => {
			isMounted.current = false;
			queueMicrotask(() => {
				if (!isMounted.current) resourceManager.dispose();
			});
		};
	}, [resourceManager]);
	// Both are facts of the browser, so React reads them as external stores: on the server there is no world yet,
	// and rendering counts as supported until the browser says otherwise.
	const world = useSyncExternalStore(worldLifetime.subscribe, worldLifetime.getWorld, getNoWorld);
	const isSupported = useSyncExternalStore(subscribeToNothing, isRenderingSupported, assumeSupported);

	if (activeScene && !isSupported) {
		return <StatusPage title={'Not supported'} description={'This browser cannot display 3D graphics'} />;
	}

	return (
		<>
			{children}
			{world && (
				<WorldProvider world={world}>
					<ResourceManagerContext value={resourceManager}>
						<LoadingController />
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
								{PerfController && (
									<Suspense fallback={null}>
										<PerfController />
									</Suspense>
								)}
							</Canvas>
						)}
					</ResourceManagerContext>
				</WorldProvider>
			)}
		</>
	);
};
