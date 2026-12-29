import type { Vector3Tuple } from '@/shared/types';

/** Six seconds of Sintel, the Blender Foundation's open film, without sound. */
export const SCREEN_VIDEO_URL = '/scenes/torus/videos/sintel_loop.mp4';
/** Behind the ring, facing the camera. */
export const SCREEN_POSITION: Vector3Tuple = [0, 0.6, -6.5];
/** Width and height of the screen, in the proportions of the film's picture. */
export const SCREEN_SIZE: [width: number, height: number] = [6, 2.55];
