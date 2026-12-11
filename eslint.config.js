import eslint from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

import { elements, files, policies } from './eslint/boundaries.js';
import { callBans } from './eslint/callBans.js';
import { testGuardrails } from './eslint/tests.js';

export default tseslint.config(
	{
		ignores: ['.next/**', 'node_modules/**', 'dist/**'],
	},
	{
		files: ['src/**/*.{ts,tsx,js,jsx}'],
		extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
		plugins: {
			'@next/next': nextPlugin,
			boundaries,
			'react-hooks': reactHooks,
		},
		settings: {
			// Resolves the @/ alias, so the boundaries plugin sees which layer an import lands in.
			'import/resolver': { typescript: { alwaysTryTypes: true } },
			'boundaries/elements': elements,
			'boundaries/files': files,
			'boundaries/legacy-templates': false,
		},
		rules: {
			...nextPlugin.configs.recommended.rules,
			...nextPlugin.configs['core-web-vitals'].rules,
			...reactHooks.configs.recommended.rules,
			'@typescript-eslint/interface-name-prefix': 'off',
			'@typescript-eslint/explicit-function-return-type': 'off',
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
			'newline-before-return': 'error',
			'comma-dangle': ['error', 'always-multiline'],
			'boundaries/dependencies': ['error', { default: 'disallow', checkAllOrigins: true, policies }],
			'boundaries/no-unknown-files': 'error',
		},
	},
	...callBans,
	...testGuardrails,
	prettierConfig,
);
