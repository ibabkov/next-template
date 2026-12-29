import { trait } from 'koota';
import type { Audio } from 'three';

/** The sound object that an entity plays through. Present only while that object is mounted. */
export const AudioRef = trait(() => null! as Audio);
