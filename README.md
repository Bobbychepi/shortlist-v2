# Shortlist

Shortlist is an AI-powered resume analysis platform that helps job seekers understand how well their resume matches a specific job description.

Users can upload a resume, provide a job description, and receive a structured analysis with a match score, ATS compatibility score, strengths, missing skills, keyword insights, and improvement recommendations.

## Features
* Resume upload support for PDF and DOCX files
* Job description analysis
* Resume-to-job match scoring
* ATS compatibility scoring
* Keyword and skill gap detection
* Strengths and improvement recommendations
* Saved analysis history in browser storage
* Dashboard with score statistics and timeline chart
* Recent analysis history with quick access to past reports
* Responsive dark-mode interface
* Authentication with Clerk

## Tech Stack
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Clerk Authentication
- Groq SDK
- Motion
- Lucide React
- Recharts
- Radix UI Accordion
- PDF parsing with `pdf2json`
- DOCX parsing with `mammoth`
- Code quality with ESLint and Prettier

## How It Works
1. The user uploads a resume in PDF or DOCX format.
2. The user pastes a target job description.
3. The API extracts text from the resume.
4. The resume and job description are sent to the AI analysis service.
5. The system generates match scores, ATS feedback, skills analysis, and recommendations.
6. Results are saved locally in browser storage.
7. The dashboard displays saved analyses, statistics, and score history.

## Future Improvements
* Cloud database storage
* User profile and saved resumes
* Job application tracker
* Cover letter generator
* Resume version comparison
* Shareable analysis reports
* More detailed ATS keyword scoring

## Author
Bobby Chepi
Full-Stack Software Developer

## License
This project is for portfolio and educational purposes.


## Local setup and checks

Use Node.js 24 LTS. Copy `.env.example` to `.env.local` and configure Clerk and Groq. Never commit credentials.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm start
```

`npm run test:ai` makes two real Groq requests with fictional PDF/DOCX fixtures. It verifies extraction and the actual API handler with authentication stubbed in the test harness only. It does not test a real Clerk sign-in session. The normal `npm test` mocks Groq and checks authentication rejection, validation, failure handling, throttling, and account-scoped storage. Tests do not create user accounts.

## Deployment requirements

- Configure **production** Clerk publishable/secret keys, the deployment domain, allowed origins and redirect URLs in Clerk. The local configuration used for verification contains development keys.
- Configure `GROQ_API_KEY`; the default model is `openai/gpt-oss-120b`. Set `GROQ_MODEL` only to a model that supports JSON mode. Never prefix server secrets with `NEXT_PUBLIC_`.
- Use a Node.js host with at least a 60-second request duration and a request-body allowance above 10 MB. A host with a smaller upload limit requires lowering the advertised and enforced file limit or adding direct object-storage uploads.
- Configure shared rate limiting at the host/WAF for `/api/analyze` before scaling to multiple instances. The built-in three-requests-per-minute-per-account limiter is process-local and resets on restart. Set Groq spend/usage limits.
- Allow outbound HTTPS to Clerk, Groq and Google Fonts during the build. Runtime analysis needs Clerk/Groq connectivity.
- On the final HTTPS domain, verify sign-up, sign-in, sign-out, both upload formats, invalid uploads, results, reopening a saved report, clearing reports and print-to-PDF. Verify authentication returns to the requested page after sign-in.
- Reports are stored per account **in the browser**, capped at 50, with memory fallback when storage is blocked/full. They are not encrypted, synced across devices, or guaranteed to survive browser cleanup. Legacy unowned reports are not shown to any account.
- Shortlist is free; billing, subscriptions, team accounts and public report sharing are not implemented or advertised.
- Scores and rewrites are AI estimates, not guarantees. Review rewrites for factual accuracy. The parser analyzes extracted text, not visual resume layout; scanned/image-only PDFs are unsupported.

Do not treat a successful build as a substitute for the final deployed sign-in and upload checks.
