import { createActions } from 'koota';

import { spawnClicked } from '@/scenes/torus/ecs/prefabs';
import { requestFrameAfterEach } from '@/shared/ecs/utils';

/** The torus scene's own actions. */
export const torusActions = createActions(world =>
	requestFrameAfterEach(world, {
		/** Records a click on the ring of helmets, with the slot number the instanced mesh reported, untouched. */
		recordClick: (index: number) => {
			spawnClicked(world, index);
		},
	}),
);
