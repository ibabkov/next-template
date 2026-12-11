import { INSTANCE_OPACITY_ATTRIBUTE } from '@/shared/constants';
import { InstanceRef } from '@/shared/ecs/traits/refs';
import { Opacity } from '@/shared/ecs/traits/state';
import { createInstanceSync } from '@/shared/ecs/utils';
import { instanceAttributeOf } from '@/shared/utils';

/** Copies the opacity of each item of an instanced set to a per-instance attribute, which the set's material reads. */
export const syncInstanceOpacity = createInstanceSync({
	ref: InstanceRef,
	traits: [Opacity],
	write: (mesh, index, item) => {
		instanceAttributeOf(mesh, INSTANCE_OPACITY_ATTRIBUTE, 1).setX(index, item.get(Opacity)!.value);
	},
	flush: mesh => {
		instanceAttributeOf(mesh, INSTANCE_OPACITY_ATTRIBUTE, 1).needsUpdate = true;
	},
});
