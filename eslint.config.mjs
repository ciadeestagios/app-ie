import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginImport from "eslint-plugin-import";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";

/** Camadas do projeto, da mais baixa para a mais alta, com a pasta de cada uma. */
const layerDirs = {
  ui: "src/components/ui",
  layout: "src/components/layout",
  features: "src/features",
};
const layers = Object.keys(layerDirs);

/** Alias (`@/features/x`) e caminhos relativos (`../layout/x`) de uma camada. */
function blockedPaths(layer) {
  const alias = layerDirs[layer].replace(/^src\//, "@/");
  return [alias, `${alias}/**`, `../**/${layer}`, `../**/${layer}/**`];
}

/**
 * Uma camada só importa da própria camada ou de camadas abaixo: os padrões
 * bloqueiam as camadas superiores, por alias (`@/features/x`) ou caminho
 * relativo (`../layout`). O teste `src/__tests__/architecture.test.ts` cobre
 * o mesmo.
 */
// A camada mais alta (`features`) não tem camada acima para bloquear.
const layerRules = layers.slice(0, -1).map((layer, index) => ({
  files: [`${layerDirs[layer]}/**/*.{ts,tsx}`],
  ignores: ["**/__tests__/**", "**/*.test.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: layers.slice(index + 1).map((blocked) => ({
          group: blockedPaths(blocked),
          message: `A camada "${layer}" só pode importar da própria camada ou de camadas abaixo dela.`,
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

  // Não permitir exports default.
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
