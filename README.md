# ATS CV Builder

A web platform for building text-based resumes and checking common CV content signals. ATS parsing varies by platform; this app does not test a specific ATS. Built with Next.js 14, TypeScript, and Tailwind CSS. CV data is stored in browser localStorage. AI review is optional and sends visible resume text (excluding personal-header name/contact values), contact-field availability, and, if supplied, the job description to OpenAI through the app server.

## Features

- **Editor + Live Preview** — fill in the form and see the result instantly at A4 size.
- **Chronological timelines** — dated entries appear newest first in preview, PDF and text exports, without changing the editor order. Ongoing entries come first; entries with missing or unrecognized dates retain their relative form order after dated entries. Projects have optional date fields.
- **English or Indonesian CV output** — choose a language in Design & Fonts to show section headings and built-in labels (Present, GPA, page numbers) in English or Bahasa Indonesia across preview, PDF, TXT, and Markdown. Entered CV content is not translated.
- **Optional profile photo** — choose Circle, Rounded, Square, or Polaroid frames and adjust its size; optimized in the browser, shown in preview/PDF, and omitted from text exports and AI review. A photo may reduce ATS compatibility.
- **Auto-paginated A4 preview** — content flows into real A4 pages; entries are never split across a page break, so the preview matches the exported PDF.
- **5 resume templates** — Classic, Modern, and Minimal use safer single-column layouts; Academic and Executive are more visual. No template guarantees compatibility with every ATS.
- **Accent color picker** — customize the look without hurting readability.
- **Resume content checklist** — heuristic checks for contact info, summary, action verbs, quantified results, and other common signals; not an ATS parser score.
- **Job matching** — paste a job description to see exact terms found or missing; this is not semantic matching.
- **Optional AI resume review** — enter your own OpenAI API key for a content score and actionable feedback; the key is not saved by the app.
- **PDF and plain-text export** — PDF preserves the visual layout; plain text provides a linear version for text-only application fields. Always check the employer's preferred format.
- **Save & Import Project** — download your entire CV as a `.cvproj.json` file and re-import it anytime to keep editing. Great for keeping multiple CV versions.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3001
```

Production build:

```bash
npm run build
npm start
```

## Best PDF export settings for ATS

1. Click **⬇ Download PDF**.
2. In the print dialog, set the destination to **Save as PDF**.
3. Set **Margins = None** and enable **Background graphics** so the accent color prints.

## Project structure

```
app/
  api/ai-review/route.ts # BYOK OpenAI review endpoint
  layout.tsx        # root layout + metadata
  page.tsx          # main page: toolbar, editor/ATS tabs, preview
  globals.css       # Tailwind + print stylesheet (A4)
components/
  CVForm.tsx        # form editor for every section
  CVDocument.tsx    # CV renderer (5 template variants) + A4 pagination
  ATSPanel.tsx      # content checks, keyword matching, optional AI review
  ui.tsx            # input/section/button primitives
lib/
  types.ts          # CV data types
  store.ts          # Zustand state + localStorage persistence
  atsAnalyzer.ts    # ATS scoring heuristics + keyword analysis
  projectIO.ts      # export/import of .cvproj.json project files
  cvLanguage.ts     # localized CV section headings and built-in output labels
  timeline.ts       # display-only date parsing and chronological ordering
  profilePhoto.ts   # profile-photo data URL validation and size limits
  sampleData.ts     # sample data & empty template
```

## AI review and data handling

AI review is optional and uses a user-provided OpenAI API key; no login is required. The key is held in page memory, sent to the app's review endpoint for the request, and is not written to localStorage or project files. The review uses visible resume text with personal-header name/contact values removed, contact-field availability labels (not their values), and the optional job description. These contents are sent to OpenAI; usage may incur charges, and OpenAI's account and data policies apply. Public production deployments must use HTTPS. Improvement suggestions are shown only when their evidence quote matches supplied resume text or contact metadata. The review score is content guidance, not a specific ATS parser result or a hiring prediction.

## ATS notes

Classic, Modern, and Minimal are the safer single-column layouts. Academic and Executive are more visual. All templates use selectable text, but ATS parsing varies and no layout guarantees compatibility.

## Deployment

Optimized for **Vercel** (zero config for Next.js):

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), **Add New → Project** and import the repo.
3. Keep the defaults (Vercel detects Next.js) and click **Deploy**.

Every subsequent `git push` triggers an automatic deployment.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand
