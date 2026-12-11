import { Color as ThreeColor } from 'three';

import { torusSystem } from '@/scenes/torus/ecs/systems/torusSystem';
import { Color } from '@/scenes/torus/ecs/traits/state';
import { InstanceRef } from '@/shared/ecs/traits/refs';
import { createInstanceSync } from '@/shared/ecs/utils';

const tint = new ThreeColor();

/** Copies the tint of each ring helmet to its slot, through three.js's built-in colour per instance. */
export const syncInstanceColor = torusSystem(
	createInstanceSync({
		ref: InstanceRef,
		traits: [Color],
		write: (mesh, index, item) => {
			const { r, g, b } = item.get(Color)!;

			mesh.setColorAt(index, tint.setRGB(r, g, b));
		},
		flush: mesh => {
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		},
	}),
);
