import React from 'react';

import styles from './ProgressBar.module.css';

export interface IProgressBarProps {
	/** The finished share, from 0 to 1. */
	value: number;
}

export const ProgressBar = (props: IProgressBarProps) => {
	const { value } = props;
	const percent = Math.round(value * 100);

	return (
		<div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
			<div className={styles.bar} style={{ width: `${percent}%` }} />
		</div>
	);
};
