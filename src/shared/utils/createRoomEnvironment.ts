import type { Texture } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PMREMGenerator, type WebGPURenderer } from 'three/webgpu';

/**
 * Renders three.js's built-in room into a reflection map, which PBR materials reflect once it is a scene's environment.
 * It needs no file. The texture belongs to the renderer and is freed with it.
 */
export function createRoomEnvironment(renderer: WebGPURenderer, blur: number): Texture {
	const generator = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const environment = generator.fromScene(room, blur).texture;

	room.dispose();
	generator.dispose();

	return environment;
}
