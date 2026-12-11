import type { SceneStageSystems } from '@/shared/types';

export { SCENE_NAME } from './constants';

/** The systems this scene adds to the pipeline. Its controller is loaded on demand by scenes/index.ts. */
export const systems: SceneStageSystems = {};
