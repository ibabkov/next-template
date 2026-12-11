import { createWorld, type World } from 'koota';

import { FrameDelta, FrameRequest, ObjectsVisibility, PointerPixels, Viewport } from '@/shared/ecs/traits/input';
import { FadeThrottle, Pointer, Time } from '@/shared/ecs/traits/state';

/** Creates the world of one app instance. koota allows 16 worlds at a time, so destroy it when the app unmounts. */
export function createAppWorld() {
	return createWorld(FrameDelta, FrameRequest, ObjectsVisibility, PointerPixels, Viewport, FadeThrottle, Pointer, Time);
}

/** Frees a world made by createAppWorld, with everything in it. */
export function destroyAppWorld(world: World) {
	world.destroy();
}

/**
 * The lifetime of one app's world, in the shape of an external store that React can subscribe to:
 * the world is created when the app subscribes, which happens in the browser only, and destroyed when it unsubscribes.
 */
export function createAppWorldLifetime() {
	let world: World | null = null;

	return {
		getWorld: () => world,
		subscribe: (onChange: () => void) => {
			const created = createAppWorld();

			world = created;
			onChange();

			return () => {
				world = null;
				// Freed one step later, after the controllers that used it have run their own cleanup against it.
				queueMicrotask(() => destroyAppWorld(created));
			};
		},
	};
}
