import { TORUS_COLOR } from '@/shared/constants';
import { FadingPhongMaterial } from '@/shared/resources';
import { defineResource } from '@/shared/utils';

/**
 * The material of the scene's single torus, which fades on its own. Only this scene uses it,
 * so it is freed when the scene unloads and made again when the scene returns.
 */
export const centreMaterial = defineResource({ create: () => new FadingPhongMaterial({ color: TORUS_COLOR }) });
