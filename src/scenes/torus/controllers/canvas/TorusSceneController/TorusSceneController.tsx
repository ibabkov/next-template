import { SCENE_NAME } from '@/scenes/torus/constants';
import { spawnTorusScene } from '@/scenes/torus/ecs/prefabs';
import { useScene } from '@/shared/hooks';

/** The torus scene: a torus ringed by instanced helmets. */
export const TorusSceneController = () => {
	useScene(SCENE_NAME, spawnTorusScene);

	return null;
};
