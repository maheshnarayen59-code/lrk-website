import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "legacy-static/**",
      "scripts/**",
      "next-env.d.ts",
      "public/**",
    ],
  },
];

export default eslintConfig;
