import type { System } from '@/shared/types';

import { destroyEvents } from './destroyEvents';

export const cleanup: System[] = [destroyEvents];
