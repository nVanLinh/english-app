module.exports = {
  env: { es2020: true, node: true },
  extends: [
    'eslint:recommended'
  ],
  // parser: '@babel/eslint-parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    requireConfigFile: false,
    allowImportExportEverywhere: true
  },
  plugins: [],
  rules: {
    // Common
    "no-console": "error",
    "no-lonely-if": "warn",
    "no-unused-vars": "warn",
    "no-trailing-spaces": "warn",
    "no-multi-spaces": "warn",
    "no-multiple-empty-lines": "warn",
    "space-before-blocks": ["error", "always"],
    "object-curly-spacing": [1, "always"],
    indent: ["warn", 2],
    // semi: [1, "never"],
    quotes: ["error", "double"],
    "array-bracket-spacing": 1,
    "linebreak-style": 0,
    "no-unexpected-multiline": "warn",
    "keyword-spacing": 1,
    // "comma-dangle": 1,
    "comma-spacing": 1,
    "arrow-spacing": 1,
  }
}