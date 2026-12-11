import { createAppStore } from '..';

describe('app store', () => {
	it('keeps the scene that was requested last', () => {
		const store = createAppStore();

		store.getState().requestScene('helmet');
		store.getState().requestScene('torus');

		expect(store.getState().activeScene).toBe('torus');
	});

	it('has no scene once the requested one is released', () => {
		const store = createAppStore();

		store.getState().requestScene('helmet');
		store.getState().releaseScene('helmet');

		expect(store.getState().activeScene).toBeNull();
	});

	it('keeps a newer request when an older one is released', () => {
		const store = createAppStore();

		store.getState().requestScene('helmet');
		store.getState().requestScene('torus');
		store.getState().releaseScene('helmet');

		expect(store.getState().activeScene).toBe('torus');
	});
});
