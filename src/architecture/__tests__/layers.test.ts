import { findLayerViolations, type SourceFile } from "@/architecture/layers";

const sourceFile = (path: string, ...imports: string[]): SourceFile => ({
  path,
  content: imports
    .map((specifier) => `import x from "${specifier}";`)
    .join("\n"),
});

const atom = "src/components/atoms/a.tsx";

describe("findLayerViolations", () => {
  describe("imports permitidos", () => {
    it.each([
      ["atom importa pacote e utilitário", atom, ["react", "@/lib/utils"]],
      [
        "molecule importa atom",
        "src/components/molecules/m.tsx",
        ["@/components/atoms/a"],
      ],
      [
        "organism importa atom e molecule",
        "src/components/organisms/o.tsx",
        ["@/components/atoms/a", "../molecules/m"],
      ],
      [
        "template importa todas as camadas abaixo",
        "src/components/templates/t.tsx",
        [
          "@/components/organisms/o",
          "@/components/molecules/m",
          "@/components/atoms/a",
        ],
      ],
    ])("%s", (_name, path, imports) => {
      expect(findLayerViolations([sourceFile(path, ...imports)])).toEqual([]);
    });
  });

  describe("imports proibidos", () => {
    it.each([
      ["atom importa molecule", atom, "@/components/molecules/m"],
      ["atom importa outro atom", atom, "@/components/atoms/b"],
      ["atom importa organism por caminho relativo", atom, "../organisms/o"],
      ["atom importa atom por caminho relativo", atom, "./b"],
      ["alias com ..", atom, "@/components/atoms/../molecules/m"],
      ["prefixo src/", atom, "src/components/molecules/m"],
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
  });

  describe("formas de import", () => {
    it.each([
      ["em várias linhas", 'import {\n  A,\n  B,\n} from "../molecules/m";'],
      ["de tipo", 'import type { T } from "../molecules/m";'],
      ["efeito colateral", 'import "../molecules/m";'],
      ["re-export nomeado", 'export { C } from "../molecules/m";'],
      ["re-export total", 'export * from "../molecules/m";'],
      ["dinâmico", 'const m = await import("../molecules/m");'],
      ["dinâmico com crase", "const m = await import(`../molecules/m`);"],
      ["require", 'const m = require("../molecules/m");'],
    ])("detecta import %s", (_name, content) => {
      const violations = findLayerViolations([{ path: atom, content }]);

      expect(violations).toHaveLength(1);
      expect(violations[0]).toMatchObject({ specifier: "../molecules/m" });
    });

    it.each([
      ["comentário de linha", '// import x from "../molecules/m";'],
      ["comentário de bloco", '/* import x from "../molecules/m"; */'],
      [
        "texto dentro de string",
        'const s = "import x from \\"../molecules/m\\"";',
      ],
    ])("ignora import em %s", (_name, content) => {
      expect(findLayerViolations([{ path: atom, content }])).toEqual([]);
    });
  });

  it("ignora arquivos de teste", () => {
    const files = [
      sourceFile("src/components/atoms/__tests__/button.test.tsx", "../button"),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });
});
