import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "logs/**", "documents/**", "next-env.d.ts"]),
  {
    rules: {
      // Photos are served by the consent-checked media endpoint, not by the Next.js image optimizer
      "@next/next/no-img-element": "off",
      // React Compiler advice (the compiler is not enabled). It flags the matchMedia, form key and
      // three.js scene code, which is intentional. Keep it visible without failing the check.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
    },
  },
]);
