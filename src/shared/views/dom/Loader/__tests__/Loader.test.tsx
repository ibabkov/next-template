import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { Loader } from '..';

describe('Loader', () => {
	it('shows no progress bar while the loaded share is not known', () => {
		render(<Loader status="loading" progress={null} onRetry={ignore} />);

		expect(screen.getByRole('status').textContent).toBe('Loading');
		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('shows the loaded share as a progress bar', () => {
		render(<Loader status="loading" progress={0.5} onRetry={ignore} />);

		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
	});

	it('says that the scene is being prepared', () => {
		render(<Loader status="preparing" progress={null} onRetry={ignore} />);

		expect(screen.getByRole('status').textContent).toBe('Preparing');
	});

	it('says that the scene failed, and asks to try again when its button is pressed', () => {
		const onRetry = createHandler();

		render(<Loader status="failed" progress={null} onRetry={onRetry} />);
		fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

		expect(screen.getByRole('alert').textContent).toContain('The scene could not be loaded');
		expect(onRetry).toHaveBeenCalledTimes(1);
	});
});

function ignore() {}

function createHandler() {
	return jest.fn();
}
