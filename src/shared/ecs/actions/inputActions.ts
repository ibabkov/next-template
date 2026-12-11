import type { World } from 'koota';

import { PointerPixels, Viewport } from '../traits/input';

export const inputActions = (world: World) => ({
	/** Records where the pointer is on the canvas, in CSS pixels from its top-left corner. */
	setPointer: (x: number, y: number) => {
		world.set(PointerPixels, { x, y, isReported: true });
	},

	/** Records the canvas's size in CSS pixels. */
	setViewport: (width: number, height: number) => {
		world.set(Viewport, { width, height });
	},
});
