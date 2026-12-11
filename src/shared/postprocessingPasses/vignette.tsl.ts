import { screenUV, smoothstep, vec4 } from 'three/tsl';
import type { Node } from 'three/webgpu';

import { VIGNETTE_INNER_RADIUS, VIGNETTE_OUTER_RADIUS } from '@/shared/constants';

/**
 * A postprocessing pass: darkens the picture towards its corners.
 * It takes the colour of the picture so far and returns the colour to show, as every pass does, so passes chain.
 */
export function vignette(color: Node<'vec4'>) {
	const distanceFromCentre = screenUV.sub(0.5).length();
	const brightness = smoothstep(VIGNETTE_OUTER_RADIUS, VIGNETTE_INNER_RADIUS, distanceFromCentre);

	return vec4(color.rgb.mul(brightness), color.a);
}
