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

export function extractImports(content: string): string[] {
  return Array.from(content.matchAll(IMPORT_PATTERN), (match) => match[1]);
}

/** Camada à qual um caminho (relativo à raiz do projeto) pertence, se houver. */
export function layerOfPath(filePath: string): Layer | null {
  const match = filePath.match(LAYER_PATTERN);
  return (match?.[1] as Layer) ?? null;
}

/**
 * Resolve um import para a camada que ele alcança. Cobre o alias `@/` e os
 * imports relativos; pacotes externos não pertencem a nenhuma camada.
 */
export function layerOfImport(
  filePath: string,
  specifier: string
): Layer | null {
  if (specifier.startsWith("@/")) {
    return layerOfPath(path.posix.normalize(`src/${specifier.slice(2)}`));
  }
  // Com `baseUrl: "."`, `src/components/...` também é um import válido.
  if (specifier.startsWith("src/")) {
    return layerOfPath(path.posix.normalize(specifier));
  }
  if (specifier.startsWith(".")) {
    const resolved = path.posix.join(path.posix.dirname(filePath), specifier);
    return layerOfPath(resolved);
  }
  return null;
}

function isTestFile(filePath: string) {
  return (
    /(^|\/)__tests__\//.test(filePath) || /\.test\.[tj]sx?$/.test(filePath)
  );
}

/**
 * Uma camada só pode importar de camadas abaixo dela. Importar da mesma camada
 * ou de uma superior é violação. Arquivos de teste ficam de fora.
 */
export function findLayerViolations(files: SourceFile[]): Violation[] {
  return files.flatMap(({ path: filePath, content }) => {
    const fileLayer = layerOfPath(filePath);
    if (!fileLayer || isTestFile(filePath)) return [];

    return extractImports(content).flatMap((specifier) => {
      const importedLayer = layerOfImport(filePath, specifier);
      if (
        !importedLayer ||
        layers.indexOf(importedLayer) < layers.indexOf(fileLayer)
      ) {
        return [];
      }
      return [{ file: filePath, specifier, fileLayer, importedLayer }];
    });
  });
}
