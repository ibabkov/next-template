import { trait } from 'koota';

/** Marks a one-off request. An event lives for one frame: the systems of that frame read it, and the cleanup stage destroys it. */
export const IsEvent = trait();
