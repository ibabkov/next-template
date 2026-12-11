import { type InstancedMesh, InstancedBufferAttribute } from 'three';

/**
 * The per-instance attribute with the given name on an instanced mesh's geometry: one number for each instance.
 * It is created on first use, with every instance set to `initial`, and lives as long as the geometry.
 */
export function instanceAttributeOf(mesh: InstancedMesh, name: string, initial: number) {
	const existing = mesh.geometry.getAttribute(name);

	if (existing instanceof InstancedBufferAttribute && existing.count >= mesh.count) return existing;

	const attribute = new InstancedBufferAttribute(new Float32Array(mesh.count).fill(initial), 1);

	mesh.geometry.setAttribute(name, attribute);

	return attribute;
}
