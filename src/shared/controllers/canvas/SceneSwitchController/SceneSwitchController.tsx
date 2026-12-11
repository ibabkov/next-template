import React, { Suspense } from 'react';

import { selectActiveScene, useAppStore } from '@/shared/stores';
import type { SceneList } from '@/shared/types';

export interface ISceneSwitchControllerProps {
	scenes: SceneList;
}

/** Mounts the controller of the requested scene. The previous scene unmounts at once; the next appears when it is ready. */
export const SceneSwitchController = (props: ISceneSwitchControllerProps) => {
	const { scenes } = props;
	const activeScene = useAppStore(selectActiveScene);
	const SceneController = activeScene ? scenes[activeScene] : undefined;

	return <Suspense fallback={null}>{SceneController && <SceneController key={activeScene} />}</Suspense>;
};
