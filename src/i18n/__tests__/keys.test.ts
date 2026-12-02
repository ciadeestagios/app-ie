import { diffKeys, flattenMessages } from "@/i18n/keys";

describe("flattenMessages", () => {
  it("achata chaves aninhadas", () => {
    expect(flattenMessages({ a: { b: "1", c: { d: "2" } }, e: "3" })).toEqual({
      "a.b": "1",
      "a.c.d": "2",
      e: "3",
    });
  });
});

describe("diffKeys", () => {
  const base = { "a.b": "x", c: "y" };

  it("não acusa nada quando as chaves batem", () => {
    expect(diffKeys(base, { "a.b": "1", c: "2" })).toEqual({
      missing: [],
      extra: [],
      empty: [],
    });
  });

  it("acusa chave que existe na base e falta no outro idioma", () => {
    expect(diffKeys(base, { c: "2" }).missing).toEqual(["a.b"]);
  });

  it("acusa chave que sobra e valor vazio", () => {
    const result = diffKeys(base, { "a.b": " ", c: "2", z: "3" });

    expect(result.extra).toEqual(["z"]);
    expect(result.empty).toEqual(["a.b"]);
  });
});
