import { torusSystem } from '@/scenes/torus/ecs/systems/torusSystem';
import { Clicked } from '@/scenes/torus/ecs/traits/events';
import { AudioRef } from '@/shared/ecs/traits/refs';
import { IsHelmet, IsInstances } from '@/shared/ecs/traits/state';

/** Plays the ring's sound for every click on a ring helmet. A click that comes while it plays starts it again. */
export const playClickSound = torusSystem(world => {
	world.query(Clicked).readEach(() => {
		world.query(IsInstances, IsHelmet, AudioRef).readEach(([audio]) => {
			// A browser keeps sound off until the user has acted on the page. A click is such an act.
			if (audio.context.state === 'suspended') void audio.context.resume();
			if (audio.isPlaying) audio.stop();

			audio.play();
		});
	});
});
