import { deserialize, serialize } from 'node:v8';

// jsdom has no structuredClone, which koota calls when it creates a world.
globalThis.structuredClone ??= value => deserialize(serialize(value));

// Tells React that tests wrap updates in act(), as the React Three Fiber test renderer does.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// jsdom has no Web Audio. This stand-in lets three.js build its sound objects and decode a sound file to an empty buffer.
class FakeAudioNode {
	gain = { value: 1, setTargetAtTime() {} };
	playbackRate = { value: 1, setTargetAtTime() {} };
	detune = { value: 0, setTargetAtTime() {} };
	connect() {
		return this;
	}
	disconnect() {}
	start() {}
	stop() {}
}

globalThis.AudioContext = class {
	currentTime = 0;
	state = 'running';
	destination = new FakeAudioNode();
	listener = { setPosition() {}, setOrientation() {} };
	createGain = () => new FakeAudioNode();
	createBufferSource = () => new FakeAudioNode();
	resume = async () => {};
	decodeAudioData(data, onDecoded) {
		const buffer = { duration: 0, length: data.byteLength };

		onDecoded?.(buffer);

		return Promise.resolve(buffer);
	}
};
