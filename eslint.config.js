const js = require("@eslint/js");
const globals = require("globals");
const babelParser = require("@babel/eslint-parser");
const reactPlugin = require("eslint-plugin-react");

module.exports = [
  {
    ignores: ["node_modules/**", "public/**"]
  },
  {
    files: ["app/**/*.js"],
    languageOptions: {
      parser: babelParser,
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-react"]
        },
        ecmaFeatures: {
          jsx: true
        }
      },
      globals: {
        ...globals.browser,
        ...globals.jest,
        __API_HOST__: "readonly",
        __API_PORT__: "readonly",
        __LOGIN__: "readonly",
        __SITE_TITLE__: "readonly"
      }
    },
    plugins: {
      react: reactPlugin
    },
    rules: {
      "max-len": ["error", { code: 150 }],
      "prefer-promise-reject-errors": ["off"],
      "react/jsx-filename-extension": ["off"],
      "no-return-assign": ["off"]
    }
  },
  {
    files: ["server/**/*.js"],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 2018,
      sourceType: "script",
      globals: {
        ...globals.node,
        ...globals.jest,
        Atomics: "readonly",
        SharedArrayBuffer: "readonly"
      }
    },
    rules: {
      ...js.configs.recommended.rules,
      indent: ["error", 2],
      "linebreak-style": ["error", "unix"],
      quotes: ["error", "double"],
      semi: ["error", "always"]
    }
  }
];
