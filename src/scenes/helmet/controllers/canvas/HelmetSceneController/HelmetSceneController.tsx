import React from 'react';

import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { useScene } from '@/shared/hooks';
import { helmetGeometry, helmetMaterial, toriMaterial, torusGeometry } from '@/shared/resources';

import { HelmetController } from '../HelmetController';
import { ToriController } from '../ToriController';

/** What must be ready before the scene appears. */
const RESOURCES = [helmetGeometry, helmetMaterial, torusGeometry, toriMaterial];

/** The helmet scene: a helmet ringed by instanced tori. */
export const HelmetSceneController = () => {
	const isLoaded = useScene(SCENE_NAME, spawnHelmetScene, { resources: RESOURCES });

	if (!isLoaded) return null;

	return (
		<>
			<HelmetController />
			<ToriController />
		</>
	);
};
