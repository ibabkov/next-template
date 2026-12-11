import type { Vector3Tuple } from '@/shared/types';

/** Vertical field of view, in degrees. */
export const CAMERA_FOV = 45;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 100;
/** Where the camera stands. */
export const CAMERA_POSITION: Vector3Tuple = [0, 3, 10];
/** The point the camera looks at: the centre object. */
export const CAMERA_TARGET: Vector3Tuple = [0, 0, 0];
