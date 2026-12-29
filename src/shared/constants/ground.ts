import type { Vector3Tuple } from '@/shared/types';

/** The side of the square ground plane: wide enough to reach past the camera's far plane, so its edges are never in view. */
export const GROUND_SIZE = 400;
/** The ground lies below the objects, which sit around the origin. */
export const GROUND_POSITION: Vector3Tuple = [0, -2, 0];
/** Lays the plane flat: three.js creates it upright. */
export const GROUND_ROTATION: Vector3Tuple = [-Math.PI / 2, 0, 0];
/** Tints the ground's texture. */
export const GROUND_COLOR = '#8a8f99';
/** How often the texture repeats along a side of the ground: one tile is five units wide. */
export const GROUND_TEXTURE_REPEAT = 80;
