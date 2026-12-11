import { MeshPhongMaterial } from 'three';

import { GROUND_COLOR } from '@/shared/constants';

/** Shared by every scene and kept for the app's lifetime: nothing disposes it. */
export const groundMaterial = new MeshPhongMaterial({ color: GROUND_COLOR });
