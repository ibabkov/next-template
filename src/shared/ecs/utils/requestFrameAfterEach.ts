import type { World } from 'koota';

import { requestFrame } from './requestFrame';

type ActionRecord = Record<string, (...parameters: never[]) => unknown>;

/** Wraps a module's actions so that each one requests a frame: an action always changes what the next frame shows. */
export function requestFrameAfterEach<T extends ActionRecord>(world: World, actions: T) {
	const wrap =
		(action: T[keyof T]) =>
		(...parameters: never[]) => {
			const result = action(...parameters);

			requestFrame(world);

			return result;
		};

	return Object.fromEntries(Object.entries(actions).map(([name, action]) => [name, wrap(action as T[keyof T])])) as T;
}
