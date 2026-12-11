import React from 'react';
import type { BufferGeometry, InstancedMesh, Material } from 'three';

import { TORI_NAME } from '@/scenes/helmet/constants';

export interface IToriProps {
	ref?: React.Ref<InstancedMesh>;
	geometry: BufferGeometry;
	material: Material;
	/** How many tori the mesh can draw. */
	capacity: number;
}

/** The ring of tori: one instanced mesh draws them all. */
export const Tori = (props: IToriProps) => {
	const { ref, geometry, material, capacity } = props;

	return (
		<instancedMesh
			ref={ref}
			name={TORI_NAME}
			args={[undefined, undefined, capacity]}
			geometry={geometry}
			material={material}
			castShadow
			receiveShadow
		/>
	);
};
