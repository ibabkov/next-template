import type { World } from 'koota';

import { SCENE_PREPARATION_FRAMES } from '@/shared/constants';
import type { Pipeline } from '@/shared/types';

import { advance, FRAME } from './advance';

/** Runs the frames a loaded scene is prepared for, so that it is shown and its systems run. */
export function showScenes(world: World, pipeline?: Pipeline) {
	advance(world, (SCENE_PREPARATION_FRAMES + 1) * FRAME, pipeline);
}
