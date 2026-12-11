import { WebGPURenderer } from 'three/webgpu';

/**
 * Creates three.js's WebGPU renderer for a canvas and waits until it can draw.
 * Where the browser has no WebGPU, the renderer falls back to WebGL 2 by itself.
 */
export const createRenderer = async (canvas: HTMLCanvasElement) => {
	const renderer = new WebGPURenderer({ canvas, antialias: true });

	await renderer.init();

	return renderer;
};
