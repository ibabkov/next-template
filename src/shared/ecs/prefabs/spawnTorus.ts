import { IsTorus } from '@/shared/ecs/traits/state';
import type { Scene } from '@/shared/types';

import { type IObjectOptions, objectTraits } from './objectTraits';

/** A torus that turns with the pointer: at the origin and at full size unless the options say otherwise. */
export function spawnTorus(scene: Scene, options?: IObjectOptions) {
	return scene.spawn(IsTorus, ...objectTraits(options));
}
