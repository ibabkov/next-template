import type { NodeMaterial } from 'three/webgpu';

import { fadingShadow, instancedOpacity, instancedVisibility } from '@/shared/shaders';

/** Makes the material of an instanced set fade each instance on its own, shadow included. Returns the same material. */
export function fadePerInstance<Material extends NodeMaterial>(material: Material) {
	material.transparent = true;
	material.opacityNode = instancedOpacity;
	material.maskNode = instancedVisibility;
	material.castShadowNode = fadingShadow(instancedOpacity);

	return material;
}
