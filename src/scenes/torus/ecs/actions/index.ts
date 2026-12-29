import { createActions } from 'koota';

import { spawnClicked } from '@/scenes/torus/ecs/prefabs';
import { Palette } from '@/scenes/torus/ecs/traits/input';
import { requestFrameAfterEach } from '@/shared/ecs/utils';

/** The torus scene's own actions. */
export const torusActions = createActions(world =>
	requestFrameAfterEach(world, {
		/** Records a click on the ring of helmets, with the slot number the instanced mesh reported, untouched. */
		recordClick: (index: number) => {
			spawnClicked(world, index);
		},
		/** Records the tints of the palette file, once it is loaded. */
		setPalette: (colors: string[]) => {
			if (world.has(Palette)) world.set(Palette, { colors });
			else world.add(Palette({ colors }));
		},
	}),
);
