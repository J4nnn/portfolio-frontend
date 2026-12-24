// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const eslintConfigPrettier = require('eslint-config-prettier');

module.exports = defineConfig(
  {
    // Build output, generated assets, and this file itself (plain CJS, not
    // part of any tsconfig project so it can't take type-aware rules).
    ignores: [
      'dist/**',
      '.angular/**',
      'out-tsc/**',
      'coverage/**',
      'public/**',
      'eslint.config.js',
    ],
  },
  {
    // App source: full type-aware linting (needed for e.g. no-floating-promises)
    // plus Angular's recommended rules. Excludes scripts/** below, which isn't
    // part of the tsconfig.app.json / tsconfig.spec.json project graph.
    files: ['src/**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      // Same prefix as angular.json ("prefix": "app").
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
    },
  },
  {
    // Build-time scripts run standalone via `bun scripts/*.ts`, outside the
    // Angular tsconfig project graph, so lint them without type information.
    files: ['scripts/**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
  eslintConfigPrettier,
);
