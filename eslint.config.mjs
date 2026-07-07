// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

/** 全局基础配置：JS 推荐规则 + TS 推荐规则 */
export const baseConfig = defineConfig([
  globalIgnores(['**/dist', '**/node_modules', '**/build']),
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
    ],
  },
]);

export default baseConfig;
