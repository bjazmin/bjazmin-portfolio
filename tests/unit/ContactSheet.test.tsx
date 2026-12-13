import { describe, it, expect } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactSheet from "../../app/components/ContactSheet";
import type { Photo } from "../../app/content";

const photo = (caption: string, extra: Partial<Photo> = {}): Photo => ({ src: "", caption, place: "", year: "", pick: false, ...extra });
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

  it("puts photos in film strips of six and circles the picks", () => {
    const many = Array.from({ length: 8 }, (_, i) => photo(`Photo ${i + 1}`, { pick: i === 6 }));
    const { container } = render(<ContactSheet photos={many} />);
    const strips = container.querySelectorAll(".film");
    expect(strips).toHaveLength(2);
    expect(strips[0].querySelectorAll("li")).toHaveLength(6);
    expect(strips[1].querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelectorAll("svg.pick")).toHaveLength(1);
    expect(strips[1].querySelector("svg.pick")).not.toBeNull();
  });

  it("shows an empty frame when a photo has no file yet", async () => {
    render(<ContactSheet photos={[photo("Coming soon")]} />);
    expect(screen.getByText("Frame 1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Coming soon" }));
    expect(within(viewer()).getByText(/No photo here yet/)).toBeInTheDocument();
  });

  it("lazy-loads photos in the grid but loads the one in the viewer straight away", async () => {
    render(<ContactSheet photos={[photo("Ginkgo", { src: "/photos/tokyo-ginkgo.jpg" })]} />);
    expect(screen.getByRole("img", { name: "Ginkgo" })).toHaveAttribute("loading", "lazy");
    await userEvent.click(screen.getByRole("button", { name: "Open frame 1: Ginkgo" }));
    expect(within(viewer()).getByRole("img", { name: "Ginkgo" })).toHaveAttribute("loading", "eager");
  });
});
