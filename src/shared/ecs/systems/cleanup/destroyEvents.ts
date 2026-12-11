import type { World } from 'koota';

import { IsEvent } from '@/shared/ecs/traits/events';
import { requestFrame } from '@/shared/ecs/utils';

/** Destroys the events of this frame, which every earlier stage has had its chance to read. */
export function destroyEvents(world: World) {
	const events = world.query(IsEvent);

	events.forEach(event => event.destroy());

	// What the events set off is drawn in a frame of its own.
	if (events.length > 0) requestFrame(world);
}
