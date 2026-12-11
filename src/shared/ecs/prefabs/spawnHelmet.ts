import { IsHelmet } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';

import { type IObjectOptions, objectTraits } from './objectTraits';

/** A helmet that turns with the pointer: at the origin and at full size unless the options say otherwise. */
export function spawnHelmet(scene: Scene, options?: IObjectOptions) {
	return scene.spawn(IsHelmet, ...objectTraits(options));
}
