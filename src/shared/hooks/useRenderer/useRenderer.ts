import { useThree } from '@react-three/fiber';
import type { WebGPURenderer } from 'three/webgpu';

/**
 * The canvas's renderer, with its real type. React Three Fiber's types assume three.js's WebGL renderer,
 * while the app creates the WebGPU one (see `createRenderer`), so the type is corrected here, in one place.
 */
export const useRenderer = () => useThree(state => state.gl) as unknown as WebGPURenderer;
