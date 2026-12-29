import type { WebGPURenderer } from 'three/webgpu';

import { ROOM_ENVIRONMENT_BLUR } from '@/shared/constants';
import { createRoomEnvironment, memoizeByObject } from '@/shared/utils';

/**
 * The reflection map of three.js's built-in room, which PBR materials such as the helmet's reflect.
 * It is built for a renderer the first time it is asked for, and lives and is freed with that renderer.
 */
export const getRoomEnvironment = memoizeByObject((renderer: WebGPURenderer) => createRoomEnvironment(renderer, ROOM_ENVIRONMENT_BLUR));
