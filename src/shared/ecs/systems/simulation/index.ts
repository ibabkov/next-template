import type { System } from '@/shared/types';

import { advanceAnimations } from './advanceAnimations';
import { advanceTweens } from './advanceTweens';
import { fadeOnVisibilityChange } from './fadeOnVisibilityChange';
import { rotateFromPointer } from './rotateFromPointer';
import { showPreparedScenes } from './showPreparedScenes';

export const simulation: System[] = [showPreparedScenes, rotateFromPointer, fadeOnVisibilityChange, advanceTweens, advanceAnimations];
