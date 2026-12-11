import { MeshPhongNodeMaterial } from 'three/webgpu';

import { TORUS_COLOR } from '@/shared/constants';

import { fadePerInstance } from './fadePerInstance';

/** The one material of the ring of tori: each torus fades on its own. Shared, and kept for the app's lifetime. */
export const toriMaterial = fadePerInstance(new MeshPhongNodeMaterial({ color: TORUS_COLOR }));
