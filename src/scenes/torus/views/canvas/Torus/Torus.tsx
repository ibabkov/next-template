import React from 'react';
import type { BufferGeometry, Mesh } from 'three';

import { TORUS_COLOR } from '@/shared/constants';

export interface ITorusProps {
	ref?: React.Ref<Mesh>;
	geometry: BufferGeometry;
}

/** A single torus. It fades on its own, so it has a material of its own. */
export const Torus = (props: ITorusProps) => {
	const { ref, geometry } = props;

	return (
		<mesh ref={ref} castShadow receiveShadow geometry={geometry}>
			<meshPhongMaterial color={TORUS_COLOR} />
		</mesh>
	);
};
