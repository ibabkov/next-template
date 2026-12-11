import type { Trait } from 'koota';

import type { Scene } from '@/shared/types';

import { IsInstances } from '../traits/state';

/**
 * The set that one instanced mesh draws. `kind` is the tag of its items, such as IsTorus.
 * Spawn each item with `instanceOf` set to the entity this returns.
 */
export function spawnInstances(scene: Scene, kind: Trait) {
	return scene.spawn(IsInstances, kind);
}
