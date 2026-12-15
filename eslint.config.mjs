import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier/flat';
import prettierPlugin from 'eslint-plugin-prettier';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';

export default defineConfig([
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    '.env',
    'public/**',
  ]),
  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    plugins: {
      prettier: prettierPlugin,
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'prettier/prettier': [
        'warn',
        { singleQuote: true, jsxSingleQuote: true, tabWidth: 2 },
      ],
      'simple-import-sort/imports': 'warn',
      'simple-import-sort/exports': 'warn',
      'no-useless-constructor': 0,
      'no-loop-func': 0,
    },
  },
  {
    // TypeScript handles these for .ts/.tsx via typescript-eslint.
    files: ['**/*.{js,mjs,cjs}'],
    rules: {
      'no-unused-vars': ['warn'],
      'no-undef': ['warn'],
      'no-unused-expressions': ['warn'],
    },
  },
  // Must be last: turns off stylistic rules that conflict with Prettier.
  prettierConfig,
]);
