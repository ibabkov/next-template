import { Easing } from '@tweenjs/tween.js';
import type { Entity } from 'koota';

import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnTween } from '@/shared/ecs/prefabs';
import { IsHelmet, Opacity, Position } from '@/shared/ecs/traits/state';
import { advance, createTestWorld, FRAME } from '@/shared/testing';

describe('tween sequences', () => {
	it('moves a trait to its end value over the duration', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1 });
		advance(world, 0.5);

		expect(helmet.get(Opacity)?.value).toBeCloseTo(0.5, 1);

		advance(world, 0.5 + FRAME);

		expect(helmet.get(Opacity)?.value).toBe(0);
	});

	it('follows the easing it is given', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1, easing: Easing.Quadratic.In });
		advance(world, 0.5);

		// A quarter of the way in value at half of the time.
		expect(helmet.get(Opacity)?.value).toBeCloseTo(0.75, 1);
	});

	it('moves only the fields it is given', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, { trait: Position, to: { y: 2 }, duration: 1 });
		advance(world, 1 + FRAME);

		expect(helmet.get(Position)).toEqual({ x: 5, y: 2, z: 7 });
	});

	it('runs the steps of a sequence one after another, each after its delay', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, [
			{ trait: Opacity, to: { value: 0 }, duration: 1 },
			{ trait: Position, to: { y: 2 }, duration: 0.5, delay: 0.25 },
			{ trait: Opacity, to: { value: 1 }, duration: 0.5 },
		]);
		advance(world, 1.2);

		expect(helmet.get(Opacity)?.value).toBe(0);
		expect(helmet.get(Position)?.y).toBe(0);

		advance(world, 0.6);

		expect(helmet.get(Position)?.y).toBe(2);
		expect(helmet.get(Opacity)?.value).toBeCloseTo(0.1, 1);

		advance(world, 0.5);

		expect(helmet.get(Opacity)?.value).toBe(1);
	});

	it('runs sequences on different traits of one target side by side', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1 });
		spawnTween(world, helmet, { trait: Position, to: { y: 2 }, duration: 1 });
		advance(world, 1 + FRAME);

		expect(helmet.get(Opacity)?.value).toBe(0);
		expect(helmet.get(Position)?.y).toBe(2);
	});

	it('replaces a running sequence on the same trait, and goes on from the current value', () => {
		const { world, helmet } = createWorldWithHelmet();

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1 });
		advance(world, 0.5);
		spawnTween(world, helmet, { trait: Opacity, to: { value: 1 }, duration: 1 });
		advance(world, FRAME);

		// No jump: one frame later the value is still next to where the first sequence left it.
		expect(helmet.get(Opacity)?.value).toBeCloseTo(0.5, 1);

		advance(world, 1);

		// The first sequence would have ended at 0 by now.
		expect(helmet.get(Opacity)?.value).toBe(1);
	});

	it('leaves no entity behind when it ends, is replaced, or loses its target', () => {
		const world = createTestWorld();
		const { loadScene, unloadScene } = actions(world);
		const entitiesBefore = world.entities.length;
		const scene = loadScene('test', spawnHelmet);
		const entitiesWithScene = world.entities.length;
		const helmet = world.queryFirst(IsHelmet)!;

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1 });
		spawnTween(world, helmet, { trait: Opacity, to: { value: 1 }, duration: 1 });

		expect(world.entities.length).toBe(entitiesWithScene + 1);

		advance(world, 1 + 2 * FRAME);

		expect(world.entities.length).toBe(entitiesWithScene);

		spawnTween(world, helmet, { trait: Opacity, to: { value: 0 }, duration: 1 });
		advance(world, 0.5);
		unloadScene(scene);

		expect(world.entities.length).toBe(entitiesBefore);
	});
});

/** A world with one helmet, away from the origin so that a field left alone shows. */
function createWorldWithHelmet() {
	const world = createTestWorld();
	let helmet: Entity | undefined;

	actions(world).loadScene('test', scene => {
		helmet = spawnHelmet(scene, { position: [5, 0, 7] });
	});

	return { world, helmet: helmet! };
}
