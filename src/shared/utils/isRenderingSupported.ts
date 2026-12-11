/** Whether this browser can draw 3D graphics at all: WebGPU, or WebGL 2 as the renderer's fallback. */
export const isRenderingSupported = () => {
	return 'gpu' in navigator || document.createElement('canvas').getContext('webgl2') !== null;
};
