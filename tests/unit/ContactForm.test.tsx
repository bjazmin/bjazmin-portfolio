import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "../../app/components/ContactForm";

const LINKEDIN = "https://www.linkedin.com/in/example";

async function fillAndSend() {
  await userEvent.type(screen.getByLabelText("Your name"), "Sam");
  await userEvent.type(screen.getByLabelText(/Your email/), "sam@example.com");
  await userEvent.type(screen.getByLabelText("Message"), "Hello!");
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
}

describe("contact form", () => {
  it("points people to LinkedIn when no Formspree ID is set, and sends nothing", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    render(<ContactForm formspreeId="" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(screen.getByText(/isn't connected yet/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open LinkedIn" })).toHaveAttribute("href", LINKEDIN);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows Sending while the message is on its way", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(screen.getByRole("button", { name: "Sending" })).toBeDisabled();
  });

  it("sends the message to Formspree and says thanks", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(await screen.findByText("Message sent.")).toBeInTheDocument();
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://formspree.io/f/abcdwxyz");
    const body = (init as RequestInit).body as FormData;
    expect(body.get("name")).toBe("Sam");
    expect(body.get("email")).toBe("sam@example.com");
    expect(body.get("message")).toBe("Hello!");
    // Without this header Formspree answers with an HTML redirect instead of a status we can check.
    expect(new Headers((init as RequestInit).headers).get("Accept")).toBe("application/json");
  });

  it("sends the honeypot field empty, and keeps it out of reach of keyboards and screen readers", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    const { container } = render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    const trap = container.querySelector<HTMLInputElement>('input[name="_gotcha"]')!;
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap).toHaveAttribute("aria-hidden", "true");
    await fillAndSend();
    await screen.findByText("Message sent.");
    expect(((fetch.mock.calls[0][1] as RequestInit).body as FormData).get("_gotcha")).toBe("");
  });

  it("moves focus to the confirmation, so keyboard and screen reader users know it worked", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(await screen.findByText("Message sent.")).toHaveFocus();
  });

  it("lets people write another message after sending, starting at the name field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    await userEvent.click(await screen.findByRole("button", { name: "Write another message" }));
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
    expect(screen.getByLabelText("Your name")).toHaveFocus();
  });

  it("caps how much text each field accepts", () => {
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    expect(screen.getByLabelText("Your name")).toHaveAttribute("maxlength", "100");
    expect(screen.getByLabelText(/Your email/)).toHaveAttribute("maxlength", "254");
    expect(screen.getByLabelText("Message")).toHaveAttribute("maxlength", "5000");
  });

  it("shows an error with a LinkedIn link when Formspree refuses the message", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 500 }));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(await screen.findByText(/didn't send/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open LinkedIn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
    expect(screen.getByLabelText("Message")).toHaveValue("Hello!");
  });

  it("shows an error when the visitor is offline", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("offline"));
    render(<ContactForm formspreeId="abcdwxyz" fallbackUrl={LINKEDIN} />);
    await fillAndSend();
    expect(await screen.findByText(/Check your connection/)).toBeInTheDocument();
  });
});
