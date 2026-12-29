import { useThree } from '@react-three/fiber';
import { useQuery } from 'koota/react';
import React, { Suspense, useEffect, useRef } from 'react';

import { Scene } from '@/shared/ecs/traits/state';
import { useRenderer, useResourceManager } from '@/shared/hooks';
import { selectActiveScene, useAppStore } from '@/shared/stores';
import type { SceneList } from '@/shared/types';

export interface ISceneSwitchControllerProps {
	scenes: SceneList;
}

/**
 * Mounts the controller of the requested scene. On a change the previous scene unmounts at once, because each scene
 * has its own Suspense boundary; the next one appears when its code and its files are loaded.
 */
export const SceneSwitchController = (props: ISceneSwitchControllerProps) => {
	const { scenes } = props;
	const activeScene = useAppStore(selectActiveScene);
	const SceneController = activeScene ? scenes[activeScene] : undefined;
	const manager = useResourceManager();
	const requested = useRef<string | null>(null);

	// A scene that is left while it loads never mounts, so it cannot let go of its resources itself.
	useEffect(() => {
		if (!activeScene) return;

		requested.current = activeScene;

		return () => {
			requested.current = null;
			// One step later, and only if the scene is not requested again by then, as it is in React's StrictMode.
			queueMicrotask(() => {
				if (requested.current !== activeScene) manager.release(activeScene);
			});
		};
	}, [activeScene, manager]);

	if (!activeScene || !SceneController) return null;

	return (
		<Suspense key={activeScene} fallback={null}>
			<SceneController />
			<SceneReadyMark scene={activeScene} />
		</Suspense>
	);
};

/**
 * Records the scene as ready, which takes the loader screen away, once the scene is loaded and the renderer has
 * prepared its objects for drawing: compiled their shaders and uploaded what they need. Without that wait the scene
 * would be shown a few frames early, with its objects appearing one after another.
 */
const SceneReadyMark = (props: { scene: string }) => {
	const { scene } = props;
	const markSceneReady = useAppStore(state => state.markSceneReady);
	const isLoaded = useQuery(Scene).some(entity => entity.get(Scene)?.name === scene);
	const renderer = useRenderer();
	const sceneGraph = useThree(state => state.scene);
	const camera = useThree(state => state.camera);

	useEffect(() => {
		if (!isLoaded) return;

		let isCurrent = true;
		// A renderer without this step, such as the one of the tests, has nothing to prepare.
		const prepared = renderer.compileAsync?.(sceneGraph, camera) ?? Promise.resolve();

		// A failure to prepare must not keep the loader up for ever: the scene is shown as it is.
		void prepared
			.catch(() => {})
			.then(() => {
				if (isCurrent) markSceneReady(scene);
			});

		return () => {
			isCurrent = false;
			markSceneReady(null);
		};
	}, [isLoaded, scene, renderer, sceneGraph, camera, markSceneReady]);

	return null;
};
