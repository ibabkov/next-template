import type { Vector3Tuple } from '@/shared/types';

/** The Fox sample model from Khronos: a rigged fox with the clips Survey, Walk and Run. */
export const FOX_MODEL_URL = '/scenes/helmet/models/Fox/Fox.glb';
/** The clip the fox plays: it stands and looks around. */
export const FOX_CLIP = 'Survey';
/** On the ground, to the right of the ring. */
export const FOX_POSITION: Vector3Tuple = [5.6, -2, 0.5];
/** The model is about 80 units tall. This makes the fox about a unit and a half. */
export const FOX_SCALE = 0.018;
/** Turned towards the middle of the scene, in radians about the vertical axis. */
export const FOX_ROTATION_Y = -1.1;
