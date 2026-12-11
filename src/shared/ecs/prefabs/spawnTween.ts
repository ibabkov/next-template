import { Group, Tween } from '@tweenjs/tween.js';
import type { Entity, Trait, World } from 'koota';

import { Time, TweenOf, TweenSequence } from '@/shared/ecs/traits/state';
import { cancelTweens } from '@/shared/ecs/utils';
import type { ITweenStep } from '@/shared/types';

const MILLISECONDS = 1000;

/**
 * Starts a tween sequence on a target entity: one step, or several that run one after another.
 * A sequence already running on the target that animates one of the same traits is cancelled first,
 * and the new one starts from the current values, so nothing jumps. The sequence removes itself when it ends.
 */
export function spawnTween(world: World, target: Entity, steps: ITweenStep | ITweenStep[]) {
	const list = Array.isArray(steps) ? steps : [steps];
	const traits = [...new Set(list.map(step => step.trait))];

	cancelTweens(world, target, traits);

	const group = new Group();
	// One set of working values for each trait: every step on that trait moves them on from where the last one left them.
	const values = new Map<Trait, Record<string, number>>(traits.map(trait => [trait, { ...target.get(trait) }]));
	const tweens = list.map(step => {
		const tween = new Tween(values.get(step.trait)!, group)
			.to(step.to, step.duration * MILLISECONDS)
			.delay((step.delay ?? 0) * MILLISECONDS)
			.repeat(step.repeat ?? 0)
			.yoyo(step.yoyo ?? false)
			.onUpdate(current => target.set(step.trait, current));

		return step.easing ? tween.easing(step.easing) : tween;
	});

	tweens.forEach((tween, index) => tweens[index - 1]?.chain(tween));
	tweens[0].start(world.get(Time)!.elapsed * MILLISECONDS);

	return world.spawn(TweenSequence({ group, traits }), TweenOf(target));
}
