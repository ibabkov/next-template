import { trait } from 'koota';

/** Marks the entity that stands for a loaded scene. `frames` counts the frames it has been through so far, while it is prepared. */
export const Scene = trait({ name: '', frames: 0 });
