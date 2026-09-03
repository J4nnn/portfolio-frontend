// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const eslintConfigPrettier = require('eslint-config-prettier');

module.exports = tseslint.config(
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
      // This project deliberately has no `app-` HTML-selector rule violations
      // today, but pin the convention so a future component/directive can't
      // silently drift from it (angular.json's schematics.prefix: "app").
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      // NOT enabling @angular-eslint/component-class-suffix /
      // directive-class-suffix (only in angular.configs.tsAll, not
      // tsRecommended): every class here is a bare name (Hero, Navbar, not
      // HeroComponent) on purpose, matching the Angular team's own v20+
      // guidance that the *Component suffix is no longer recommended — see
      // that rule's own doc comment in @angular-eslint/eslint-plugin.

      // requires every promise executor/handler to be typed `void`-safe;
      // this codebase already awaits or .subscribe()s consistently and the
      // one deliberate exception (route-transition's fire-and-forget
      // navigation subscribe) reads clearer without an explicit `void`.
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      // Angular's own DI/HttpClient/Router types are frequently `any` at the
      // edges (e.g. HttpErrorResponse.error, JSON.parse results); require
      // narrowing at genuine boundaries but don't fight every third-party type.
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    // Build-time scripts run standalone via `bun scripts/*.ts`, outside the
    // Angular tsconfig project graph — lint them without type information
    // rather than wiring a third tsconfig just for two files.
    files: ['scripts/**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },
  eslintConfigPrettier,
);
