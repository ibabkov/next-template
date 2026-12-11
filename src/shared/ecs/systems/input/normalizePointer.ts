import type { World } from 'koota';
import { MathUtils } from 'three';

import { PointerPixels, Viewport } from '@/shared/ecs/traits/input';
import { Pointer } from '@/shared/ecs/traits/state';

/** Turns the pointer's pixels and the canvas's size into a position from -1 to 1, and notes whether it moved. */
export function normalizePointer(world: World) {
	const pixels = world.get(PointerPixels)!;
	const viewport = world.get(Viewport)!;
	const pointer = world.get(Pointer)!;
	// Until the pointer is first reported it counts as resting at the centre, and a canvas with no size has no positions.
	const isMeasurable = pixels.isReported && viewport.width > 0 && viewport.height > 0;
	const x = isMeasurable ? MathUtils.clamp((pixels.x / viewport.width) * 2 - 1, -1, 1) : pointer.x;
	const y = isMeasurable ? MathUtils.clamp(1 - (pixels.y / viewport.height) * 2, -1, 1) : pointer.y;
	const hasMoved = x !== pointer.x || y !== pointer.y;

	if (hasMoved || pointer.hasMoved) world.set(Pointer, { x, y, hasMoved });
}
