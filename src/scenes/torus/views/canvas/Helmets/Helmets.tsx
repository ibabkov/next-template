import React from 'react';
import type { BufferGeometry, InstancedMesh, Material } from 'three';

import { HELMETS_NAME } from '@/scenes/torus/constants';

export interface IHelmetsProps {
	ref?: React.Ref<InstancedMesh>;
	geometry: BufferGeometry;
	material: Material;
	/** How many helmets the mesh can draw. */
	capacity: number;
}

/** The ring of helmets: one instanced mesh draws them all. */
export const Helmets = (props: IHelmetsProps) => {
	const { ref, geometry, material, capacity } = props;

	return (
		<instancedMesh
			ref={ref}
			name={HELMETS_NAME}
			args={[undefined, undefined, capacity]}
			geometry={geometry}
			material={material}
			castShadow
			receiveShadow
		/>
	);
};
