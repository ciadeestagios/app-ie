import path from "node:path";

/** Camadas do Atomic Design, da mais baixa para a mais alta. */
export const layers = ["atoms", "molecules", "organisms", "templates"] as const;

export type Layer = (typeof layers)[number];

export type SourceFile = { path: string; content: string };

export type Violation = {
  file: string;
  specifier: string;
  fileLayer: Layer;
  importedLayer: Layer;
};

const IMPORT_PATTERN =
  /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g;

const LAYER_PATTERN = new RegExp(
  `^src/components/(${layers.join("|")})(?:/|$)`
);

function extractImports(content: string): string[] {
  return Array.from(content.matchAll(IMPORT_PATTERN), (match) => match[1]);
}

/** Camada à qual um caminho (relativo à raiz do projeto) pertence, se houver. */
function layerOfPath(filePath: string): Layer | null {
  const match = filePath.match(LAYER_PATTERN);
  return (match?.[1] as Layer) ?? null;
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

function isTestFile(filePath: string) {
  return (
    /(^|\/)__tests__\//.test(filePath) || /\.test\.[tj]sx?$/.test(filePath)
  );
}

function isSameOrHigher(layer: Layer, reference: Layer) {
  return layers.indexOf(layer) >= layers.indexOf(reference);
}

function findFileViolations({ path: filePath, content }: SourceFile) {
  const fileLayer = layerOfPath(filePath);
  if (!fileLayer || isTestFile(filePath)) return [];

  return extractImports(content).flatMap((specifier): Violation[] => {
    const importedPath = resolveImportPath(filePath, specifier);
    const importedLayer = importedPath && layerOfPath(importedPath);
    if (!importedLayer || !isSameOrHigher(importedLayer, fileLayer)) return [];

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
