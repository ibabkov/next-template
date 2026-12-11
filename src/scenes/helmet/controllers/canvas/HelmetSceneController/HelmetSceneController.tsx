import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { HELMET_MODEL_URL } from '@/shared/constants';
import { useScene } from '@/shared/hooks';

/** The helmet scene: a helmet ringed by instanced tori. */
export const HelmetSceneController = () => {
	useScene(SCENE_NAME, spawnHelmetScene, { assets: [[GLTFLoader, HELMET_MODEL_URL]] });

	return null;
};
