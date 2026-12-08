import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

// Formatting and general linting belong to Biome. ESLint only runs the rules Biome cannot:
// type-aware promise checks and the Playwright plugin.
export default tseslint.config(
  {
    ignores: ['node_modules', 'app', 'playwright-report', 'test-results', 'blob-report', 'allure-*'],
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { projectService: true },
    },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },
  {
    files: ['tests/**/*.ts', 'src/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-skipped-test': ['error', { allowConditional: true }],
      'playwright/expect-expect': ['error', { assertFunctionNames: ['expect*'] }],
      'playwright/no-standalone-expect': 'off',
    },
  },
);
