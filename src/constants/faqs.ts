export const faqs = [
  {
    q: "What resume formats do you support?",
    a: "We support PDF and DOCX files up to 10MB. Image-only or scanned PDFs are not supported.",
  },
  {
    q: "How does the ATS score work?",
    a: "Shortlist uses extracted resume text to estimate readability, keyword match, and section quality. It does not inspect visual layout or reproduce an employer?s ATS, and scores do not predict hiring outcomes.",
  },
  {
    q: "Is my resume data private?",
    a: "Resume text and the job description are sent to Groq to generate feedback. Reports are saved in this browser for your signed-in account, not synced across devices. You can clear saved reports from the dashboard. Avoid uploading sensitive information you do not want processed.",
  },
  {
    q: "Can I test one resume against multiple jobs?",
    a: "Yes. Each job description creates a separate analysis so you can see how your resume performs for different roles.",
  },
  {
    q: "Does Shortlist rewrite my resume?",
    a: "Shortlist gives AI rewrite suggestions for summaries, bullet points, and skills, but you stay in control of what gets changed.",
  },
  {
    q: "Is Shortlist free?",
    a: "Yes. Shortlist is free to use, with no paid plans or subscription. Temporary request limits may apply to keep the service available.",
  },
] as const;