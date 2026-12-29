import { readFileSync } from 'node:fs';

// No test reaches the network. A JSON file under public/ is read from the disk, the way the server would serve it.
globalThis.fetch = async url => {
	const text = readFileSync(`public${url}`, 'utf8');

	return { ok: true, status: 200, json: async () => JSON.parse(text) };
};
