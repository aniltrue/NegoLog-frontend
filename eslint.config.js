import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";

export default [
    {ignores: ["dist"]},
    js.configs.recommended,
    {
        files: ["src/**/*.{js,jsx}"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: {...globals.browser, ...globals.vitest, __APP_VERSION__: "readonly"},
            parserOptions: {ecmaFeatures: {jsx: true}}
        },
        plugins: {"react-hooks": reactHooks},
        rules: {
            // Existing pages rely on effects that read other state; report them, but do not fail the lint.
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",
            "no-unused-vars": ["warn", {args: "none", varsIgnorePattern: "^[A-Z_]"}],
            "no-prototype-builtins": "off"
        }
    }
];
