'use client';

import { useEffect } from 'react';

import { useAppStore } from '@/shared/stores';

export interface ISceneRequestControllerProps {
	scene: string;
}

/** Asks for a scene for as long as it is mounted. A page renders it to say which scene it shows. */
export const SceneRequestController = (props: ISceneRequestControllerProps) => {
	const { scene } = props;
	const requestScene = useAppStore(state => state.requestScene);
	const releaseScene = useAppStore(state => state.releaseScene);

	useEffect(() => {
		requestScene(scene);

		return () => releaseScene(scene);
	}, [scene, requestScene, releaseScene]);

	return null;
};
