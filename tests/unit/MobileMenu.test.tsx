import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MobileMenu from "../../app/components/MobileMenu";

const links = [
  { href: "#work", label: "Work" },
  { href: "/beyond/", label: "Beyond work", current: true },
];

describe("phone menu", () => {
  it("starts closed and opens with the button", async () => {
    render(<MobileMenu links={links} />);
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Work" })).not.toBeInTheDocument();
    await userEvent.click(button);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Work" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Beyond work" })).toHaveAttribute("aria-current", "page");
  });

  it("closes when a link is chosen", async () => {
    render(<MobileMenu links={links} />);
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    await userEvent.click(screen.getByRole("link", { name: "Work" }));
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("closes on Escape and gives focus back to the button", async () => {
    render(<MobileMenu links={links} />);
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    screen.getByRole("link", { name: "Work" }).focus();
    await userEvent.keyboard("{Escape}");
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});
