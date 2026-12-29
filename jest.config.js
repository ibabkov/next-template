import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

// Layers that are plain TypeScript: their tests need no DOM.
// Tests of every other layer render React and run in jsdom.
const NODE_LAYERS = ['ecs', 'stores', 'utils'];

const base = {
	// Tests load the ES module builds of two packages. three's CommonJS entry is deprecated and only re-exports that build.
	// koota's two CommonJS entries each bundle their own copy of its core, so an entity made by one breaks in the other.
	moduleNameMapper: {
		'^three$': '<rootDir>/node_modules/three/build/three.module.js',
		'^koota$': '<rootDir>/node_modules/koota/dist/index.js',
		'^koota/react$': '<rootDir>/node_modules/koota/dist/react.js',
		// No test downloads a model: the glTF loader is replaced by a fake that delivers a box.
		'^three/addons/loaders/GLTFLoader\\.js$': '<rootDir>/src/shared/testing/FakeGLTFLoader.ts',
		// Nor a font: every character is a square.
		'^three/addons/loaders/FontLoader\\.js$': '<rootDir>/src/shared/testing/FakeFontLoader.ts',
	},
};

const projects = [
	{
		...base,
		displayName: 'node',
		testEnvironment: 'node',
		testMatch: [`<rootDir>/src/**/{${NODE_LAYERS.join(',')}}/**/__tests__/**/*.test.ts`],
		setupFiles: ['<rootDir>/jest.network.js'],
	},
	{
		...base,
		displayName: 'jsdom',
		testEnvironment: 'jsdom',
		testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}'],
		testPathIgnorePatterns: [`/(${NODE_LAYERS.join('|')})/`],
		setupFiles: ['<rootDir>/jest.setup.js', '<rootDir>/jest.network.js'],
	},
];

// next/jest resolves one project at a time, so each project gets the Next.js transform and module mocks.
export default async () => ({
	// Half the cores: with one worker per core, a worker process now and then crashed on a machine that was busy with other work.
	maxWorkers: '50%',
	projects: await Promise.all(projects.map(project => createJestConfig(project)())),
});
