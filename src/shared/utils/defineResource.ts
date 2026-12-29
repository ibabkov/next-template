import type { Loader, LoadingManager } from 'three';

/** A three.js loader class, such as GLTFLoader. */
export type LoaderClass<Result = unknown> = new (manager?: LoadingManager) => Loader<Result>;

/** A resource that a three.js loader reads from a file. */
export interface IFileResource<Value> {
	readonly kind: 'file';
	readonly loader: LoaderClass<Value>;
	readonly url: string;
	/** Stays for the whole session once it is there, instead of being freed when nobody holds it. */
	readonly keep: boolean;
}

/** A resource that code makes, by itself or from other resources. */
export interface IObjectResource<Value> {
	readonly kind: 'object';
	/** The resources this one is made from. They are ready first, and they stay for as long as this one does. */
	readonly from: readonly Resource<unknown>[];
	readonly create: (...values: never[]) => Value;
	/** Stays for the whole session once it is there, instead of being freed when nobody holds it. */
	readonly keep: boolean;
}

/**
 * The description of one resource: a loaded file, or one object that code makes. It loads and creates nothing.
 * The resource manager looks a resource up by its description, and `Value` is what `useResource` returns for it.
 */
export type Resource<Value> = IFileResource<Value> | IObjectResource<Value>;

/** What each resource of a list delivers, in the order of the list. */
export type ResourceValues<Resources extends readonly Resource<unknown>[]> = {
	[Index in keyof Resources]: Resources[Index] extends Resource<infer Value> ? Value : never;
};

/** Describes a file, as in `defineResource({ loader: GLTFLoader, url: HELMET_MODEL_URL })`. */
export function defineResource<Value>(description: { loader: LoaderClass<Value>; url: string; keep?: boolean }): Resource<Value>;
/**
 * Describes one object that code makes, as in `defineResource({ create: () => new WaterMaterial() })`.
 * `from` lists the resources it is made from, and `create` receives what they deliver, in the same order:
 * `defineResource({ from: [helmetModel], create: gltf => bakeHelmetGeometry(gltf) })`.
 */
export function defineResource<Value, const From extends readonly Resource<unknown>[] = []>(description: {
	from?: From;
	create: (...values: ResourceValues<From>) => Value;
	keep?: boolean;
}): Resource<Value>;
export function defineResource(description: {
	loader?: LoaderClass;
	url?: string;
	from?: readonly Resource<unknown>[];
	create?: (...values: never[]) => unknown;
	keep?: boolean;
}): Resource<unknown> {
	const { loader, url, create, from = [], keep = false } = description;

	if (loader && url !== undefined) return { kind: 'file', loader, url, keep };
	if (create) return { kind: 'object', from, create, keep };

	throw new Error('A resource is described by a loader and a url, or by a create function.');
}
