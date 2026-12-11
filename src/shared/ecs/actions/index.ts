import { createActions } from 'koota';

import { requestFrameAfterEach } from '../utils';
import { sceneActions } from './sceneActions';

/** The shared actions: the only way React changes the world. */
export const actions = createActions(world => requestFrameAfterEach(world, { ...sceneActions(world) }));
