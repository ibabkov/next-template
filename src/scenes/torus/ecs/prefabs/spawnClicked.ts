import type { World } from 'koota';

import { Clicked } from '@/scenes/torus/ecs/traits/events';
import { IsEvent } from '@/shared/ecs/traits/events';

/** The event of a click on the ring of helmets, in the slot the instanced mesh reported. */
export function spawnClicked(world: World, index: number) {
	return world.spawn(IsEvent, Clicked({ index }));
}
