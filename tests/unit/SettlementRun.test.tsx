import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import SettlementRun from "../../app/components/SettlementRun";

const STATES = ["New South Wales", "Victoria", "Tasmania"];

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduce, media: query, addEventListener() {}, removeEventListener() {} }));
}

describe("grid bills panel", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("counts the jurisdictions it was given instead of a fixed number", () => {
    mockReducedMotion(true);
    render(<SettlementRun states={STATES} />);
    expect(screen.getByText("All 3 jurisdictions checked and confirmed")).toBeInTheDocument();
    expect(screen.getAllByText("confirmed ✓")).toHaveLength(3);
  });

  it("runs every bill from waiting to confirmed, then can run again", () => {
    mockReducedMotion(false);
    render(<SettlementRun states={STATES} />);
    act(() => vi.advanceTimersByTime(0));
    expect(screen.getAllByText("waiting")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Running" })).toBeDisabled();

    act(() => vi.runAllTimers());
    expect(screen.getAllByText("confirmed ✓")).toHaveLength(3);
    const again = screen.getByRole("button", { name: "Run it again" });
    expect(again).toBeEnabled();

    act(() => again.click());
    act(() => vi.advanceTimersByTime(0));
    expect(screen.getAllByText("waiting")).toHaveLength(3);
  });

  it("cancels every pending timer when it leaves the page mid-run", () => {
    mockReducedMotion(false);
    const { unmount } = render(<SettlementRun states={STATES} />);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not animate at all for people who ask for reduced motion", () => {
    mockReducedMotion(true);
    render(<SettlementRun states={STATES} />);
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.getByRole("button", { name: "Run it again" })).toBeEnabled();
  });
});
