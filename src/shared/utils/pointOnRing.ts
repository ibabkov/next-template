import type { Vector3Tuple } from '@/shared/types';

/** Where the item with the given index sits when `count` items are spread evenly on a level ring around the origin. */
export function pointOnRing(index: number, count: number, radius: number): Vector3Tuple {
	const angle = (index / count) * Math.PI * 2;

	return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}
