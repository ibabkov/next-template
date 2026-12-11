import type { ConfigurableTrait, Entity } from 'koota';

import { FollowsPointer, InstanceOf, Opacity, Position, Rotation, Scale } from '@/shared/ecs/traits/state';
import type { Vector3Tuple } from '@/shared/types';

export interface IObjectOptions {
	position?: Vector3Tuple;
	/** One factor for all three axes. */
	scale?: number;
	/** The instanced set that draws the entity. Without it the entity is drawn by a mesh of its own. */
	instanceOf?: Entity;
	/** The entity's slot in that set's mesh. */
	index?: number;
}

/** What every helmet and torus is made of, whether a mesh of its own draws it or a slot of an instanced set. */
export function objectTraits(options: IObjectOptions = {}): ConfigurableTrait[] {
	const { position = [0, 0, 0], scale = 1, instanceOf, index = 0 } = options;
	const [x, y, z] = position;
	const traits: ConfigurableTrait[] = [Position({ x, y, z }), Rotation, Scale({ x: scale, y: scale, z: scale }), Opacity, FollowsPointer];

	if (instanceOf !== undefined) traits.push(InstanceOf(instanceOf, { index }));

	return traits;
}
