import js from '@eslint/js'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import reactHooks from 'eslint-plugin-react-hooks'

/** @type {import('eslint').Linter.Config[]} */
export default [
  js.configs.recommended,
  {
    // `eslint-disable` tamamen yasak (2026-12-22): yorum etkisizdir ve uyarı
    // basar, CI'daki `--max-warnings 0` onu hataya çevirir.
    linterOptions: { noInlineConfig: true },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      // TypeScript
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true }],
      'no-unused-vars': 'off',

      // TypeScript'in kendisi tanimsiz degiskeni zaten yakalar; no-undef ise
      // tip-uzayindaki isimleri (HTMLDivElement, React, IntersectionObserver)
      // gormedigi icin toplu false-positive uretir — ilk gercek `npm run lint`
      // kosusunda 128 sahte hatanin tamami buydu. typescript-eslint'in
      // belgelenmis onerisi: TS dosyalarinda kapat.
      'no-undef': 'off',

      // General
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
    },
  },
  {
    // React Compiler kurallari (2026-12-15): sablonlardaki eslint-config-next
    // bunlari kosuyordu, kok lint kosmuyordu — Ajan Panosu turundaki dort yeni
    // bilesen kokte temiz gecip sablon kopyasinda 5 hata verdi (Date.now
    // cizimde, efekt icinde setState, cizimde bilesen uretme).
    files: ['snippets/**/*.{ts,tsx}', 'packages/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/purity': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/static-components': 'error',
      // 2026-12-22: sablon lint'i bunlari da kosar; `add-ui.mjs --all` 21 hata veriyordu.
      'react-hooks/refs': 'error',
      'react-hooks/immutability': 'error',
      'react-hooks/preserve-manual-memoization': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    // Flat config'te `dist/` YALNIZCA kok seviyedeki dist'i eslesitirir —
    // packages/@ahmet/ui/dist bu yuzden lint'lenip 57 sahte hata uretiyordu.
    // Ic ice dizinler icin `**/` oneki sart.
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/coverage/**',
      '**/*.config.js',
      '**/*.config.ts',
      'templates/**',
    ],
  },
]
