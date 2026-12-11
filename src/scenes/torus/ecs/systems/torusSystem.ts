import { SCENE_NAME } from '@/scenes/torus/constants';
import { sceneSystem } from '@/shared/ecs/systems/sceneSystem';

/** Wraps a system so that it runs only while the torus scene is loaded. */
export const torusSystem = sceneSystem(SCENE_NAME);
