import { createWorld } from 'koota';

import { FrameDelta, FrameRequest } from './traits/input';
import { Time } from './traits/state';

/** Creates the world of one app instance. koota allows 16 worlds at a time, so destroy it when the app unmounts. */
export function createAppWorld() {
	return createWorld(FrameDelta, FrameRequest, Time);
}
