import { fireEvent, render, screen, within } from "@testing-library/react";
import { DRAFT_KEY } from "@/lib/builder/storage";
import { sampleCv } from "@/lib/cv/sample";
import { defaultSettings } from "@/lib/cv/schema";
import { Builder } from "./builder";

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

beforeEach(() => window.localStorage.clear());

function preview() {
  return within(screen.getByRole("region", { name: "CV preview" }));
}

describe("Builder", () => {
  it("shows typed details in the live preview", async () => {
    render(<Builder />);
    fireEvent.click(await screen.findByRole("button", { name: /Next: Details/ }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Priya Nair" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "priya@example.com" } });
    expect(preview().getByRole("heading", { level: 1, name: "Priya Nair" })).toBeInTheDocument();
    expect(preview().getByText("priya@example.com")).toBeInTheDocument();
  });

  it("restores a saved draft and its step", async () => {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ cv: sampleCv, settings: defaultSettings, step: 5 }));
    render(<Builder />);
    expect(await screen.findByRole("heading", { name: "Review and download" })).toBeInTheDocument();
    expect(preview().getByRole("heading", { level: 1, name: "Amara Okafor" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Download PDF/ })).toBeInTheDocument();
  });

  it("resets to an empty CV on the first step when confirmed", async () => {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ cv: sampleCv, settings: defaultSettings, step: 5 }));
    const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
    render(<Builder />);
    await screen.findByRole("heading", { name: "Review and download" });

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(preview().getByRole("heading", { level: 1, name: "Amara Okafor" })).toBeInTheDocument();

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("heading", { name: "Choose a template" })).toBeInTheDocument();
    expect(preview().queryByText("Amara Okafor")).not.toBeInTheDocument();
    confirm.mockRestore();
  });

  it("adds a job with a suggested bullet", async () => {
    render(<Builder />);
    fireEvent.click(await screen.findByRole("button", { name: /Experience/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add a job" }));
    fireEvent.change(screen.getByLabelText("Job title"), { target: { value: "Warehouse operative" } });
    fireEvent.click(screen.getByRole("button", { name: /Completed weekly stock checks/ }));
    expect(preview().getByText(/Completed weekly stock checks/)).toBeInTheDocument();
  });
});
