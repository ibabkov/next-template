import React, { Suspense, useEffect } from 'react';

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
