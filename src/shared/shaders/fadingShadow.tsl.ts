import { vec4 } from 'three/tsl';
import type { Node } from 'three/webgpu';

/**
 * The shadow that a fading material casts: black, and as strong as the material is opaque, so the shadow fades
 * with its object. Set the result as the material's `castShadowNode`. The renderer draws such shadows only with
 * `shadowMap.transmitted` on, which `createRenderer` sets.
 */
export function fadingShadow(opacity: Node<'float'>) {
	return vec4(0, 0, 0, opacity);
}
