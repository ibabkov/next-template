import { createActions } from 'koota';

import { requestFrameAfterEach } from '../utils';
import { inputActions } from './inputActions';
import { refActions } from './refActions';
import { sceneActions } from './sceneActions';

/** The shared actions: the only way React changes the world. */
export const actions = createActions(world =>
	requestFrameAfterEach(world, { ...inputActions(world), ...refActions(world), ...sceneActions(world) }),
);
