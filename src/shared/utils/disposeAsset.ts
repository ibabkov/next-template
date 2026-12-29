import type { BufferGeometry, Material, Object3D, Skeleton, Texture } from 'three';

/** What an object in a loaded file may hold: a mesh has a geometry and its materials, a skinned mesh a skeleton too. */
interface IDrawable extends Object3D {
	geometry?: BufferGeometry;
	material?: Material | Material[];
	skeleton?: Skeleton;
}

/**
 * Frees what a loaded file holds on the GPU. The file may be one texture, geometry or material, an object with
 * children, a video, or a file that keeps its objects in scenes, as a glTF does. Of every object in it, the geometry,
 * the materials with their textures and the skeleton are disposed, and then the object itself.
 *
 * An image bitmap behind a texture is closed as well: three.js leaves that to the app, and a bitmap keeps its memory
 * until it is closed. A closed bitmap cannot be drawn again, so call this only for a file that nothing uses any more.
 */
export function disposeAsset(asset: unknown) {
	if (has<Object3D>(asset, 'isObject3D')) asset.traverse(disposeObject);
	else if (has<Material>(asset, 'isMaterial')) disposeMaterial(asset);
	else if (has<Texture>(asset, 'isTexture')) disposeTexture(asset);
	else if (has<{ dispose: () => void }>(asset, 'dispose')) asset.dispose();
	else if (has<HTMLMediaElement>(asset, 'pause')) stopMedia(asset);
	// A glTF keeps its objects in `scenes`; some other formats have one `scene`.
	else if (has<{ scenes: unknown[] }>(asset, 'scenes')) asset.scenes.forEach(disposeAsset);
	else if (has<{ scene: unknown }>(asset, 'scene')) disposeAsset(asset.scene);
}

/** A video or a sound element is stopped and told to let go of its file, which is how a browser frees one. */
function stopMedia(media: HTMLMediaElement) {
	media.pause();
	media.removeAttribute('src');
	media.load();
}

function disposeObject(object: IDrawable) {
	object.geometry?.dispose();
	object.skeleton?.dispose();
	[object.material ?? []].flat().forEach(disposeMaterial);
	// What the object holds by itself: the instance buffers of an instanced mesh, the shadow map of a light.
	object.dispose();
}

function disposeMaterial(material: Material) {
	// A material's textures are objects of their own, set on its properties: `map`, `normalMap` and so on.
	for (const value of Object.values(material)) if (has<Texture>(value, 'isTexture')) disposeTexture(value);

	material.dispose();
}

function disposeTexture(texture: Texture) {
	texture.dispose();

	// One image, or the six of a cube texture. Of the kinds of image, a bitmap and a video frame can be closed.
	for (const image of [texture.source.data].flat()) if (has<{ close: () => void }>(image, 'close')) image.close();
}

/** Whether the value is an object with the given property. three.js marks its classes with such a flag, as in `isTexture`. */
function has<Shape>(value: unknown, property: keyof Shape & string): value is Shape {
	return typeof value === 'object' && value !== null && property in value;
}
