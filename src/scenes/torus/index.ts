import { simulation } from '@/scenes/torus/ecs/systems/simulation';
import { sync } from '@/scenes/torus/ecs/systems/sync';
import type { SceneStageSystems } from '@/shared/types';

export { SCENE_NAME, SCENE_ROUTE } from '@/scenes/torus/constants';

/** The systems this scene adds to the pipeline. Its controller is loaded on demand by scenes/index.ts. */
export const systems: SceneStageSystems = { simulation, sync };
