import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier";
import { plugin as queryPlugin } from "@tanstack/eslint-plugin-query";

const config = [
  {
    ignores: [".next/**", "node_modules/**", "storybook-static/**", "coverage/**"],
  },
  ...nextCoreWebVitals,
  ...queryPlugin.configs["flat/recommended"],
  prettier,
];

export default config;
