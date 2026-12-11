import { MeshPhongNodeMaterial } from 'three/webgpu';

import { TORUS_COLOR } from '@/shared/constants';

/** The one material of the ring of tori. Shared, and kept for the app's lifetime: nothing disposes it. */
export const toriMaterial = new MeshPhongNodeMaterial({ color: TORUS_COLOR });
