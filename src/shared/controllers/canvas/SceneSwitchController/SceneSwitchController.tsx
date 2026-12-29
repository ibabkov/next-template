import React, { Suspense, useEffect, useRef } from 'react';

import { useResourceManager } from '@/shared/hooks';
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

/** Mounts together with the scene beside it, so the scene is recorded as ready exactly while it is on screen. */
const SceneReadyMark = (props: { scene: string }) => {
	const { scene } = props;
	const markSceneReady = useAppStore(state => state.markSceneReady);

	useEffect(() => {
		markSceneReady(scene);

		return () => markSceneReady(null);
	}, [scene, markSceneReady]);

	return null;
};
