import { trait } from 'koota';

/**
 * Recorded on a scene's entity once the renderer has prepared the scene's objects and the scene is on screen.
 * Until then the scene is being prepared: its systems, and whatever plays in it, wait for this.
 */
export const IsShown = trait();
