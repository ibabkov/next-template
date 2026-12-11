import { extend } from '@react-three/fiber';
import React from 'react';
import type { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';

import { HELMET_NAME } from '@/scenes/helmet/constants';
import { FadingStandardMaterial } from '@/shared/materials';

const FadingMaterial = extend(FadingStandardMaterial);

export interface IHelmetProps {
	ref?: React.Ref<Mesh>;
	geometry: BufferGeometry;
	/** The model's material. This helmet fades on its own, so it gets a material of its own with the model's textures. */
	modelMaterial: MeshStandardMaterial;
}

/** A single helmet. */
export const Helmet = (props: IHelmetProps) => {
	const { ref, geometry, modelMaterial } = props;

	return (
		<mesh ref={ref} name={HELMET_NAME} geometry={geometry} castShadow receiveShadow>
			<FadingMaterial
				map={modelMaterial.map}
				normalMap={modelMaterial.normalMap}
				roughnessMap={modelMaterial.roughnessMap}
				roughness={modelMaterial.roughness}
				metalnessMap={modelMaterial.metalnessMap}
				metalness={modelMaterial.metalness}
				aoMap={modelMaterial.aoMap}
				emissiveMap={modelMaterial.emissiveMap}
				emissive={modelMaterial.emissive}
			/>
		</mesh>
	);
};
