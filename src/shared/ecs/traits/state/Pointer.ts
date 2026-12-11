import { trait } from 'koota';

/**
 * The pointer's position on the canvas from -1 to 1: left to right in x, bottom to top in y. It starts at the centre.
 * `hasMoved` tells whether the position changed in this frame.
 */
export const Pointer = trait({ x: 0, y: 0, hasMoved: false });
