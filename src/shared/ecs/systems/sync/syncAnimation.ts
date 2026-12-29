import type { World } from 'koota';

import { AnimationRef } from '@/shared/ecs/traits/refs';
import { Animation } from '@/shared/ecs/traits/state';

/** Poses each animated object as its entity's clip stands at the entity's time. A clip the object lacks is skipped. */
export function syncAnimation(world: World) {
	world.query(AnimationRef, Animation).readEach(([player, animation]) => {
		const clip = player?.clips.find(candidate => candidate.name === animation.clip);

		if (!clip) return;

		const action = player.mixer.clipAction(clip);

		if (!action.isRunning()) {
			player.mixer.stopAllAction();
			action.play();
		}

		// The mixer repeats the clip by itself, so the time may run on past the clip's end.
		player.mixer.setTime(animation.time);
	});
}
