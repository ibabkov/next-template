import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

// Layers that are plain TypeScript: their tests need no DOM.
// Tests of every other layer render React and run in jsdom.
const NODE_LAYERS = ['ecs', 'stores', 'utils', 'helpers'];

const base = {
	// three's CommonJS entry is deprecated and only re-exports its ES module, so tests load that build directly.
	moduleNameMapper: { '^three$': '<rootDir>/node_modules/three/build/three.module.js' },
};

const projects = [
	{
		...base,
		displayName: 'node',
		testEnvironment: 'node',
		testMatch: [`<rootDir>/src/**/{${NODE_LAYERS.join(',')}}/**/__tests__/**/*.test.ts`],
	},
	{
		...base,
		displayName: 'jsdom',
		testEnvironment: 'jsdom',
		testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}'],
		testPathIgnorePatterns: [`/(${NODE_LAYERS.join('|')})/`],
		setupFiles: ['<rootDir>/jest.setup.js'],
	},
];

// next/jest resolves one project at a time, so each project gets the Next.js transform and module mocks.
export default async () => ({
	projects: await Promise.all(projects.map(project => createJestConfig(project)())),
});
