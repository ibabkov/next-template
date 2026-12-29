import { Color as ThreeColor } from 'three';

import { pipeline } from '@/scenes';
import { RING_COUNT, SCENE_NAME } from '@/scenes/torus/constants';
import { torusActions } from '@/scenes/torus/ecs/actions';
import { spawnTorusScene } from '@/scenes/torus/ecs/prefabs';
import { Color, PaletteIndex } from '@/scenes/torus/ecs/traits/state';
import { actions } from '@/shared/ecs/actions';
import { spawnHelmet, spawnInstances } from '@/shared/ecs/prefabs';
import { IsHelmet } from '@/shared/ecs/traits/state';
import { advance, createTestWorld, FRAME, showScenes } from '@/shared/testing';
import type { Scene } from '@/shared/types';

const PALETTE = ['#ffffff', '#ff0000', '#00ff00'];

describe('clicking a ring helmet in the torus scene', () => {
	it('steps the clicked helmet to the next tint, and no other helmet', () => {
		const world = createTestWorld();

		actions(world).loadScene(SCENE_NAME, spawnTorusScene);
		showScenes(world, pipeline);
		torusActions(world).setPalette(PALETTE);
		torusActions(world).recordClick(2);
		advance(world, FRAME, pipeline);

		expect(tintsOf(world)).toEqual(tintsWith({ 2: PALETTE[1] }));
	});

	it('gives each helmet a tint of its own', () => {
		const world = createTestWorld();
		const { recordClick } = torusActions(world);

		actions(world).loadScene(SCENE_NAME, spawnTorusScene);
		showScenes(world, pipeline);
		torusActions(world).setPalette(PALETTE);
		recordClick(0);
		advance(world, FRAME, pipeline);
		recordClick(0);
		advance(world, FRAME, pipeline);
		recordClick(5);
		advance(world, FRAME, pipeline);

		expect(tintsOf(world)).toEqual(tintsWith({ 0: PALETTE[2], 5: PALETTE[1] }));
	});

	it('comes back to no tint after a full round of the palette', () => {
		const world = createTestWorld();
		const { recordClick } = torusActions(world);

		actions(world).loadScene(SCENE_NAME, spawnTorusScene);
		showScenes(world, pipeline);
		torusActions(world).setPalette(PALETTE);

		for (let click = 0; click < PALETTE.length; click++) {
			recordClick(3);
			advance(world, FRAME, pipeline);
		}

		expect(tintsOf(world)).toEqual(tintsWith({}));
	});

	it('steps once for one click, however many frames follow', () => {
		const world = createTestWorld();

		actions(world).loadScene(SCENE_NAME, spawnTorusScene);
		showScenes(world, pipeline);
		torusActions(world).setPalette(PALETTE);
		torusActions(world).recordClick(1);
		advance(world, 10 * FRAME, pipeline);

		expect(tintsOf(world)).toEqual(tintsWith({ 1: PALETTE[1] }));
	});

	it('ignores a click on a slot that holds no helmet', () => {
		const world = createTestWorld();

		actions(world).loadScene(SCENE_NAME, spawnTorusScene);
		showScenes(world, pipeline);
		torusActions(world).setPalette(PALETTE);
		torusActions(world).recordClick(RING_COUNT + 5);
		advance(world, FRAME, pipeline);

		expect(tintsOf(world)).toEqual(tintsWith({}));
	});

	it('does nothing while another scene is loaded, and leaves no event behind', () => {
		const world = createTestWorld();

		actions(world).loadScene('other', spawnTintableHelmets);
		const entities = world.entities.length;

		torusActions(world).recordClick(0);
		advance(world, FRAME, pipeline);

		expect(world.queryFirst(PaletteIndex)?.get(PaletteIndex)?.value).toBe(0);
		expect(world.entities.length).toBe(entities);
	});
});

/** A ring like the torus scene's, in a scene with another name. */
function spawnTintableHelmets(scene: Scene) {
	const ring = spawnInstances(scene, IsHelmet);

	spawnHelmet(scene, { instanceOf: ring, index: 0 }).add(Color, PaletteIndex);
}

/** The tint of every ring helmet, as a hex colour, by slot. */
function tintsOf(world: ReturnType<typeof createTestWorld>) {
	const tints: string[] = [];

	world.query(Color).readEach(([color]) => tints.push(`#${new ThreeColor(color.r, color.g, color.b).getHexString()}`));

	return tints;
}

/** Every slot untinted, except the given ones. */
function tintsWith(tinted: Record<number, string>) {
	return Array.from({ length: RING_COUNT }, (_, index) => tinted[index] ?? PALETTE[0]);
}
