import type { World } from 'koota';

import { Time, TweenSequence } from '@/shared/ecs/traits/state';
import { destroyTween, requestFrame } from '@/shared/ecs/utils';

const MILLISECONDS = 1000;

/** Moves every tween sequence on by pipeline time, and ends the ones that have finished. */
export function advanceTweens(world: World) {
	const now = world.get(Time)!.elapsed * MILLISECONDS;
	let isAnyRunning = false;

	world.query(TweenSequence).forEach(sequence => {
		const { group } = sequence.get(TweenSequence)!;

		group.update(now);

		if (group.allStopped()) destroyTween(sequence);
		else isAnyRunning = true;
	});

	if (isAnyRunning) requestFrame(world);
}
