import type { System } from '@/shared/types';

import { advanceAnimations } from './advanceAnimations';
import { advanceTweens } from './advanceTweens';
import { fadeOnVisibilityChange } from './fadeOnVisibilityChange';
import { rotateFromPointer } from './rotateFromPointer';

export const simulation: System[] = [rotateFromPointer, fadeOnVisibilityChange, advanceTweens, advanceAnimations];
