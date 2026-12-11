import { FADE_DURATION, FADE_THROTTLE_FACTOR } from '@/shared/constants';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnInstances, spawnTorus } from '@/shared/ecs/prefabs';
import { FadeThrottle, IsHelmet, IsTorus, Opacity } from '@/shared/ecs/traits/state';
import { advance, createTestWorld, FRAME } from '@/shared/testing';
import type { Scene } from '@/shared/types';

const WINDOW = FADE_DURATION * FADE_THROTTLE_FACTOR;

describe('fading the helmets and tori', () => {
	it('fades every helmet and torus over the fade duration, however it is drawn', () => {
		const world = createTestWorld();
		const { loadScene, setObjectsVisibility } = actions(world);

		loadScene('test', spawnOneOfEach);
		setObjectsVisibility(false);
		advance(world, FADE_DURATION / 2);

		expect(opacitiesOf(world)).toEqual([0.5, 0.5, 0.5, 0.5].map(value => expect.closeTo(value, 1)));

		advance(world, FADE_DURATION / 2 + FRAME);

		expect(opacitiesOf(world)).toEqual([0, 0, 0, 0]);
	});

	it('fades them back in when they are asked to be visible again', () => {
		const world = createTestWorld();
		const { loadScene, setObjectsVisibility } = actions(world);

		loadScene('test', spawnOneOfEach);
		setObjectsVisibility(false);
		advance(world, WINDOW + FRAME);
		setObjectsVisibility(true);
		advance(world, FADE_DURATION + 2 * FRAME);

		expect(opacitiesOf(world)).toEqual([1, 1, 1, 1]);
	});

	it('drops a request that arrives while the throttle window is open', () => {
		const world = createTestWorld();
		const { loadScene, setObjectsVisibility } = actions(world);

		loadScene('test', spawnOneOfEach);
		setObjectsVisibility(false);
		advance(world, FADE_DURATION + 2 * FRAME);
		// The fade is over, but its window stays open for as long again.
		setObjectsVisibility(true);
		advance(world, 2 * WINDOW);

		expect(opacitiesOf(world)).toEqual([0, 0, 0, 0]);
	});

	it('keeps its window open for twice the fade duration, and closes it then', () => {
		const world = createTestWorld();
		const { loadScene, setObjectsVisibility } = actions(world);

		loadScene('test', spawnOneOfEach);
		setObjectsVisibility(false);
		advance(world, WINDOW - 0.1);

		expect(world.get(FadeThrottle)?.isOpen).toBe(true);

		advance(world, 0.2);

		expect(world.get(FadeThrottle)?.isOpen).toBe(false);
	});

	it('opens no window when nothing has to move', () => {
		const world = createTestWorld();
		const { setObjectsVisibility } = actions(world);

		setObjectsVisibility(false);
		advance(world, FRAME);

		expect(world.get(FadeThrottle)?.isOpen).toBe(false);
	});

	it('shows the objects of a scene that loads while the others are hidden', () => {
		const world = createTestWorld();
		const { loadScene, setObjectsVisibility } = actions(world);

		loadScene('first', spawnHelmet);
		setObjectsVisibility(false);
		advance(world, WINDOW + FRAME);
		loadScene('second', spawnTorus);
		advance(world, FRAME);

		expect(world.queryFirst(IsHelmet)?.get(Opacity)?.value).toBe(0);
		expect(world.queryFirst(IsTorus)?.get(Opacity)?.value).toBe(1);
	});
});

/** A helmet and a torus drawn on their own, and one of each as an item of an instanced set. */
function spawnOneOfEach(scene: Scene) {
	spawnHelmet(scene);
	spawnHelmet(scene, { instanceOf: spawnInstances(scene, IsHelmet), index: 0 });
	spawnTorus(scene);
	spawnTorus(scene, { instanceOf: spawnInstances(scene, IsTorus), index: 0 });
}

function opacitiesOf(world: ReturnType<typeof createTestWorld>) {
	const opacities: number[] = [];

	world.query(Opacity).readEach(([opacity]) => opacities.push(opacity.value));

	return opacities;
}
