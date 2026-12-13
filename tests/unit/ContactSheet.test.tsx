import { describe, it, expect } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactSheet from "../../app/components/ContactSheet";
import type { Photo } from "../../app/content";

const photo = (caption: string, extra: Partial<Photo> = {}): Photo => ({ caption, ...extra });
const photos = [photo("Ginkgo", { place: "Tokyo", year: "2023" }), photo("Fuji"), photo("Flowers")];

const viewer = () => document.querySelector<HTMLDialogElement>('dialog[aria-label="Photo viewer"]')!;

describe("photo viewer", () => {
  it("opens on the frame you pick, with its caption and place", async () => {
    render(<ContactSheet photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Ginkgo" }));
    expect(viewer()).toHaveAttribute("open");
    expect(within(viewer()).getByText("Frame 1 of 3")).toBeInTheDocument();
    expect(within(viewer()).getByText("Ginkgo")).toBeInTheDocument();
    expect(within(viewer()).getByText("Tokyo, 2023")).toBeInTheDocument();
  });

  it("Next and Previous step through the photos and wrap around the ends", async () => {
    render(<ContactSheet photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 3: Flowers" }));
    await userEvent.click(within(viewer()).getByRole("button", { name: /Next/ }));
    expect(within(viewer()).getByText("Frame 1 of 3")).toBeInTheDocument();
    await userEvent.click(within(viewer()).getByRole("button", { name: /Previous/ }));
    expect(within(viewer()).getByText("Frame 3 of 3")).toBeInTheDocument();
    await userEvent.click(within(viewer()).getByRole("button", { name: /Previous/ }));
    expect(within(viewer()).getByText("Frame 2 of 3")).toBeInTheDocument();
  });

  it("arrow keys move between photos too", async () => {
    render(<ContactSheet photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Ginkgo" }));
    within(viewer()).getByRole("button", { name: "Close" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(viewer()).getByText("Frame 2 of 3")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(within(viewer()).getByText("Frame 3 of 3")).toBeInTheDocument();
  });

  it("closing the viewer clears it", async () => {
    render(<ContactSheet photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 2: Fuji" }));
    act(() => viewer().close());
    expect(viewer()).not.toHaveAttribute("open");
    expect(within(viewer()).queryByText(/Frame \d of 3/)).not.toBeInTheDocument();
  });

  it("puts photos in film strips of six and marks the picks for everyone, not just sighted visitors", () => {
    const many = Array.from({ length: 8 }, (_, i) => photo(`Photo ${i + 1}`, { pick: i === 6 }));
    render(<ContactSheet photos={many} />);
    const strip1 = screen.getByRole("list", { name: "Film strip 1" });
    const strip2 = screen.getByRole("list", { name: "Film strip 2" });
    expect(within(strip1).getAllByRole("listitem")).toHaveLength(6);
    expect(within(strip2).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /a favourite/ })).toHaveLength(1);
    expect(within(strip2).getByRole("button", { name: "Open frame 7: Photo 7 (a favourite)" })).toBeInTheDocument();
  });

  it("moves focus into the viewer when it opens, and back to the last frame shown when it closes", async () => {
    render(<ContactSheet photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Ginkgo" }));
    expect(within(viewer()).getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    act(() => viewer().close());
    expect(screen.getByRole("button", { name: "Open frame 2: Fuji" })).toHaveFocus();
  });

  it("thumbnails load the small WebP first and the full photo only on large screens", () => {
    render(<ContactSheet photos={[photo("Ginkgo", { src: "/photos/tokyo-ginkgo.jpg" })]} />);
    const img = screen.getByRole("button", { name: "Open frame 1: Ginkgo" }).querySelector("img")!;
    expect(img).toHaveAttribute("src", "/photos/thumbs/tokyo-ginkgo.webp");
    expect(img).toHaveAttribute("srcset", "/photos/thumbs/tokyo-ginkgo.webp 480w, /photos/tokyo-ginkgo.jpg 1200w");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("shows an empty frame when a photo has no file yet", async () => {
    render(<ContactSheet photos={[photo("Coming soon")]} />);
    expect(screen.getByText("Frame 1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Coming soon" }));
    expect(within(viewer()).getByText(/No photo here yet/)).toBeInTheDocument();
  });

  it("the viewer loads the full photo straight away, not lazily", async () => {
    render(<ContactSheet photos={[photo("Ginkgo", { src: "/photos/tokyo-ginkgo.jpg" })]} />);
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Ginkgo" }));
    const full = within(viewer()).getByRole("img", { name: "Ginkgo" });
    expect(full).toHaveAttribute("src", "/photos/tokyo-ginkgo.jpg");
    expect(full).not.toHaveAttribute("loading", "lazy");
  });
});
