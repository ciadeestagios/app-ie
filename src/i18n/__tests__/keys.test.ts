import {
  compareMessages,
  findEmptyMessages,
  flattenMessages,
} from "@/i18n/keys";

describe("flattenMessages", () => {
  it("achata chaves aninhadas", () => {
    expect(flattenMessages({ a: { b: "1", c: { d: "2" } }, e: "3" })).toEqual({
      "a.b": "1",
      "a.c.d": "2",
      e: "3",
    });
  });
});

describe("compareMessages", () => {
  const reference = { "a.b": "x", c: "y" };

  it("não acusa nada quando as chaves batem", () => {
    expect(compareMessages(reference, { "a.b": "1", c: "2" })).toEqual({
      missing: [],
      extra: [],
      empty: [],
    });
  });

  it("acusa chave que falta", () => {
    expect(compareMessages(reference, { c: "2" }).missing).toEqual(["a.b"]);
  });

  it("acusa chave que sobra", () => {
    const result = compareMessages(reference, { "a.b": "1", c: "2", z: "3" });

    expect(result.extra).toEqual(["z"]);
  });

  it("acusa valor vazio", () => {
    const result = compareMessages(reference, { "a.b": " ", c: "2" });

    expect(result.empty).toEqual(["a.b"]);
  });
});

describe("findEmptyMessages", () => {
  it("devolve as chaves com valor vazio ou só espaços", () => {
    expect(findEmptyMessages({ a: "", b: "  ", c: "ok" })).toEqual(["a", "b"]);
  });
});
