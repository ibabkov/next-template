import { trait } from 'koota';

/**
 * On a scene's entity once the scene has been drawn for a few frames behind the loader screen and is on screen.
 * Until then the scene is being prepared: its systems, and whatever plays in it, wait for this.
 */
export const IsShown = trait();
