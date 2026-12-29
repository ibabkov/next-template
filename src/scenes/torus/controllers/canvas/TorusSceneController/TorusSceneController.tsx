import React from 'react';

import { SCENE_NAME } from '@/scenes/torus/constants';
import { spawnTorusScene } from '@/scenes/torus/ecs/prefabs';
import { centreMaterial } from '@/scenes/torus/resources';
import { useScene } from '@/shared/hooks';
import { helmetGeometry, helmetsMaterial, torusGeometry } from '@/shared/resources';

import { HelmetsController } from '../HelmetsController';
import { TorusController } from '../TorusController';

/** What must be ready before the scene appears. The centre material is the scene's own. */
const RESOURCES = [torusGeometry, centreMaterial, helmetGeometry, helmetsMaterial];

/** The torus scene: a torus ringed by instanced helmets. */
export const TorusSceneController = () => {
	const isLoaded = useScene(SCENE_NAME, spawnTorusScene, { resources: RESOURCES });

	if (!isLoaded) return null;

	return (
		<>
			<TorusController />
			<HelmetsController />
		</>
	);
};
