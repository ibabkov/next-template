import { relation } from 'koota';

/** Ties an entity to its scene: destroying the scene's entity destroys everything related to it. */
export const InScene = relation({ autoDestroy: 'orphan' });
