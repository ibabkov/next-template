'use client';

import React from 'react';

import { pipeline } from '@/scenes';

import { ApplicationController } from '../ApplicationController';

export interface IRootControllerProps {
	children: React.ReactNode;
}

/**
 * Hands the app what only the composition root knows.
 * The one file under shared/ that imports from scenes/: the layout is a Server Component and cannot pass functions.
 */
export const RootController = (props: IRootControllerProps) => {
	const { children } = props;

	return <ApplicationController pipeline={pipeline}>{children}</ApplicationController>;
};
