import path from "node:path";

/**
 * Camadas do projeto, da mais baixa para a mais alta, com a pasta de cada uma:
 * `ui` (peças genéricas), `layout` (a casca) e `features` (telas e domínios).
 */
export const layerDirs = {
  ui: "src/components/ui",
  layout: "src/components/layout",
  features: "src/features",
} as const;

export type Layer = keyof typeof layerDirs;

export const layers = Object.keys(layerDirs) as Layer[];

export type SourceFile = { path: string; content: string };

export type Violation = {
  file: string;
  specifier: string;
  fileLayer: Layer;
  importedLayer: Layer;
};

const IMPORT_PATTERN =
  /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g;

export function extractImports(content: string): string[] {
  return Array.from(content.matchAll(IMPORT_PATTERN), (match) => match[1]);
}

/** Camada à qual um caminho (relativo à raiz do projeto) pertence, se houver. */
export function layerOfPath(filePath: string): Layer | null {
  return (
    layers.find(
      (layer) =>
        filePath === layerDirs[layer] ||
        filePath.startsWith(`${layerDirs[layer]}/`)
    ) ?? null
  );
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
    return layerOfPath(`src/${specifier.slice(2)}`);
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
 * Uma camada só pode importar da própria camada ou de camadas abaixo dela.
 * Importar de uma camada superior é violação. Arquivos de teste ficam de fora.
 */
export function findLayerViolations(files: SourceFile[]): Violation[] {
  return files.flatMap(({ path: filePath, content }) => {
    const fileLayer = layerOfPath(filePath);
    if (!fileLayer || isTestFile(filePath)) return [];

    return extractImports(content).flatMap((specifier) => {
      const importedLayer = layerOfImport(filePath, specifier);
      if (
        !importedLayer ||
        layers.indexOf(importedLayer) <= layers.indexOf(fileLayer)
      ) {
        return [];
      }
      return [{ file: filePath, specifier, fileLayer, importedLayer }];
    });
  });
}
