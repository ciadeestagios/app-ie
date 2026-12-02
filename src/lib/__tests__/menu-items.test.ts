import { isItemActive, menuItems } from "@/lib/menu-items";

describe("menuItems", () => {
  it("tem só o item Início, na raiz", () => {
    expect(menuItems).toHaveLength(1);
    expect(menuItems[0]).toMatchObject({ id: "home", href: "/" });
  });
});

describe("isItemActive", () => {
  const home = { href: "/" };
  const trainees = { href: "/estagiarios" };

  it("ativa a raiz só em /", () => {
    expect(isItemActive(home, "/")).toBe(true);
    expect(isItemActive(home, "/estagiarios")).toBe(false);
  });

  it("ativa o item na própria rota e nas filhas", () => {
    expect(isItemActive(trainees, "/estagiarios")).toBe(true);
    expect(isItemActive(trainees, "/estagiarios/123")).toBe(true);
  });

  it("não ativa rotas que só começam com o mesmo texto", () => {
    expect(isItemActive(trainees, "/estagiarios-inativos")).toBe(false);
    expect(isItemActive(trainees, "/")).toBe(false);
  });
});
