import type { World } from 'koota';

import { FrameDelta } from '@/shared/ecs/traits/input';
import { Time } from '@/shared/ecs/traits/state';

/** Turns the frame's delta into pipeline time. */
export function updateTime(world: World) {
	const { seconds } = world.get(FrameDelta)!;

	world.set(Time, time => ({ delta: seconds, elapsed: time.elapsed + seconds }));
}
