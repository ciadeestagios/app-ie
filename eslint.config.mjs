import { readFileSync } from "node:fs";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginImport from "eslint-plugin-import";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";

/** Camadas do Atomic Design, da mais baixa para a mais alta (fonte única). */
const { layers } = JSON.parse(
  readFileSync(
    new URL("./src/architecture/layers.json", import.meta.url),
    "utf8"
  )
);

/**
 * Uma camada só importa de camadas abaixo: os padrões bloqueiam a própria
 * camada e as superiores, por alias (`@/components/x`) ou caminho relativo
 * (`../x`). Um import relativo para a mesma camada (`./x`) não é pego aqui:
 * só o teste `src/__tests__/architecture.test.ts` cobre esse caso.
 */
const layerRules = layers.map((layer, index) => ({
  files: [`src/components/${layer}/**/*.{ts,tsx}`],
  ignores: ["**/__tests__/**", "**/*.test.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: layers.slice(index).map((blocked) => ({
          group: [`**/${blocked}`, `**/${blocked}/**`],
          message: `A camada "${layer}" só pode importar de camadas abaixo dela.`,
        })),
      },
    ],
  },
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  eslintConfigPrettier,
  eslintPluginPrettierRecommended,

  // Exports nomeados facilitam a busca e a refatoração.
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      import: eslintPluginImport,
    },
    rules: {
      "import/no-default-export": "error",
    },
    ignores: [
      // Arquivos especiais do Next.js.
      "src/app/**/{layout,error,not-found,page,robots,sitemap}.{ts,tsx}",
      // O next-intl exige o export default.
      "src/i18n/request.ts",
      // Arquivos de configuração.
      "next.config.ts",
      "jest.config.ts",
    ],
  },

  ...layerRules,

  globalIgnores([".next/**", "build/**", "node_modules/**", "coverage/**"]),
]);

export default eslintConfig;
