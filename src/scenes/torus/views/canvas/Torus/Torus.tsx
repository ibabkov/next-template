import type { ThreeEvent } from '@react-three/fiber';
import React from 'react';
import type { BufferGeometry, Material, Mesh } from 'three';

import { TORUS_NAME } from '@/scenes/torus/constants';

export interface ITorusProps {
	ref?: React.Ref<Mesh>;
	geometry: BufferGeometry;
	/** A material of the torus's own, as it fades on its own. */
	material: Material;
	onClick: (event: ThreeEvent<MouseEvent>) => void;
}

/** A single torus. */
export const Torus = (props: ITorusProps) => {
	const { ref, geometry, material, onClick } = props;

	return <mesh ref={ref} name={TORUS_NAME} geometry={geometry} material={material} castShadow receiveShadow onClick={onClick} />;
};
