import { SCENE_NAME } from '@/scenes/helmet/constants';
import { spawnHelmetScene } from '@/scenes/helmet/ecs/prefabs';
import { useScene } from '@/shared/hooks';

/** The helmet scene: a helmet ringed by instanced tori. */
export const HelmetSceneController = () => {
	useScene(SCENE_NAME, spawnHelmetScene);

	return null;
};
