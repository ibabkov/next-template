import { trait } from 'koota';
import type { InstancedMesh } from 'three';

/** The instanced mesh that draws the items of a set. Present on the set's entity only while that mesh is mounted. */
export const InstanceRef = trait(() => null! as InstancedMesh);
