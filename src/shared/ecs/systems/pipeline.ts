import type { Pipeline, StageSystems, SystemGroup } from '@/shared/types';

import { FrameDelta } from '../traits/input';
import { time } from './time';

/** The five stages of a frame, in run order, with the systems of shared/. */
const stages: SystemGroup[] = [
	{ name: 'time', systems: time },
	{ name: 'input', systems: [] },
	{ name: 'simulation', systems: [] },
	{ name: 'sync', systems: [] },
	{ name: 'cleanup', systems: [] },
];

/** Builds a pipeline: in each stage the shared systems run first, then those of the given modules. */
export function createPipeline(modules: StageSystems[] = []): Pipeline {
	const groups = stages.map(stage => ({
		...stage,
		systems: [...stage.systems, ...modules.flatMap(module => module[stage.name] ?? [])],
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
