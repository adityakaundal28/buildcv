import { render, screen } from "@testing-library/react";
import { sampleCv } from "@/lib/cv/sample";
import { emptyCv } from "@/lib/cv/schema";
import { CvSheet } from "./cv-sheet";
import { dateRange } from "./parts";
import { templates } from "./registry";

describe("CvSheet", () => {
  it.each(templates.map((template) => template.id))("renders the %s template with standard headings", (id) => {
    render(<CvSheet cv={sampleCv} settings={{ templateId: id }} />);
    expect(screen.getByRole("heading", { level: 1, name: "Amara Okafor" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Work Experience" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
    expect(screen.getByText(/Lead a team of 8 advisers/)).toBeInTheDocument();
  });

  it("falls back to the first template for an unknown id", () => {
    const { container } = render(<CvSheet cv={sampleCv} settings={{ templateId: "nope" }} />);
    expect(container.querySelector(".cv-ledger")).not.toBeNull();
  });

  it("renders an empty CV without empty sections", () => {
    render(<CvSheet cv={emptyCv()} settings={{ templateId: "ledger" }} />);
    expect(screen.queryByRole("heading", { name: "Work Experience" })).toBeNull();
  });
});

describe("dateRange", () => {
  it("formats ranges", () => {
    expect(dateRange("2019", "2022")).toBe("2019 to 2022");
    expect(dateRange("2022", "", true)).toBe("2022 to Present");
    expect(dateRange("", "2018")).toBe("2018");
  });
});
