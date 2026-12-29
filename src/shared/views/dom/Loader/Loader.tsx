import React from 'react';

import type { SceneStatus } from '@/shared/types';

import { ProgressBar } from '../ProgressBar';
import styles from './Loader.module.css';

export interface ILoaderProps {
	/** Where the scene stands. The screen is not shown for a scene that is ready. */
	status: Exclude<SceneStatus, 'ready'>;
	/** The loaded share, from 0 to 1, or null while it is not known. */
	progress: number | null;
	/** Asked for by the button that a failed scene shows. */
	onRetry: () => void;
}

const LABELS: Record<ILoaderProps['status'], string> = {
	loading: 'Loading',
	preparing: 'Preparing',
	failed: 'The scene could not be loaded',
};

/** The loading screen: it covers the window, says where the scene stands, and shows a progress bar once a share is known. */
export const Loader = (props: ILoaderProps) => {
	const { status, progress, onRetry } = props;

	if (status === 'failed') {
		return (
			<div className={styles.container} role="alert">
				<span>{LABELS.failed}</span>
				<button type="button" className={styles.retry} onClick={onRetry}>
					Try again
				</button>
			</div>
		);
	}

	return (
		<div className={styles.container} role="status">
			<span className={styles.label}>{LABELS[status]}</span>
			{progress !== null && <ProgressBar value={progress} />}
		</div>
	);
};
