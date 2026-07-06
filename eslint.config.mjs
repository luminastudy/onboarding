import nextPlugin from '@next/eslint-plugin-next';
import recommendedIncremental from 'eslint-config-agent/recommended-incremental';

export default [
  {
    ignores: ['.next/**', 'node_modules/**', 'dist/**', 'out/**', 'build/**'],
  },
  ...recommendedIncremental,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
];
