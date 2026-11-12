export interface FaqItem {
  question: string;
  answer: string;
}

export const faq: FaqItem[] = [
  {
    question: "Is Build CV really free?",
    answer:
      "Yes. Building, fixing, previewing and downloading are all free. There is no paywall at the download step and no watermark on your file.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can build a CV and download it without signing up. An account is only useful if you want to save CVs and come back to edit them later.",
  },
  {
    question: "What does Fix my CV do with the CV I upload?",
    answer:
      "It reads the text, scores it against a checklist you can see, and suggests a rewrite. You accept or reject each change. As a guest, your file is read to produce the result and is not kept on our servers.",
  },
  {
    question: "Will the rewrite make things up?",
    answer:
      "No. It keeps your employers, dates, qualifications and numbers exactly as you gave them and only improves wording and structure. Where a result would be stronger with a number you have not given, it leaves a highlighted gap such as [add number] for you to fill in.",
  },
  {
    question: "What does ATS-friendly mean?",
    answer:
      "Many employers use applicant tracking systems that read your CV as plain text before a person sees it. Our templates use real selectable text, standard section headings and a simple reading order, so those systems can read them.",
  },
  {
    question: "Which file formats can I download?",
    answer: "PDF, Word (.docx) and plain text.",
  },
  {
    question: "Is there a limit on how much I can use it?",
    answer:
      "The builder, templates and downloads are unlimited. The AI rewrite costs us money each time it runs, so there is a daily fair-use limit. If you reach it, you can carry on the next day.",
  },
];
