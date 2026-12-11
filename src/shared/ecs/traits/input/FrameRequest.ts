import { trait } from 'koota';

/** Requests for a frame. The canvas draws only when this changes, so an idle scene costs nothing. */
export const FrameRequest = trait({ count: 0 });
