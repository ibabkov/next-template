import React from 'react';

import { ProgressBar } from '../ProgressBar';
import styles from './Loader.module.css';

export interface ILoaderProps {
	/** The loaded share, from 0 to 1, or null while it is not known. */
	progress: number | null;
}

/** The loading screen: it covers the window, and shows a progress bar once a share is known. */
export const Loader = (props: ILoaderProps) => {
	const { progress } = props;

	return (
		<div className={styles.container} role="status">
			<span className={styles.label}>Loading</span>
			{progress !== null && <ProgressBar value={progress} />}
		</div>
	);
};
