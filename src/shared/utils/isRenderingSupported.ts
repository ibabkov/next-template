let isSupported: boolean | undefined;

/**
 * Whether this browser can draw 3D graphics at all: WebGPU, or WebGL 2 as the renderer's fallback.
 * Call it in the browser only. The answer cannot change, so it is worked out once.
 */
export const isRenderingSupported = () => {
	isSupported ??= 'gpu' in navigator || document.createElement('canvas').getContext('webgl2') !== null;

	return isSupported;
};
