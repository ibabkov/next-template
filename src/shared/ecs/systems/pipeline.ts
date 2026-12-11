import type { Pipeline, SceneStageSystems, SystemGroup } from '@/shared/types';

import { FrameDelta } from '../traits/input';
import { cleanup } from './cleanup';
import { input } from './input';
import { simulation } from './simulation';
import { sync } from './sync';
import { time } from './time';

/** The five stages of a frame, in run order, with the systems of shared/. */
const stages: SystemGroup[] = [
	{ name: 'time', systems: time },
	{ name: 'input', systems: input },
	{ name: 'simulation', systems: simulation },
	{ name: 'sync', systems: sync },
	{ name: 'cleanup', systems: cleanup },
];

/** Builds a pipeline: in each stage the shared systems run first, then those of each scene. */
export function createPipeline(scenes: SceneStageSystems[] = []): Pipeline {
	const groups = stages.map(stage => ({
		...stage,
		systems: [...stage.systems, ...scenes.flatMap(scene => scene[stage.name] ?? [])],
	}));

	return (world, delta) => {
		world.set(FrameDelta, { seconds: delta });

		for (const group of groups) {
			if (group.runIf && !group.runIf(world)) continue;
			for (const system of group.systems) system(world);
		}
	};
}

/** The pipeline of shared/ alone. */
export const runPipeline = createPipeline();
