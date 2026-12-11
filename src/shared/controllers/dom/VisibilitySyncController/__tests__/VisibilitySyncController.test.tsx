import { act } from '@testing-library/react';
import React from 'react';

import { FADE_DURATION, FADE_THROTTLE_FACTOR } from '@/shared/constants';
import { SceneRequestController } from '@/shared/controllers/dom';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnTorus } from '@/shared/ecs/prefabs';
import { FadeThrottle, Opacity } from '@/shared/ecs/traits/state';
import { type ISettingsActions, type ISettingsState, useSettingsStore } from '@/shared/stores';
import { advance, createTestWorld, FRAME, renderInPage } from '@/shared/testing';

import { VisibilitySyncController } from '..';

const WINDOW = FADE_DURATION * FADE_THROTTLE_FACTOR;

describe('VisibilitySyncController', () => {
	it('fades the objects out when the setting is switched off', () => {
		const world = createTestWorld();
		const settings = renderWithSettings(world, 'first');

		actions(world).loadScene('first', spawnHelmet);
		act(() => settings().setObjectsVisible(false));
		advance(world, FADE_DURATION + 2 * FRAME);

		expect(opacitiesOf(world)).toEqual([0]);
	});

	it('puts the setting back to visible when the scene changes, without opening the throttle window', () => {
		const world = createTestWorld();
		const { loadScene, unloadScene } = actions(world);
		const settings = renderWithSettings(world, 'first');
		const first = loadScene('first', spawnHelmet);

		act(() => settings().setObjectsVisible(false));
		advance(world, WINDOW + FRAME);
		// The app does this on a scene route change: the old scene unloads, the next one loads and is requested.
		unloadScene(first);
		loadScene('second', spawnTorus);
		settings.request('second');
		advance(world, FRAME);

		expect(settings().areObjectsVisible).toBe(true);
		expect(opacitiesOf(world)).toEqual([1]);
		expect(world.get(FadeThrottle)?.isOpen).toBe(false);
	});
});

/** Renders the controller beside a page that requests the given scene. Returns the settings store's state, and a way to request another scene. */
function renderWithSettings(world: ReturnType<typeof createTestWorld>, scene: string) {
	let settings: (ISettingsState & ISettingsActions) | undefined;
	const SettingsAccess = () => {
		settings = useSettingsStore(state => state);

		return null;
	};
	const page = (name: string) => (
		<>
			<SceneRequestController key={name} scene={name} />
			<VisibilitySyncController />
			<SettingsAccess />
		</>
	);
	const { rerender } = renderInPage(world, page(scene));

	return Object.assign(() => settings!, { request: (name: string) => rerender(page(name)) });
}

function opacitiesOf(world: ReturnType<typeof createTestWorld>) {
	const opacities: number[] = [];

	world.query(Opacity).readEach(([opacity]) => opacities.push(opacity.value));

	return opacities;
}
