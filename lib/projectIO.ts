import { CVData, SkillItem } from "./types";
import { emptyCV } from "./sampleData";

export const PROJECT_VERSION = 1;
export const PROJECT_EXT = ".cvproj.json";

export interface ProjectFile {
  app: "ats-cv-builder";
  version: number;
  savedAt: string;
  cv: CVData;
  jobDescription: string;
}

/** Build the JSON payload for a saved project. */
export function buildProject(cv: CVData, jobDescription: string): ProjectFile {
  return {
    app: "ats-cv-builder",
    version: PROJECT_VERSION,
    savedAt: new Date().toISOString(),
    cv,
    jobDescription,
  };
}

export function slugify(name: string): string {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return base || "resume";
}

/** Trigger a browser download of the project as a .cvproj.json file. */
export function downloadProject(cv: CVData, jobDescription: string) {
  const data = JSON.stringify(buildProject(cv, jobDescription), null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugify(cv.personal.fullName)}${PROJECT_EXT}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Generate an ATS-friendly, clean plain-text resume format. */
export function generatePlainText(cv: CVData): string {
  const p = cv.personal;
  const sections: string[] = [];

  // Header
  const headerLines: string[] = [];
  if (p.fullName) headerLines.push(p.fullName.toUpperCase());
  if (p.title) headerLines.push(p.title);
  const contacts = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean);
  if (contacts.length) headerLines.push(contacts.join(" | "));
  if (headerLines.length) sections.push(headerLines.join("\n"));

  // Summary
  if (cv.summary.trim()) {
    sections.push(`PROFESSIONAL SUMMARY\n${cv.summary.trim()}`);
  }

  // Experience
  if (cv.experience.length > 0) {
    const expLines: string[] = ["EXPERIENCE"];
    cv.experience.forEach((e) => {
      const dates = [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" – ");
      expLines.push(`\n${e.position}${e.company ? ` | ${e.company}` : ""}${e.location ? ` | ${e.location}` : ""} (${dates})`);
      e.bullets.filter((b) => b.trim()).forEach((b) => expLines.push(`• ${b.trim()}`));
    });
    sections.push(expLines.join("\n"));
  }

  // Education
  if (cv.education.length > 0) {
    const eduLines: string[] = ["EDUCATION"];
    cv.education.forEach((e) => {
      const dates = [e.startDate, e.endDate].filter(Boolean).join(" – ");
      eduLines.push(`\n${e.school}${e.location ? ` | ${e.location}` : ""} (${dates})`);
      const degreeLine = [e.degree, e.field].filter(Boolean).join(" in ");
      if (degreeLine) eduLines.push(degreeLine);
      if (e.gpa) eduLines.push(`GPA: ${e.gpa}`);
    });
    sections.push(eduLines.join("\n"));
  }

  // Skills
  if (cv.skills.length > 0) {
    const skillLines: string[] = ["TECHNICAL SKILLS"];
    cv.skills.filter((s) => s.name.trim()).forEach((s) => {
      skillLines.push(`• ${s.name}${s.technologies.trim() ? `: ${s.technologies.trim()}` : ""}`);
    });
    sections.push(skillLines.join("\n"));
  }

  // Projects
  if (cv.projects.length > 0) {
    const projLines: string[] = ["PROJECTS"];
    cv.projects.filter((p) => p.name.trim()).forEach((p) => {
      projLines.push(`\n${p.name}${p.tech ? ` (${p.tech})` : ""}${p.link ? ` [${p.link}]` : ""}`);
      p.bullets.filter((b) => b.trim()).forEach((b) => projLines.push(`• ${b.trim()}`));
    });
    sections.push(projLines.join("\n"));
  }

  // Certifications
  if (cv.certifications.length > 0) {
    const certLines: string[] = ["CERTIFICATIONS"];
    cv.certifications.forEach((c) => {
      certLines.push(`• ${c.name}${c.issuer ? ` – ${c.issuer}` : ""}${c.date ? ` (${c.date})` : ""}`);
    });
    sections.push(certLines.join("\n"));
  }

  // Languages
  if (cv.languages.length > 0) {
    const langLines = cv.languages
      .filter((l) => l.name.trim())
      .map((l) => (l.level ? `${l.name} (${l.level})` : l.name));
    if (langLines.length) {
      sections.push(`LANGUAGES\n${langLines.join(", ")}`);
    }
  }

  return sections.join("\n\n");
}

/** Generate a clean Markdown resume format. */
export function generateMarkdown(cv: CVData): string {
  const p = cv.personal;
  const sections: string[] = [];

  // Header
  sections.push(`# ${p.fullName || "Resume"}\n**${p.title}**\n\n${[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join(" | ")}`);

  if (cv.summary.trim()) {
    sections.push(`## Summary\n${cv.summary.trim()}`);
  }

  if (cv.experience.length > 0) {
    const expLines: string[] = ["## Experience"];
    cv.experience.forEach((e) => {
      const dates = [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" – ");
      expLines.push(`### ${e.position} — ${e.company} *(${dates})*`);
      if (e.location) expLines.push(`*${e.location}*`);
      e.bullets.filter((b) => b.trim()).forEach((b) => expLines.push(`- ${b.trim()}`));
    });
    sections.push(expLines.join("\n"));
  }

  if (cv.education.length > 0) {
    const eduLines: string[] = ["## Education"];
    cv.education.forEach((e) => {
      const dates = [e.startDate, e.endDate].filter(Boolean).join(" – ");
      eduLines.push(`### ${e.school} *(${dates})*`);
      eduLines.push(`**${e.degree}** in ${e.field}${e.gpa ? ` (GPA: ${e.gpa})` : ""}`);
    });
    sections.push(eduLines.join("\n"));
  }

  if (cv.skills.length > 0) {
    const skillLines: string[] = ["## Skills"];
    cv.skills.filter((s) => s.name.trim()).forEach((s) => {
      skillLines.push(`- **${s.name}**: ${s.technologies.trim()}`);
    });
    sections.push(skillLines.join("\n"));
  }

  return sections.join("\n\n");
}

export function downloadPlainText(cv: CVData) {
  const text = generatePlainText(cv);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugify(cv.personal.fullName)}-resume.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadMarkdown(cv: CVData) {
  const md = generateMarkdown(cv);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugify(cv.personal.fullName)}-resume.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ParsedProject {
  cv: CVData;
  jobDescription: string;
}

/**
 * Parse & normalize an imported project file. Missing/unknown fields fall back
 * to empty defaults so an older or partial file still loads safely.
 */
export function parseProject(raw: string): ParsedProject {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error("File is not valid JSON.");
  }
  if (!json || typeof json !== "object") {
    throw new Error("Unrecognized project file.");
  }
  const obj = json as Partial<ProjectFile>;
  if (obj.app && obj.app !== "ats-cv-builder") {
    throw new Error("This file was not created by ATS CV Builder.");
  }
  if (!obj.cv || typeof obj.cv !== "object") {
    throw new Error("Project file has no CV data.");
  }

  const src = obj.cv as Partial<CVData>;
  const cv: CVData = {
    ...emptyCV,
    ...src,
    personal: { ...emptyCV.personal, ...(src.personal ?? {}) },
    experience: Array.isArray(src.experience) ? src.experience : [],
    education: Array.isArray(src.education) ? src.education : [],
    skills: Array.isArray(src.skills)
      ? (src.skills as (string | SkillItem)[]).map((s) =>
          typeof s === "string"
            ? { id: Math.random().toString(36).slice(2, 10), name: s, technologies: "" }
            : s
        )
      : [],
    projects: Array.isArray(src.projects) ? src.projects : [],
    certifications: Array.isArray(src.certifications) ? src.certifications : [],
    languages: Array.isArray(src.languages) ? src.languages : [],
    leadership: Array.isArray(src.leadership) ? src.leadership : [],
    publications: Array.isArray(src.publications) ? src.publications : [],
    awards: Array.isArray(src.awards) ? src.awards : [],
    memberships: Array.isArray(src.memberships) ? src.memberships : [],
    template: src.template ?? emptyCV.template,
    accentColor: src.accentColor ?? emptyCV.accentColor,
    fontFamily: src.fontFamily ?? emptyCV.fontFamily,
    density: src.density ?? emptyCV.density,
    fontSize: src.fontSize ?? emptyCV.fontSize,
  };

  return {
    cv,
    jobDescription: typeof obj.jobDescription === "string" ? obj.jobDescription : "",
  };
}
