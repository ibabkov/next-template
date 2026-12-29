import { MeshPhongNodeMaterial } from 'three/webgpu';

import { TORUS_COLOR } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

import { fadePerInstance } from './fadePerInstance';

/** The one material of the ring of tori: each torus fades on its own. */
export const toriMaterial = defineResource({ create: () => fadePerInstance(new MeshPhongNodeMaterial({ color: TORUS_COLOR })) });
