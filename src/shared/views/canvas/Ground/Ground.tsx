import React from 'react';
import type { Material } from 'three';

import { GROUND_POSITION, GROUND_ROTATION, GROUND_SIZE } from '@/shared/constants';

export interface IGroundProps {
	material: Material;
}

/** A flat plane under the objects, which receives their shadows. */
export const Ground = (props: IGroundProps) => {
	const { material } = props;

	return (
		<mesh receiveShadow material={material} position={GROUND_POSITION} rotation={GROUND_ROTATION}>
			<planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
		</mesh>
	);
};
