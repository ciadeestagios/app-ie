import { findLayerViolations, type SourceFile } from "@/architecture/layers";

const sourceFile = (path: string, ...imports: string[]): SourceFile => ({
  path,
  content: imports.map((i) => `import x from "${i}";`).join("\n"),
});

describe("findLayerViolations", () => {
  it("aceita imports que descem de camada", () => {
    const files = [
      sourceFile("src/components/atoms/a.tsx", "react", "@/lib/utils"),
      sourceFile("src/components/molecules/m.tsx", "@/components/atoms/a"),
      sourceFile(
        "src/components/organisms/o.tsx",
        "@/components/atoms/a",
        "../molecules/m"
      ),
      sourceFile(
        "src/components/templates/t.tsx",
        "@/components/organisms/o",
        "@/components/molecules/m",
        "@/components/atoms/a"
      ),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });

  it.each([
    [
      "atom importa molecule",
      "src/components/atoms/a.tsx",
      "@/components/molecules/m",
    ],
    [
      "atom importa outro atom",
      "src/components/atoms/a.tsx",
      "@/components/atoms/b",
    ],
    [
      "atom importa organism por caminho relativo",
      "src/components/atoms/a.tsx",
      "../organisms/o",
    ],
    [
      "atom importa atom por caminho relativo",
      "src/components/atoms/a.tsx",
      "./b",
    ],
    [
      "molecule importa molecule",
      "src/components/molecules/m.tsx",
      "@/components/molecules/n",
    ],
    [
      "molecule importa organism",
      "src/components/molecules/m.tsx",
      "@/components/organisms/o",
    ],
    ["organism importa organism", "src/components/organisms/o.tsx", "./p"],
    [
      "organism importa template",
      "src/components/organisms/o.tsx",
      "@/components/templates/t",
    ],
    ["template importa template", "src/components/templates/t.tsx", "./u"],
  ])("falha quando %s", (_name, path, specifier) => {
    const violations = findLayerViolations([sourceFile(path, specifier)]);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: path, specifier });
  });

  it.each([
    ["alias com ..", "@/components/atoms/../molecules/m"],
    ["prefixo src/", "src/components/molecules/m"],
  ])("detecta import por %s", (_name, specifier) => {
    const violations = findLayerViolations([
      sourceFile("src/components/atoms/a.tsx", specifier),
    ]);

    expect(violations).toHaveLength(1);
  });

  it("detecta import em várias linhas, de tipo e re-export nomeado", () => {
    const violations = findLayerViolations([
      {
        path: "src/components/atoms/a.tsx",
        content: [
          'import {\n  A,\n  B,\n} from "@/components/molecules/m";',
          'import type { T } from "@/components/organisms/o";',
          'export { C } from "../templates/t";',
        ].join("\n"),
      },
    ]);

    expect(violations).toHaveLength(3);
  });

  it("detecta import dinâmico e re-export", () => {
    const violations = findLayerViolations([
      {
        path: "src/components/atoms/a.tsx",
        content:
          'const m = await import("@/components/organisms/o");\nexport * from "../molecules/m";',
      },
    ]);

    expect(violations).toHaveLength(2);
  });

  it("ignora arquivos de teste", () => {
    const files = [
      sourceFile("src/components/atoms/__tests__/button.test.tsx", "../button"),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });
});
