import React from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { SCENE_NAME } from '@/scenes/torus/constants';
import { spawnTorusScene } from '@/scenes/torus/ecs/prefabs';
import { HELMET_MODEL_URL } from '@/shared/constants';
import { useScene } from '@/shared/hooks';

import { HelmetsController } from '../HelmetsController';
import { TorusController } from '../TorusController';

/** The torus scene: a torus ringed by instanced helmets. */
export const TorusSceneController = () => {
	useScene(SCENE_NAME, spawnTorusScene, { assets: [[GLTFLoader, HELMET_MODEL_URL]] });

	return (
		<>
			<TorusController />
			<HelmetsController />
		</>
	);
};
