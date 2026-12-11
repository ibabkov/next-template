import type { World } from 'koota';

import { FrameRequest } from '@/shared/ecs/traits/input';

/** Asks for one more frame. Every action does, and so does a system for as long as it has work left. */
export function requestFrame(world: World) {
	world.set(FrameRequest, request => ({ count: request.count + 1 }));
}
