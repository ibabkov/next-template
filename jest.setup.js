import { deserialize, serialize } from 'node:v8';

// jsdom has no structuredClone, which koota calls when it creates a world.
globalThis.structuredClone ??= value => deserialize(serialize(value));

// Tells React that tests wrap updates in act(), as the React Three Fiber test renderer does.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
