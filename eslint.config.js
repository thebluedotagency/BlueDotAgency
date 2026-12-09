import js from '@eslint/js';
import eslintReact from '@eslint-react/eslint-plugin';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

const browserCode = ['src/**/*.{js,jsx}'];
const nodeCode = ['api/**/*.js', 'scripts/**/*.mjs', '*.config.js'];

export default [
  {ignores: ['dist/**', 'node_modules/**', 'security-reports/**']},
  js.configs.recommended,

  // Every file: plain JavaScript habits.
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {ecmaFeatures: {jsx: true}},
    },
    linterOptions: {reportUnusedDisableDirectives: 'error'},
    rules: {
      'no-unused-vars': ['error', {argsIgnorePattern: '^_', ignoreRestSiblings: true}],
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'no-console': ['warn', {allow: ['warn', 'error']}],
      'no-param-reassign': 'error',
      'no-implicit-coercion': ['error', {allow: ['!!']}],
      'no-throw-literal': 'error',
      'no-promise-executor-return': 'error',
    },
  },

  // Browser code: only browser globals, so Node-only APIs (process, require) fail lint here.
  {
    files: browserCode,
    languageOptions: {globals: globals.browser},
  },
  {...eslintReact.configs.recommended, files: browserCode},
  {...jsxA11y.configs.recommended, files: browserCode},
  {...reactHooks.configs.flat.recommended, files: browserCode},
  {...reactRefresh.configs.vite, files: browserCode},
  {
    files: browserCode,
    rules: {
      // react-hooks (the official plugin) already reports these; don't report them twice.
      ...Object.fromEntries(
        [
          'error-boundaries',
          'exhaustive-deps',
          'purity',
          'rules-of-hooks',
          'set-state-in-effect',
          'set-state-in-render',
          'static-components',
          'unsupported-syntax',
          'use-memo',
        ].map((rule) => [`@eslint-react/${rule}`, 'off']),
      ),
    },
  },
  {
    // The decorative marquees repeat the same items on purpose, so the position is the only stable key.
    files: ['src/site/Visuals.jsx'],
    rules: {'@eslint-react/no-array-index-key': 'off'},
  },

  // Node code: the Vercel function, build scripts and config files.
  {
    files: nodeCode,
    languageOptions: {globals: globals.node},
  },
  {
    // Command-line scripts print progress on purpose.
    files: ['scripts/**/*.mjs'],
    rules: {'no-console': 'off'},
  },
];
