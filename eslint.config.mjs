import js from "@eslint/js";
import tseslint from "typescript-eslint";
import next from "eslint-config-next/core-web-vitals";

export default [
  { ignores: ["**/node_modules/**", "**/dist/**", "**/.next/**", ".tools/**", ".local/**", "apps/godot/.godot/**", "apps/web/next-env.d.ts", "apps/web/public/game/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ["**/*.mjs"], languageOptions: { globals: { process: "readonly", console: "readonly", URL: "readonly", fetch: "readonly" } } },
  ...next.map((config) => ({ ...config, files: ["apps/web/**/*.{ts,tsx,js,mjs}"] })),
  { files: ["apps/web/**/*.{ts,tsx,js,mjs}"], settings: { next: { rootDir: "apps/web/" } } },
];
