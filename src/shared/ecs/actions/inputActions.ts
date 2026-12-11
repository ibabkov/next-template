import type { World } from 'koota';

import { ObjectsVisibility, PointerPixels, Viewport } from '@/shared/ecs/traits/input';

export const inputActions = (world: World) => ({
	/** Records where the pointer is on the canvas, in CSS pixels from its top-left corner. */
	setPointer: (x: number, y: number) => {
		world.set(PointerPixels, { x, y, isReported: true });
	},

	/** Records the canvas's size in CSS pixels. */
	setViewport: (width: number, height: number) => {
		world.set(Viewport, { width, height });
	},

	/** Records whether the helmets and tori are asked to be visible. */
	setObjectsVisibility: (areVisible: boolean) => {
		world.set(ObjectsVisibility, { areVisible });
	},
});
