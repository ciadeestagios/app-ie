import path from "node:path";
import ts from "typescript";

import layersConfig from "./layers.json";

/**
 * Camadas do Atomic Design, da mais baixa para a mais alta. A lista mora no
 * JSON porque o `eslint.config.mjs` lê a mesma fonte.
 */
export const layers: readonly Layer[] = layersConfig.layers;

export type Layer = string;

export type SourceFile = { path: string; content: string };

export type Violation = {
  file: string;
  specifier: string;
  fileLayer: Layer;
  importedLayer: Layer;
};

const LAYER_PATTERN = new RegExp(
  `^src/components/(${layers.join("|")})(?:/|$)`
);

/**
 * Lê os imports pelo parser do TypeScript, que ignora comentários e strings e
 * cobre `import`, `export ... from`, `import()` (inclusive com crase) e
 * `require`.
 */
function extractImports(content: string): string[] {
  return ts
    .preProcessFile(content, true, true)
    .importedFiles.map((imported) => imported.fileName);
}

/** Camada à qual um caminho (relativo à raiz do projeto) pertence, se houver. */
function layerOfPath(filePath: string): Layer | null {
  // O grupo do regex só captura nomes de `layers`.
  return filePath.match(LAYER_PATTERN)?.[1] ?? null;
}

/**
 * Caminho, relativo à raiz do projeto, que um import alcança. Cobre o alias
 * `@/`, o prefixo `src/` (válido por causa do `baseUrl: "."`) e os imports
 * relativos. Pacotes externos não têm caminho no projeto.
 */
function resolveImportPath(filePath: string, specifier: string): string | null {
  if (specifier.startsWith("@/")) {
    return path.posix.normalize(`src/${specifier.slice(2)}`);
  }
  if (specifier.startsWith("src/")) {
    return path.posix.normalize(specifier);
  }
  if (specifier.startsWith(".")) {
    return path.posix.join(path.posix.dirname(filePath), specifier);
  }
  return null;
}

/** Espelha os `ignores` do `eslint.config.mjs`: testes ficam fora da regra. */
function isTestFile(filePath: string): boolean {
  return (
    /(^|\/)__tests__\//.test(filePath) || /\.test\.[tj]sx?$/.test(filePath)
  );
}

/** Importar de uma camada igual ou superior à do arquivo é proibido. */
function isForbiddenImport(imported: Layer, importer: Layer): boolean {
  return layers.indexOf(imported) >= layers.indexOf(importer);
}

function findFileViolations({ path: filePath, content }: SourceFile) {
  const fileLayer = layerOfPath(filePath);
  if (!fileLayer || isTestFile(filePath)) return [];

  return extractImports(content).flatMap((specifier): Violation[] => {
    const importedPath = resolveImportPath(filePath, specifier);
    const importedLayer = importedPath ? layerOfPath(importedPath) : null;
    if (!importedLayer || !isForbiddenImport(importedLayer, fileLayer)) {
      return [];
    }

    return [{ file: filePath, specifier, fileLayer, importedLayer }];
  });
}

/**
 * Uma camada só pode importar de camadas abaixo dela. Importar da mesma camada
 * ou de uma superior é violação. Arquivos de teste ficam de fora.
 */
export function findLayerViolations(files: SourceFile[]): Violation[] {
  return files.flatMap(findFileViolations);
}
