import { defineResource } from '@/shared/utils';

import { helmetModel, readHelmetMesh } from '../models';

/**
 * The material that the helmet model came with. A view that needs a material of its own takes the textures from it.
 * It belongs to the file, so it is kept with the file and never disposed by itself.
 */
export const helmetMaterial = defineResource({ from: [helmetModel], create: gltf => readHelmetMesh(gltf).material, keep: true });
