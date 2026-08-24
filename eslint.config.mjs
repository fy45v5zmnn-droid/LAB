import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored skill/tooling files, not app source.
    ".claude/**",
    // load-log/ is a self-contained Vite app with its own tsconfig and
    // linter; the Next.js config does not apply to it.
    "load-log/**",
  ]),
]);

export default eslintConfig;
