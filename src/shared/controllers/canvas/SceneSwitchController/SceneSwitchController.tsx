import React, { Suspense, useEffect, useRef } from 'react';

import { useResourceManager } from '@/shared/hooks';
import { selectActiveScene, selectSceneAttempt, useAppStore } from '@/shared/stores';
import type { SceneList } from '@/shared/types';

import { SceneLoadBoundary } from './SceneLoadBoundary';

export interface ISceneSwitchControllerProps {
	scenes: SceneList;
}

/**
 * Mounts the controller of the requested scene. On a change the previous scene unmounts at once, because each scene
 * has its own Suspense boundary; the next one appears when its code and its files are loaded.
 * A scene whose file cannot be loaded is recorded as failed, and mounted afresh when it is tried again.
 */
export const SceneSwitchController = (props: ISceneSwitchControllerProps) => {
	const { scenes } = props;
	const activeScene = useAppStore(selectActiveScene);
	const attempt = useAppStore(selectSceneAttempt);
	const failScene = useAppStore(state => state.failScene);
	const SceneController = activeScene ? scenes[activeScene] : undefined;
	const manager = useResourceManager();
	const requested = useRef<string | null>(null);

	// A scene that is left while it loads never mounts, so it cannot let go of its resources itself.
	useEffect(() => {
		if (!activeScene) return;

		const request = `${activeScene} ${attempt}`;

		requested.current = request;

		return () => {
			requested.current = null;
			// One step later, and only if the scene is not requested again by then, as it is in React's StrictMode.
			queueMicrotask(() => {
				if (requested.current !== request) manager.release(activeScene);
			});
		};
	}, [activeScene, attempt, manager]);

	if (!activeScene || !SceneController) return null;

	// A failed scene lets go of what it asked for at once. That forgets the file that failed, so a new try loads it again.
	const fail = () => {
		manager.release(activeScene);
		failScene(activeScene);
	};

	return (
		<SceneLoadBoundary key={`${activeScene} ${attempt}`} onFail={fail}>
			<Suspense fallback={null}>
				<SceneController />
			</Suspense>
		</SceneLoadBoundary>
	);
};
