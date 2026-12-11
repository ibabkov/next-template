import { createPipeline } from '@/shared/ecs/systems/pipeline';

/** The one pipeline of the app: the shared systems, then every scene's, stage by stage. */
export const pipeline = createPipeline([]);
