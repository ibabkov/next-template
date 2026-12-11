interface IUnload {
	counts: Record<string, number>;
	/** The kinds whose count had grown at that unload. */
	grown: string[];
}

const previousUnloads: Record<string, IUnload> = {};

/**
 * Development aid. Compares what is left behind when a scene unloads with what was left the last time it unloaded,
 * and returns a warning for what looks like a leak that the scene's own cleanup missed.
 *
 * Counts of the world and of the scene graph are exact, so any growth is reported. GPU counts also grow, once,
 * when something shared is uploaded for the first time, so they are reported only when they grow at two unloads in a row.
 */
export function reportLeaks(scene: string, exact: Record<string, number>, gpu: Record<string, number>) {
	const counts = { ...exact, ...gpu };
	const before = previousUnloads[scene];
	const grown = before ? Object.keys(counts).filter(kind => counts[kind] > before.counts[kind]) : [];

	previousUnloads[scene] = { counts, grown };

	if (!before) return [];

	return grown
		.filter(kind => kind in exact || before.grown.includes(kind))
		.map(kind => `Scene "${scene}" left ${counts[kind] - before.counts[kind]} more ${kind} behind than on its previous unload.`);
}
