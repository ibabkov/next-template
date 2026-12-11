import type { World } from 'koota';

import { FADE_DURATION, FADE_THROTTLE_FACTOR } from '@/shared/constants';
import { spawnTween } from '@/shared/ecs/prefabs';
import { ObjectsVisibility } from '@/shared/ecs/traits/input';
import { FadeThrottle, Opacity, Time } from '@/shared/ecs/traits/state';
import { requestFrame } from '@/shared/ecs/utils';

/**
 * Fades every helmet and torus in or out when the visibility request changes. The fade starts at once and opens
 * a window of twice its length; a request that arrives while the window is open is dropped.
 */
export function fadeOnVisibilityChange(world: World) {
	const { elapsed } = world.get(Time)!;
	const { areVisible } = world.get(ObjectsVisibility)!;
	const throttle = world.get(FadeThrottle)!;
	const isOpen = throttle.isOpen && elapsed < throttle.closesAt;
	const isRequestNew = areVisible !== throttle.lastRequest;
	const hasStarted = isRequestNew && !isOpen && fadeAll(world, areVisible ? 1 : 0);

	if (hasStarted) {
		world.set(FadeThrottle, { isOpen: true, closesAt: elapsed + FADE_DURATION * FADE_THROTTLE_FACTOR, lastRequest: areVisible });
	} else if (isRequestNew || isOpen !== throttle.isOpen) {
		world.set(FadeThrottle, { ...throttle, isOpen, lastRequest: areVisible });
	}

	// The window is counted in pipeline time, so frames keep coming until it closes.
	if (hasStarted || isOpen) requestFrame(world);
}

/** Starts a fade on everything that is not at the given opacity yet. Tells whether anything had to move. */
function fadeAll(world: World, opacity: number) {
	let hasStarted = false;

	world.query(Opacity).forEach(entity => {
		if (entity.get(Opacity)!.value === opacity) return;

		spawnTween(world, entity, { trait: Opacity, to: { value: opacity }, duration: FADE_DURATION });
		hasStarted = true;
	});

	return hasStarted;
}
