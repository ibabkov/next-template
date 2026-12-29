import { MeshPhongMaterial } from 'three';

import { GROUND_COLOR } from '@/shared/constants';
import { defineResource } from '@/shared/utils';

/** The material of the ground under every scene. */
export const groundMaterial = defineResource({ create: () => new MeshPhongMaterial({ color: GROUND_COLOR }) });
