import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

/** Layer rules from docs/ARCHITECTURE.md. */
const forbid = (files, group, message) => ({
  files,
  ignores: ['**/*.test.*'],
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] },
})

const FEATURES = ['profile', 'recommendation', 'comparison', 'upgrade-plan', 'share']

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, reactHooks.configs.flat.recommended],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    // Rule 1 of CLAUDE.md: no magic strings or numbers.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.*', 'src/config/**', 'src/i18n/**'],
    rules: {
      '@typescript-eslint/no-magic-numbers': [
        'error',
        { ignore: [-1, 0, 1], ignoreTypeIndexes: true, ignoreNumericLiteralTypes: true },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXText[value=/[A-Za-z]/]',
          message: 'Visible texts belong in src/i18n, in every language.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(aria-label|title|placeholder|label|unit|alt)$/] > Literal[value=/./]',
          message: 'Visible texts belong in src/i18n, in every language.',
        },
        { selector: 'TSEnumDeclaration', message: 'Use an `as const` object.' },
      ],
    },
  },
  forbid(
    ['src/domain/**'],
    [
      'react',
      'react-dom',
      '**/i18n/**',
      '**/data/**',
      '**/services/**',
      '**/components/**',
      '**/features/**',
    ],
    'The domain is pure TypeScript.',
  ),
  forbid(
    ['src/services/**', 'src/data/**', 'src/lib/**'],
    ['react', 'react-dom', '**/components/**', '**/features/**', '**/app/**'],
    'This layer must not depend on React.',
  ),
  forbid(
    ['src/components/**'],
    ['**/domain/**', '**/data/**', '**/services/**', '**/features/**', '**/app/**'],
    'Generic components know nothing about stigmas.',
  ),
  ...FEATURES.map((name) =>
    forbid(
      [`src/features/${name}/**`],
      [...FEATURES.filter((other) => other !== name).map((other) => `**/${other}/**`), '**/app/**'],
      'A feature must not import another feature.',
    ),
  ),
  prettier,
])
