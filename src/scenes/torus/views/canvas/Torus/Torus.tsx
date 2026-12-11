import { extend, type ThreeEvent } from '@react-three/fiber';
import React from 'react';
import type { BufferGeometry, Mesh } from 'three';

import { TORUS_NAME } from '@/scenes/torus/constants';
import { TORUS_COLOR } from '@/shared/constants';
import { FadingPhongMaterial } from '@/shared/materials';

const FadingMaterial = extend(FadingPhongMaterial);

export interface ITorusProps {
	ref?: React.Ref<Mesh>;
	geometry: BufferGeometry;
	onClick: (event: ThreeEvent<MouseEvent>) => void;
}

/** A single torus. It fades on its own, so it has a material of its own. */
export const Torus = (props: ITorusProps) => {
	const { ref, geometry, onClick } = props;

	return (
		<mesh ref={ref} name={TORUS_NAME} geometry={geometry} castShadow receiveShadow onClick={onClick}>
			<FadingMaterial color={TORUS_COLOR} />
		</mesh>
	);
};
