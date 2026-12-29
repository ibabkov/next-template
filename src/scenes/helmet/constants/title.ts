import type { Vector3Tuple } from '@/shared/types';

/** The Helvetiker font that ships with three.js's examples, as typeface data. Its licence lies beside it. */
export const TITLE_FONT_URL = '/scenes/helmet/fonts/helvetiker_regular.typeface.json';
export const TITLE_TEXT = 'HELMET';
/** The height of a capital letter, in scene units. */
export const TITLE_SIZE = 0.8;
/** How far the letters are raised from the surface they lie on. */
export const TITLE_DEPTH = 0.08;
export const TITLE_COLOR = '#d9dde3';
/** On the ground, in front of the ring, facing up. */
export const TITLE_POSITION: Vector3Tuple = [0, -2, 5.2];
export const TITLE_ROTATION: Vector3Tuple = [-Math.PI / 2, 0, 0];
