import { findLayerViolations, type SourceFile } from "@/architecture/layers";

const file = (path: string, ...imports: string[]): SourceFile => ({
  path,
  content: imports.map((i) => `import x from "${i}";`).join("\n"),
});

describe("findLayerViolations", () => {
  it("aceita imports que descem de camada", () => {
    const files = [
      file("src/components/atoms/a.tsx", "react", "@/lib/utils"),
      file("src/components/molecules/m.tsx", "@/components/atoms/a"),
      file(
        "src/components/organisms/o.tsx",
        "@/components/atoms/a",
        "../molecules/m"
      ),
      file(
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
    const violations = findLayerViolations([file(path, specifier)]);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: path, specifier });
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
      file("src/components/atoms/__tests__/button.test.tsx", "../button"),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });
});
