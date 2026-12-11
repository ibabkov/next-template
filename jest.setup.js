import { deserialize, serialize } from 'node:v8';

// jsdom has no structuredClone, which koota calls when it creates a world.
globalThis.structuredClone ??= value => deserialize(serialize(value));
