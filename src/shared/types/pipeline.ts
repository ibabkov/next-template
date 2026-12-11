import type { World } from 'koota';

/** One behaviour: reads the world and writes the result back. */
export type System = (world: World) => void;

/** The stages of a frame, in run order. */
export type StageName = 'time' | 'input' | 'simulation' | 'sync' | 'cleanup';

/** The systems of one stage. `runIf` can skip the whole stage, for example while the app is paused. */
export interface SystemGroup {
	name: StageName;
	systems: System[];
	runIf?: (world: World) => boolean;
}

/** The systems a module adds to the pipeline, by stage. */
export type StageSystems = Partial<Record<StageName, System[]>>;

/** Runs one frame: every stage in order. `delta` is the time since the previous frame, in seconds. */
export type Pipeline = (world: World, delta: number) => void;
