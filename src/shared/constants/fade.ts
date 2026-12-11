/** How long a helmet or a torus takes to fade in or out, in seconds. */
export const FADE_DURATION = 1;
/** The fade's throttle window, in fade durations: a request made within it is dropped. */
export const FADE_THROTTLE_FACTOR = 2;
/** An instance no more opaque than this counts as faded out: it is not drawn at all, so it casts no shadow either. */
export const FADED_OUT_OPACITY = 0.01;
