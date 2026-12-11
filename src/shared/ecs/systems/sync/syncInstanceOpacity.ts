import { INSTANCE_OPACITY_ATTRIBUTE } from '@/shared/constants';
import { instanceAttributeOf } from '@/shared/utils';

import { InstanceRef } from '../../traits/refs';
import { Opacity } from '../../traits/state';
import { createInstanceSync } from '../../utils';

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
