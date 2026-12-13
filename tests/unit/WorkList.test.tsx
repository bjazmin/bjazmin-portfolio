import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkList from "../../app/components/WorkList";
import type { Stack, Work } from "../../app/content";

// A complete Work, so a new required field fails to compile here instead of being cast away
const make = (title: string, tags: Stack[]): Work => ({ title, tags, years: "2024", body: "", stack: tags.join(", ") });

const work = [make("Invoice Engine", ["Kotlin", "PostgreSQL"]), make("Settlements", ["Kotlin", "Camunda"]), make("Dashboard", ["TypeScript"])];
const filters: Stack[] = ["Kotlin", "Camunda", "TypeScript"];

const titles = () => within(screen.getByRole("list")).getAllByRole("heading").map((h) => h.textContent);

describe("stack filter", () => {
  it("shows every project to start with", () => {
    render(<WorkList work={work} filters={filters} />);
    expect(titles()).toEqual(["Invoice Engine", "Settlements", "Dashboard"]);
    expect(screen.getByText("3 projects")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Everything" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows only matching projects when a stack is picked", async () => {
    render(<WorkList work={work} filters={filters} />);
    await userEvent.click(screen.getByRole("button", { name: "Kotlin" }));
    expect(titles()).toEqual(["Invoice Engine", "Settlements"]);
    expect(screen.getByText("2 of 3 projects use Kotlin")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kotlin" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Everything" })).toHaveAttribute("aria-pressed", "false");
  });

  it("switches between stacks and back to everything", async () => {
    render(<WorkList work={work} filters={filters} />);
    await userEvent.click(screen.getByRole("button", { name: "Camunda" }));
    expect(titles()).toEqual(["Settlements"]);
    await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
    expect(titles()).toEqual(["Dashboard"]);
    await userEvent.click(screen.getByRole("button", { name: "Everything" }));
    expect(titles()).toHaveLength(3);
  });

  it("shows a project's headline figure, or a fallback line when it has none", () => {
    const withFigure: Work = { ...make("Invoice Engine", ["Kotlin"]), figure: "A$27M", figureNote: "invoiced in 2025" };
    render(<WorkList work={[withFigure, make("Plumbing", ["Kotlin"])]} filters={filters} />);
    const [first, second] = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(within(first).getByText("A$27M")).toBeInTheDocument();
    expect(within(first).getByText("invoiced in 2025")).toBeInTheDocument();
    expect(within(second).getByText("Quiet, essential plumbing")).toBeInTheDocument();
  });
});
