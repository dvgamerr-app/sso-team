import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.{js,vue}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        defineNuxtPlugin: 'readonly',
        useRuntimeConfig: 'readonly',
        useHead: 'readonly',
        useRoute: 'readonly',
        useRouter: 'readonly',
        useAsyncData: 'readonly',
        useLoadingIndicator: 'readonly',
        useCookie: 'readonly',
        useSsoCookies: 'readonly',
        navigateTo: 'readonly',
      },
    },
  },
]
