import { readFileSync } from 'node:fs';

// No test reaches the network. A file under public/ is read from the disk, the way the server would serve it.
// three.js's loaders ask with a Request object, so a minimal one exists as well.
globalThis.Request ??= class {
	constructor(url) {
		this.url = url;
	}
};
globalThis.fetch = async request => {
	const url = typeof request === 'string' ? request : request.url;
	const file = readFileSync(`public${url}`);

	return {
		ok: true,
		status: 200,
		statusText: 'OK',
		headers: { get: () => null },
		json: async () => JSON.parse(file.toString('utf8')),
		text: async () => file.toString('utf8'),
		arrayBuffer: async () => file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
	};
};
