const previousCounts: Record<string, Record<string, number>> = {};

/**
 * Development aid. Compares what is left behind when a scene unloads with what was left the last time it unloaded,
 * and returns a warning for anything that grew: a leak that the scene's own cleanup missed.
 */
export function reportLeaks(scene: string, counts: Record<string, number>) {
	const before = previousCounts[scene];

	previousCounts[scene] = counts;

	if (!before) return [];

	return Object.entries(counts)
		.filter(([kind, count]) => count > before[kind])
		.map(([kind, count]) => `Scene "${scene}" left ${count - before[kind]} more ${kind} behind than on its previous unload.`);
}
