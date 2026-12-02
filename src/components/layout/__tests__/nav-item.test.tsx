import { render, screen } from "@testing-library/react";
import { Home } from "lucide-react";

import { NavItem } from "@/components/layout/nav-item";

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("lang=en"),
}));

describe("NavItem", () => {
  it("renderiza o link com o lang atual", () => {
    render(<NavItem href="/" label="Início" icon={Home} />);

    const link = screen.getByRole("link", { name: "Início" });
    expect(link).toHaveAttribute("href", "/?lang=en");
    expect(link).not.toHaveAttribute("aria-current");
  });

  it("marca o item ativo", () => {
    render(<NavItem href="/" label="Início" icon={Home} active />);

    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });
});
