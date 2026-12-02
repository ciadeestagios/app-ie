import {
  findLayerViolations,
  layerOfPath,
  type SourceFile,
} from "@/architecture/layers";

const file = (path: string, ...imports: string[]): SourceFile => ({
  path,
  content: imports.map((i) => `import x from "${i}";`).join("\n"),
});

describe("layerOfPath", () => {
  it("reconhece as três camadas", () => {
    expect(layerOfPath("src/components/ui/button.tsx")).toBe("ui");
    expect(layerOfPath("src/components/layout/app-shell.tsx")).toBe("layout");
    expect(layerOfPath("src/features/welcome/welcome-message.tsx")).toBe(
      "features"
    );
  });

  it("ignora o que está fora das camadas", () => {
    expect(layerOfPath("src/lib/utils.ts")).toBeNull();
    expect(layerOfPath("src/components/ui-kit/x.tsx")).toBeNull();
  });
});

describe("findLayerViolations", () => {
  it("aceita imports para a mesma camada e para camadas abaixo", () => {
    const files = [
      file("src/components/ui/a.tsx", "react", "@/lib/utils", "./b"),
      file("src/components/layout/l.tsx", "@/components/ui/a", "./m"),
      file(
        "src/features/welcome/w.tsx",
        "@/components/ui/a",
        "@/components/layout/l",
        "./x"
      ),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });

  it.each([
    ["ui importa layout", "src/components/ui/a.tsx", "@/components/layout/l"],
    ["ui importa feature", "src/components/ui/a.tsx", "@/features/welcome/w"],
    [
      "ui importa layout por caminho relativo",
      "src/components/ui/a.tsx",
      "../layout/l",
    ],
    [
      "layout importa feature",
      "src/components/layout/l.tsx",
      "@/features/welcome/w",
    ],
    [
      "layout importa feature por caminho relativo",
      "src/components/layout/l.tsx",
      "../../features/welcome/w",
    ],
  ])("falha quando %s", (_name, path, specifier) => {
    const violations = findLayerViolations([file(path, specifier)]);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: path, specifier });
  });

  it("detecta import dinâmico e re-export", () => {
    const violations = findLayerViolations([
      {
        path: "src/components/ui/a.tsx",
        content:
          'const m = await import("@/features/welcome/w");\nexport * from "../layout/l";',
      },
    ]);

    expect(violations).toHaveLength(2);
  });

  it("ignora arquivos de teste", () => {
    const files = [
      file("src/components/ui/__tests__/button.test.tsx", "../button"),
      file("src/components/ui/__tests__/x.test.tsx", "@/features/welcome/w"),
    ];

    expect(findLayerViolations(files)).toEqual([]);
  });
});
