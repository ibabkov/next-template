import { act, fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { FADE_DURATION, FADE_THROTTLE_FACTOR } from '@/shared/constants';
import { VisibilitySyncController } from '@/shared/controllers/dom';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet } from '@/shared/ecs/prefabs';
import { Opacity } from '@/shared/ecs/traits/state';
import { advance, createTestWorld, FRAME, renderInPage } from '@/shared/testing';

import { DevHudController } from '..';

const WINDOW = FADE_DURATION * FADE_THROTTLE_FACTOR;
const routes = { helmet: '/', torus: '/torus' };

describe('DevHudController', () => {
	it('offers a ticked visibility checkbox and a button for each scene', () => {
		renderHud(createTestWorld());

		expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(true);
		expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual(expect.arrayContaining(['helmet', 'torus']));
	});

	it('fades the objects out when the checkbox is unticked', () => {
		const world = createTestWorld();

		actions(world).loadScene('test', spawnHelmet);
		renderHud(world);
		fireEvent.click(screen.getByRole('checkbox'));
		advanceWithHud(world, FADE_DURATION + 2 * FRAME);

		expect(world.queryFirst(Opacity)?.get(Opacity)?.value).toBe(0);
	});

	it('locks the checkbox while the fade throttle window is open, and frees it when the window closes', () => {
		const world = createTestWorld();

		actions(world).loadScene('test', spawnHelmet);
		renderHud(world);
		fireEvent.click(screen.getByRole('checkbox'));
		advanceWithHud(world, FADE_DURATION);

		expect(screen.getByRole<HTMLInputElement>('checkbox').disabled).toBe(true);

		advanceWithHud(world, WINDOW);

		expect(screen.getByRole<HTMLInputElement>('checkbox').disabled).toBe(false);
	});

	it('goes to the route of a scene when its button is pressed', () => {
		renderHud(createTestWorld());
		fireEvent.click(screen.getByRole('button', { name: 'torus' }));

		expect(navigation.push).toHaveBeenCalledWith('/torus');
	});
});

/** The router of next/navigation is a browser boundary: the test only records where it is sent. */
const navigation = { push: jest.fn() };

jest.mock('next/navigation', () => ({ useRouter: () => navigation }));

function renderHud(world: ReturnType<typeof createTestWorld>) {
	return renderInPage(
		world,
		<>
			<VisibilitySyncController />
			<DevHudController routes={routes} />
		</>,
	);
}

/** Runs the pipeline while letting the panel follow the world. */
function advanceWithHud(world: ReturnType<typeof createTestWorld>, seconds: number) {
	act(() => advance(world, seconds));
}
