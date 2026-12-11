import { trait } from 'koota';

/**
 * Where the pointer last was on the canvas, in CSS pixels from its top-left corner, as the browser reported it.
 * Nothing is known until the first report.
 */
export const PointerPixels = trait({ x: 0, y: 0, isReported: false });
