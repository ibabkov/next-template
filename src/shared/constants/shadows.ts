/** Width and height of the shadow map, in pixels. */
export const SHADOW_MAP_SIZE = 2048;
/** Half the side of the square the light's shadow camera covers: the centre object, its ring and their shadows fit inside. */
export const SHADOW_CAMERA_EXTENT = 8;
export const SHADOW_CAMERA_NEAR = 1;
export const SHADOW_CAMERA_FAR = 30;
/** Moves the shadow slightly away from the surface that casts it, which hides the stripes of self-shadowing. */
export const SHADOW_BIAS = -0.0005;
