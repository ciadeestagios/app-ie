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

// O next/jest ignora quase todo o node_modules na transformação; o next-intl e
// o use-intl (e as dependências deles) só publicam ESM, então saem dessa lista de ignorados.
const ESM_PACKAGES = [
  "next-intl",
  "use-intl",
  "@formatjs",
  "intl-messageformat",
];
const NEXT_IGNORE =
  "/node_modules/(?!.pnpm)(?!(geist|next/dist/client|next/dist/shared/lib|next/src/client|next/src/shared/lib)/)";

export default async function config() {
  const jestConfig = await createJestConfig(customJestConfig)();
  return {
    ...jestConfig,
    transformIgnorePatterns: (jestConfig.transformIgnorePatterns ?? []).map(
      (pattern: string) =>
        pattern === NEXT_IGNORE
          ? `/node_modules/(?!.pnpm)(?!(${ESM_PACKAGES.join("|")}|geist|next/dist/client|next/dist/shared/lib|next/src/client|next/src/shared/lib)/)`
          : pattern
    ),
  };
}
