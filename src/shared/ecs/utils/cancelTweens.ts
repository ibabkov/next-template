import type { Entity, Trait, World } from 'koota';

import { TweenOf, TweenSequence } from '@/shared/ecs/traits/state';

import { destroyTween } from './destroyTween';

/** Ends every sequence on the target that animates one of the given traits, so that a new sequence can take them over. */
export function cancelTweens(world: World, target: Entity, traits: Trait[]) {
	world.query(TweenSequence).forEach(sequence => {
		const isOnTarget = sequence.targetFor(TweenOf) === target;

		if (isOnTarget && sequence.get(TweenSequence)!.traits.some(trait => traits.includes(trait))) destroyTween(sequence);
	});
}
