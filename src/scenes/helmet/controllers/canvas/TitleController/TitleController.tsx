import React from 'react';

import { titleGeometry } from '@/scenes/helmet/resources';
import { Title } from '@/scenes/helmet/views/canvas';
import { useResource } from '@/shared/hooks';

/** Draws the scene's title. It is decoration: no entity stands for it, and nothing moves or fades it. */
export const TitleController = () => {
	const geometry = useResource(titleGeometry);

	return <Title geometry={geometry} />;
};
