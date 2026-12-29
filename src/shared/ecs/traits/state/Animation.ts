import { trait } from 'koota';

/** The animation clip an entity plays, by name, and how far into it the entity is, in seconds. The clip repeats. */
export const Animation = trait({ clip: '', time: 0 });
