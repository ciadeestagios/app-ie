import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/.jest/jest.setup.ts"],
  moduleDirectories: ["node_modules", "<rootDir>/"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/__tests__/**"],
};

// O next/jest ignora quase todo o node_modules na transformação. O next-intl e
// o use-intl (e as dependências deles) só publicam ESM, então entram na lista
// de pacotes que o próprio next/jest já exclui do ignorado.
const ESM_PACKAGES = [
  "next-intl",
  "use-intl",
  "@formatjs",
  "intl-messageformat",
];
// Início da lista de pacotes que o next/jest transforma mesmo em node_modules.
const NEXT_TRANSFORMED_LIST_START = "(geist|";

export default async function config() {
  const jestConfig = await createJestConfig(customJestConfig)();
  let patched = false;

  const transformIgnorePatterns = (
    jestConfig.transformIgnorePatterns ?? []
  ).map((pattern: string) => {
    if (!pattern.includes(NEXT_TRANSFORMED_LIST_START)) return pattern;
    patched = true;
    return pattern.replace(
      NEXT_TRANSFORMED_LIST_START,
      `(${ESM_PACKAGES.join("|")}|geist|`
    );
  });

  // Se o next/jest mudar esse padrão, falha aqui, e não como um erro de ESM
  // solto nos testes.
  if (!patched) {
    throw new Error(
      "jest.config.ts: o padrão de transformIgnorePatterns do next/jest mudou."
    );
  }

  return { ...jestConfig, transformIgnorePatterns };
}
