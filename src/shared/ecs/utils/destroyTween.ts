import type { Entity } from 'koota';

import { TweenSequence } from '@/shared/ecs/traits/state';

/**
 * Ends a tween sequence: its tweens are stopped and its group emptied before its entity is destroyed,
 * because koota keeps an object-holding trait's value in the freed slot until another entity takes it.
 */
export function destroyTween(sequence: Entity) {
	const { group } = sequence.get(TweenSequence)!;

	for (const tween of group.getAll()) tween.stop();

	group.removeAll();
	sequence.destroy();
}
