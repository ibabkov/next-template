import React from 'react';

import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { foxModel, titleGeometry } from '@/scenes/helmet/resources';
import { useScene } from '@/shared/hooks';
import { helmetGeometry, helmetMaterial, toriMaterial, torusGeometry } from '@/shared/resources';

import { FoxController } from '../FoxController';
import { HelmetController } from '../HelmetController';
import { TitleController } from '../TitleController';
import { ToriController } from '../ToriController';

/** What must be ready before the scene appears. The title and the fox are the scene's own. */
const RESOURCES = [helmetGeometry, helmetMaterial, torusGeometry, toriMaterial, titleGeometry, foxModel];

/** The helmet scene: a helmet ringed by instanced tori. */
export const HelmetSceneController = () => {
	const isLoaded = useScene(SCENE_NAME, spawnHelmetScene, { resources: RESOURCES });

	if (!isLoaded) return null;

	return (
		<>
			<HelmetController />
			<ToriController />
			<TitleController />
			<FoxController />
		</>
	);
};
