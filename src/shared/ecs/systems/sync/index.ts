import type { System } from '@/shared/types';

import { syncObject3D } from './syncObject3D';

export const sync: System[] = [syncObject3D];
