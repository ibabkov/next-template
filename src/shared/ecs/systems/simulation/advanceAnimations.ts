import type { World } from 'koota';

import { Animation, Time } from '@/shared/ecs/traits/state';
import { isInReadyScene, requestFrame } from '@/shared/ecs/utils';

/**
 * Moves every playing clip on by the length of the frame, and keeps frames coming for as long as one plays.
 * A clip of a scene that is not shown yet waits, so it starts when the scene appears.
 */
export function advanceAnimations(world: World) {
	const { delta } = world.get(Time)!;
	const playing = world.query(Animation);

	playing.updateEach(
		([animation], entity) => {
			if (isInReadyScene(entity)) animation.time += delta;
		},
		{ changeDetection: 'always' },
	);

	if (playing.length > 0) requestFrame(world);
}
