/** Width and height of the shadow map, in pixels. */
export const SHADOW_MAP_SIZE = 4096;
/**
 * Half the side of the square the light's shadow camera covers. Only what casts a shadow has to fit inside: the centre
 * object, its ring and what stands beside them, such as the fox, which reach about 7.5 from the origin.
 * The tighter the square, the finer the shadows: the map above is large enough to keep them as fine as on a square half this wide.
 */
export const SHADOW_CAMERA_EXTENT = 8;
export const SHADOW_CAMERA_NEAR = 1;
export const SHADOW_CAMERA_FAR = 30;
/** Moves the shadow slightly away from the surface that casts it, which hides the stripes of self-shadowing. */
export const SHADOW_BIAS = -0.0005;
