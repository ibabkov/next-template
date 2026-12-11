import { createSettingsStore } from '../settingsStore';

describe('settings store', () => {
	it('starts with the objects visible', () => {
		expect(createSettingsStore().getState().areObjectsVisible).toBe(true);
	});

	it('records whether the objects are to be visible', () => {
		const store = createSettingsStore();

		store.getState().setObjectsVisible(false);

		expect(store.getState().areObjectsVisible).toBe(false);
	});

	it('keeps the settings of one app instance apart from those of another', () => {
		const first = createSettingsStore();
		const second = createSettingsStore();

		first.getState().setObjectsVisible(false);

		expect(second.getState().areObjectsVisible).toBe(true);
	});
});
