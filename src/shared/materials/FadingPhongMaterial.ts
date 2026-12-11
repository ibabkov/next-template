import { reference } from 'three/tsl';
import { MeshPhongNodeMaterial, type MeshPhongNodeMaterialParameters } from 'three/webgpu';

import { fadingShadow } from '@/shared/shaders';

/** A Phong material for a mesh that fades on its own: as its opacity goes down, so does its shadow. */
export class FadingPhongMaterial extends MeshPhongNodeMaterial {
	constructor(parameters?: MeshPhongNodeMaterialParameters) {
		super(parameters);

		this.transparent = true;
		// The shadow pass draws with a material of its own, so the opacity is read from this material by reference.
		this.castShadowNode = fadingShadow(reference('opacity', 'float', this));
	}
}
