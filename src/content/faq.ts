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
    question: "How do I make a resume or CV online for free?",
    answer:
      "Open the online CV builder, pick a template, fill in your details step by step and watch the live preview update. When you are happy, download it as PDF, Word or plain text. It takes a few minutes and costs nothing.",
  },
  {
    question: "Can I edit my resume as a PDF?",
    answer:
      "Yes. Upload your PDF or Word file to Fix my CV. We read the text, score it and suggest rewrites you accept or reject, then you download an editable version. This is the quickest way to edit a resume PDF online for free.",
  },
  {
    question: "How do I edit a resume on Indeed?",
    answer:
      "On Indeed, open your profile and choose the resume section to change the text there. If you want better wording and layout, download your resume from Indeed, upload it to Fix my CV, improve it, then upload the new file back to Indeed.",
  },
  {
    question: "Is this an AI CV generator?",
    answer:
      "It uses AI to suggest sharper wording for your profile and job bullets. You stay in control: you accept or reject every suggestion, and the AI never invents employers, dates or numbers.",
  },
  {
    question: "When will I receive my BTC?",
    answer:
      "After you complete all the tasks (the 7-day streak) and submit your BTC address, your prize will be credited within 48 hours. If it has not been credited after that, please raise a ticket using the Raise a ticket button on this page and we will look into it.",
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
