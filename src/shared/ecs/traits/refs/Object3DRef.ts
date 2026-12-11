import { trait } from 'koota';
import type { Object3D } from 'three';

/** The scene object that draws the entity. Present only while that object is mounted. */
export const Object3DRef = trait(() => null! as Object3D);
