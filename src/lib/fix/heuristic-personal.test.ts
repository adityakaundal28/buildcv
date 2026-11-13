/** @jest-environment node */
import { heuristicParse } from "./heuristic-parse";

const CV = `SAKET KUMAR
Address: H.No 12, Village Rampur, Distt. Sirsa, Haryana
Mobile: +91 98765 43210
Email: saket@gmail.com

CAREER OBJECTIVE
To work in a reputed organisation where I can use my skills and grow with the team.

EDUCATIONAL QUALIFICATION
Matriculation CBSE 2016 72%
B.A. Punjab University 2020 65%
Senior Secondary HBSE 2018 70%

WORK EXPERIENCE
Court Clerk, District Court Sirsa
Jan 2021 - Present
- Maintained case files
- Prepared daily cause lists

TECHNICAL SKILLS
MS Word, Typing, Shorthand

PERSONAL PROFILE
Father's Name: Ram Kumar
Date of Birth: 12/05/1998
Nationality: Indian
Languages Known: Hindi, English, Punjabi

DECLARATION
I hereby declare that the above is true.`;

describe("heuristicParse with differently worded headings and personal details", () => {
  const cv = heuristicParse(CV);

  it("keeps the education section, one entry per row", () => {
    expect(cv.education.map((item) => item.qualification)).toEqual([
      "Matriculation CBSE 72%",
      "B.A. Punjab University 65%",
      "Senior Secondary HBSE 70%",
    ]);
  });

  it("keeps the objective as the summary and out of the personal details", () => {
    expect(cv.summary).toMatch(/^To work in a reputed organisation/);
    expect(cv.summary).not.toMatch(/Date of Birth/);
  });

  it("reads the address as the location and files other personal lines under their own section", () => {
    expect(cv.basics.location).toContain("Sirsa");
    const personal = cv.custom.find((section) => section.title === "Personal details");
    expect(personal?.items).toEqual(["Father's Name: Ram Kumar", "Date of Birth: 12/05/1998", "Nationality: Indian"]);
  });

  it("takes languages from the personal details", () => {
    expect(cv.languages.map((item) => item.name)).toEqual(["Hindi", "English", "Punjabi"]);
  });
});
