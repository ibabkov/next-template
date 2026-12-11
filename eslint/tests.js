/**
 * Test guardrails: a test may break only when behaviour breaks, never because code was rearranged.
 */
import jest from 'eslint-plugin-jest';
import testingLibrary from 'eslint-plugin-testing-library';

import { EVERYWHERE } from './callBans.js';
import { message } from './message.js';

const BROWSER_GLOBALS = '/^(window|document|navigator|console|performance)$/';
const TEST_OR_HOOK =
	':matches(CallExpression[callee.name=/^(it|test|beforeEach|afterEach|beforeAll|afterAll)$/], CallExpression[callee.object.name=/^(it|test)$/])';

const MOCK_PROJECT_MODULE = {
	selector: "CallExpression[callee.object.name='jest'][callee.property.name=/^(mock|doMock)$/][arguments.0.value=/^(\\.|@\\/)/]",
	message: message(
		'Tests cannot mock project modules.',
		'a mocked module hides real behaviour, so the test keeps passing while the feature is broken.',
		'use the real world, stores and views; fake only browser and network boundaries.',
	),
};

const SPY_ON_PROJECT_CODE = {
	selector: `CallExpression[callee.object.name='jest'][callee.property.name='spyOn']:not([arguments.0.name=${BROWSER_GLOBALS}]):not([arguments.0.object.name=${BROWSER_GLOBALS}])`,
	message: message(
		'Tests can spy only on browser globals: window, document, navigator, console, performance.',
		'a spy on project code asserts how the code works inside, not what it does.',
		'assert on the result: a trait, the store state, the rendered output or a callback passed as a prop.',
	),
};

const MOCK_INSIDE_TEST = {
	selector: `${TEST_OR_HOOK} CallExpression[callee.object.name='jest'][callee.property.name=/^(fn|spyOn)$/]`,
	message: message(
		'Tests and hooks cannot create mocks inline.',
		'a mock declared once, in a known place, is reused and easy to find.',
		'write a function declaration at the end of the file, or in testing/ when several files need it, and call it here.',
	),
};

const STATEMENT_AFTER_FUNCTION = {
	selector: 'Program > FunctionDeclaration ~ :not(FunctionDeclaration)',
	message: message(
		'Function declarations go at the end of a test file.',
		'helpers and mocks are then always found in the same place, below the tests.',
		'move this statement above the first function declaration.',
	),
};

const LOOKUP_BY_POSITION = {
	selector: 'MemberExpression[computed=true][object.property.name=/^(children|allChildren)$/]',
	message: message(
		'Tests cannot pick scene objects by position.',
		'the order of children changes when the scene is rearranged, not when behaviour breaks.',
		'give the object a name for the purpose and find it by that name.',
	),
};

const SNAPSHOT = message(
	'Tests cannot use snapshots.',
	'a snapshot of markup or of the scene graph fails on every structural change and says nothing about behaviour.',
	'assert on the values that matter.',
);

export const testGuardrails = [
	{
		files: ['src/**/__tests__/**/*.{ts,tsx}'],
		plugins: { jest, 'testing-library': testingLibrary },
		rules: {
			'no-restricted-syntax': [
				'error',
				...EVERYWHERE,
				MOCK_PROJECT_MODULE,
				SPY_ON_PROJECT_CODE,
				MOCK_INSIDE_TEST,
				STATEMENT_AFTER_FUNCTION,
				LOOKUP_BY_POSITION,
			],
			'jest/no-focused-tests': 'error',
			'jest/no-disabled-tests': 'error',
			'jest/expect-expect': 'error',
			'jest/no-restricted-matchers': [
				'error',
				{
					toMatchSnapshot: SNAPSHOT,
					toMatchInlineSnapshot: SNAPSHOT,
					toThrowErrorMatchingSnapshot: SNAPSHOT,
					toThrowErrorMatchingInlineSnapshot: SNAPSHOT,
				},
			],
			'testing-library/no-node-access': 'error',
			'testing-library/no-container': 'error',
		},
	},
];
