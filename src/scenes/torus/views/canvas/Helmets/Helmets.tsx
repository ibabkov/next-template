import React from 'react';
import type { BufferGeometry, InstancedMesh, Material } from 'three';

import { HELMETS_NAME } from '@/scenes/torus/constants';

export interface IHelmetsProps {
	ref?: React.Ref<InstancedMesh>;
	geometry: BufferGeometry;
	material: Material;
	/** How many helmets the mesh can draw. */
	capacity: number;
	/** Called with the slot of the helmet that was clicked. */
	onItemClick: (index: number) => void;
}

/** The ring of helmets: one instanced mesh draws them all. */
export const Helmets = (props: IHelmetsProps) => {
	const { ref, geometry, material, capacity, onItemClick } = props;

	return (
		<instancedMesh
			ref={ref}
			name={HELMETS_NAME}
			args={[undefined, undefined, capacity]}
			geometry={geometry}
			material={material}
			castShadow
			receiveShadow
			onClick={event => event.instanceId !== undefined && onItemClick(event.instanceId)}
		/>
	);
};
