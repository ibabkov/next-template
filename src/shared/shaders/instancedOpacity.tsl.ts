import { attribute } from 'three/tsl';

import { FADED_OUT_OPACITY, INSTANCE_OPACITY_ATTRIBUTE } from '@/shared/constants';

/**
 * An opacity node for the material of an instanced set: each instance takes its opacity from a per-instance attribute,
 * which the sync stage writes. Set it as the material's `opacityNode`.
 */
export const instancedOpacity = attribute(INSTANCE_OPACITY_ATTRIBUTE, 'float');

/**
 * A mask node for the same material: an instance that has faded out is left out of the picture and of the shadow map,
 * while a fading one keeps its whole shadow. Set it as the material's `maskNode`.
 */
export const instancedVisibility = instancedOpacity.greaterThan(FADED_OUT_OPACITY);
