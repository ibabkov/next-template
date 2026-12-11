import { Color as ThreeColor } from 'three';

import { PALETTE } from '@/scenes/torus/constants';
import { torusSystem } from '@/scenes/torus/ecs/systems/torusSystem';
import { Clicked } from '@/scenes/torus/ecs/traits/events';
import { Color, PaletteIndex } from '@/scenes/torus/ecs/traits/state';
import { InstanceOf } from '@/shared/ecs/traits/state';

const tint = new ThreeColor();

/** Steps a clicked ring helmet to the next tint of the palette. Each helmet keeps a tint of its own. */
export const cycleHelmetColorOnClick = torusSystem(world => {
	world.query(Clicked).readEach(([clicked]) => {
		const helmet = world.query(InstanceOf('*'), PaletteIndex).find(item => {
			const ring = item.targetFor(InstanceOf);

			return ring !== undefined && item.get(InstanceOf(ring))?.index === clicked.index;
		});

		if (!helmet) return;

		const next = (helmet.get(PaletteIndex)!.value + 1) % PALETTE.length;
		const { r, g, b } = tint.set(PALETTE[next]);

		helmet.set(PaletteIndex, { value: next });
		helmet.set(Color, { r, g, b });
	});
});
