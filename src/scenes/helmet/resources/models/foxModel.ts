import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { FOX_MODEL_URL } from '@/scenes/helmet/constants';
import { defineResource } from '@/shared/utils';

/**
 * The fox, with its skeleton and its clips. It is drawn as the file's own scene, because a skeleton and the mesh
 * it moves belong together. Only this scene uses it, so everything in it is freed when the scene unloads.
 */
export const foxModel = defineResource({ loader: GLTFLoader, url: FOX_MODEL_URL });
