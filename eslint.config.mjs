import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Hydration-from-storage is our deliberate pattern: a pre-paint script in
    // root layout applies theme/locale before React mounts (no flash), and the
    // providers only sync React state to that already-applied value once on the
    // client. React's own "You Might Not Need an Effect" guidance allows this
    // external-system sync; the new compiler rule flags it generically.
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
