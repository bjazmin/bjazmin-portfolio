import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import SiteHeader from "../../app/components/SiteHeader";
import { profile } from "../../app/content";

const nav = () => screen.getByRole("navigation", { name: "Main" });
const href = (name: string) => within(nav()).getByRole("link", { name }).getAttribute("href");

describe("site header", () => {
  it("on the home page, section links scroll within the page", () => {
    render(<SiteHeader page="home" />);
    expect(href("Case study")).toBe("#launch");
    expect(href("Contact")).toBe("#contact");
    expect(screen.getByRole("link", { name: "jaz" })).toHaveAttribute("href", "#top");
  });

  it("on another page, section links go back to the home page first", () => {
    render(<SiteHeader page="beyond" />);
    expect(href("Case study")).toBe("/#launch");
    expect(href("Contact")).toBe("/#contact");
    expect(screen.getByRole("link", { name: "jaz" })).toHaveAttribute("href", "/");
  });

  it("marks Beyond work as the current page only on that page", () => {
    const { rerender } = render(<SiteHeader page="home" />);
    expect(within(nav()).getByRole("link", { name: "Beyond work" })).not.toHaveAttribute("aria-current");
    rerender(<SiteHeader page="beyond" />);
    expect(within(nav()).getByRole("link", { name: "Beyond work" })).toHaveAttribute("aria-current", "page");
  });

  it("the Resume link downloads the resume file", () => {
    render(<SiteHeader page="home" />);
    const resume = within(nav()).getByRole("link", { name: /Resume/ });
    expect(resume).toHaveAttribute("href", profile.resume);
    expect(resume).toHaveAttribute("download");
  });
});
