import type { World } from 'koota';

import { runPipeline } from '@/shared/ecs/systems/pipeline';
import type { Pipeline } from '@/shared/types';

/** The length of one test frame, in seconds. */
export const FRAME = 1 / 60;

/** Runs the pipeline frame by frame for the given number of seconds. Without a pipeline, the shared one runs. */
export function advance(world: World, seconds: number, pipeline: Pipeline = runPipeline) {
	for (let frame = 0; frame < Math.round(seconds / FRAME); frame++) pipeline(world, FRAME);
}
