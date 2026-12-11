import type { SceneStageSystems } from '@/shared/types';

import { simulation } from './ecs/systems/simulation';
import { sync } from './ecs/systems/sync';

export { SCENE_NAME, SCENE_ROUTE } from './constants';

/** The systems this scene adds to the pipeline. Its controller is loaded on demand by scenes/index.ts. */
export const systems: SceneStageSystems = { simulation, sync };
