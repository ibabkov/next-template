import { fxaa } from 'three/addons/tsl/display/FXAANode.js';
import type { Node } from 'three/webgpu';

/**
 * A postprocessing pass: smooths the stair-steps on hard edges inside a surface, such as the edge of a shadow,
 * which the renderer's own antialiasing does not reach: that one only smooths the outlines of objects.
 * It judges edges by how the picture looks, so it takes the picture after the output transform.
 */
export function antialias(color: Node<'vec4'>) {
	return fxaa(color);
}
