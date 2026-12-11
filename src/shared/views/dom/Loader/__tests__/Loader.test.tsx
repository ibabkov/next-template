import { render, screen } from '@testing-library/react';
import React from 'react';

import { Loader } from '..';

describe('Loader', () => {
	it('shows no progress bar while the loaded share is not known', () => {
		render(<Loader progress={null} />);

		expect(screen.getByRole('status')).toBeTruthy();
		expect(screen.queryByRole('progressbar')).toBeNull();
	});

	it('shows the loaded share as a progress bar', () => {
		render(<Loader progress={0.5} />);

		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
	});
});
