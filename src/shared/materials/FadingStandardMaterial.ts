import { reference } from 'three/tsl';
import { MeshStandardNodeMaterial, type MeshStandardNodeMaterialParameters } from 'three/webgpu';

import { fadingShadow } from '@/shared/shaders';

/** A PBR material for a mesh that fades on its own: as its opacity goes down, so does its shadow. */
export class FadingStandardMaterial extends MeshStandardNodeMaterial {
	constructor(parameters?: MeshStandardNodeMaterialParameters) {
		super(parameters);

		this.transparent = true;
		// The shadow pass draws with a material of its own, so the opacity is read from this material by reference.
		this.castShadowNode = fadingShadow(reference('opacity', 'float', this));
	}
}
