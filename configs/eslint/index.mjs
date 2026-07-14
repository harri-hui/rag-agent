// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

/**
 * Framework-agnostic JavaScript and TypeScript linting baseline.
 * Runtime-specific globals and framework plugins belong to each consumer.
 */
const baseConfig = defineConfig([
  globalIgnores(['**/dist', '**/node_modules', '**/build', '**/coverage']),
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [eslint.configs.recommended],
  },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended],
  },
]);

export default baseConfig;
