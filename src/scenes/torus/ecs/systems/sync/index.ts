import type { SceneSystem } from '@/shared/types';

import { playClickSound } from './playClickSound';
import { syncInstanceColor } from './syncInstanceColor';

export const sync: SceneSystem[] = [syncInstanceColor, playClickSound];
