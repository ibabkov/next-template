import React from 'react';
import type { BufferGeometry } from 'three';

import { TITLE_COLOR, TITLE_NAME, TITLE_POSITION, TITLE_ROTATION } from '@/scenes/helmet/constants';

export interface ITitleProps {
	geometry: BufferGeometry;
}

/** The scene's title, as letters lying on the ground. */
export const Title = (props: ITitleProps) => {
	const { geometry } = props;

	return (
		<mesh name={TITLE_NAME} geometry={geometry} position={TITLE_POSITION} rotation={TITLE_ROTATION} castShadow receiveShadow>
			<meshStandardMaterial color={TITLE_COLOR} />
		</mesh>
	);
};
