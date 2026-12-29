import React from 'react';

import { SCENE_NAME } from '@/scenes/torus/constants';
import { spawnTorusScene } from '@/scenes/torus/ecs/prefabs';
import { centreMaterial, clickSound, palette, screenTexture } from '@/scenes/torus/resources';
import { useScene } from '@/shared/hooks';
import { helmetGeometry, helmetsMaterial, torusGeometry } from '@/shared/resources';

import { HelmetsController } from '../HelmetsController';
import { PaletteSyncController } from '../PaletteSyncController';
import { ScreenController } from '../ScreenController';
import { TorusController } from '../TorusController';

/** What must be ready before the scene appears. The centre material, the palette, the click sound and the film are the scene's own. */
const RESOURCES = [torusGeometry, centreMaterial, helmetGeometry, helmetsMaterial, palette, clickSound, screenTexture];

/** The torus scene: a torus ringed by instanced helmets. */
export const TorusSceneController = () => {
	const isLoaded = useScene(SCENE_NAME, spawnTorusScene, { resources: RESOURCES });

	if (!isLoaded) return null;

	return (
		<>
			<TorusController />
			<HelmetsController />
			<PaletteSyncController />
			<ScreenController />
		</>
	);
};
