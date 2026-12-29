import type { System } from '@/shared/types';

import { syncAnimation } from './syncAnimation';
import { syncInstanceOpacity } from './syncInstanceOpacity';
import { syncInstances } from './syncInstances';
import { syncObject3D } from './syncObject3D';
import { syncOpacity } from './syncOpacity';
import { syncVideo } from './syncVideo';

export const sync: System[] = [syncObject3D, syncInstances, syncOpacity, syncInstanceOpacity, syncAnimation, syncVideo];
