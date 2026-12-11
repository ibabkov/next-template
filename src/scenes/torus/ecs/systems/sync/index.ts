import type { SceneSystem } from '@/shared/types';

import { syncInstanceColor } from './syncInstanceColor';

export const sync: SceneSystem[] = [syncInstanceColor];
