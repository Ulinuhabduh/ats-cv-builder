import { CVData, SectionId, SkillItem } from "./types";
import { getSectionOrder, isSectionVisible } from "./cvSections";
import { sortResumeTimelines, isPresentDateValue } from "./timeline";
import {
  getCVOutputText,
  getExportSectionTitle,
  normalizeCVLanguage,
} from "./cvLanguage";
import { emptyCV } from "./sampleData";
import {
  isPhotoFrame,
  isProfilePhotoDataUrl,
  normalizeProfilePhotoSize,
} from "./profilePhoto";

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

interface ResumeSection {
  id: SectionId;
  title: string;
  lines: string[];
}

function dateRange(
  start: string,
  end: string,
  current: boolean,
  presentLabel: string
): string {
  const right = current || isPresentDateValue(end) ? presentLabel : end.trim();
  return [start.trim(), right].filter(Boolean).join(" - ");
}

function experienceLines(
  item: CVData["experience"][number],
  presentLabel: string
): string[] {
  const heading = [item.position, item.company, item.location]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" | ");
  const dates = dateRange(item.startDate, item.endDate, item.current, presentLabel);
  return [
    heading ? `${heading}${dates ? ` (${dates})` : ""}` : dates,
    ...item.bullets.filter((bullet) => bullet.trim()).map((bullet) => `- ${bullet.trim()}`),
  ].filter(Boolean);
}

function getResumeSections(cv: CVData): ResumeSection[] {
  cv = sortResumeTimelines(cv);
  const text = getCVOutputText(cv.language);
  const sectionContent: Partial<Record<SectionId, Omit<ResumeSection, "id">>> = {
    summary: cv.summary.trim()
      ? {
          title: getExportSectionTitle("summary", cv.language),
          lines: [cv.summary.trim()],
        }
      : undefined,
    experience: {
      title: getExportSectionTitle("experience", cv.language),
      lines: cv.experience
        .filter((item) =>
          [item.position, item.company, item.location, ...item.bullets].some((value) => value.trim())
        )
        .flatMap((item) => experienceLines(item, text.present)),
    },
    education: {
      title: getExportSectionTitle("education", cv.language),
      lines: cv.education
        .filter((item) =>
          [item.school, item.degree, item.field, item.location, item.gpa].some((value) => value.trim())
        )
        .flatMap((item) => {
          const dates = dateRange(item.startDate, item.endDate, false, text.present);
          const heading = [item.school, item.location].map((value) => value.trim()).filter(Boolean).join(" | ");
          const degree = [item.degree.trim(), item.field.trim()].filter(Boolean).join(" in ");
          return [
            heading ? `${heading}${dates ? ` (${dates})` : ""}` : dates,
            degree,
            item.gpa.trim() ? `${text.gpa}: ${item.gpa.trim()}` : "",
          ].filter(Boolean);
        }),
    },
    skills: {
      title: getExportSectionTitle("skills", cv.language),
      lines: cv.skills
        .map((item) => ({ name: item.name.trim(), technologies: item.technologies.trim() }))
        .filter((item) => item.name || item.technologies)
        .map((item) => `- ${item.name}${item.name && item.technologies ? ": " : ""}${item.technologies}`),
    },
    projects: {
      title: getExportSectionTitle("projects", cv.language),
      lines: cv.projects
        .filter((item) => [item.name, item.link, item.tech, ...item.bullets].some((value) => value.trim()))
        .flatMap((item) => {
          const dates = dateRange(
            item.startDate || "",
            item.endDate || "",
            item.current === true,
            text.present
          );
          const heading = [item.name.trim(), item.tech.trim()].filter(Boolean).join(" | ");
          return [
            heading ? `${heading}${dates ? ` (${dates})` : ""}` : dates,
            item.link.trim(),
            ...item.bullets.filter((bullet) => bullet.trim()).map((bullet) => `- ${bullet.trim()}`),
          ].filter(Boolean);
        }),
    },
    certifications: {
      title: getExportSectionTitle("certifications", cv.language),
      lines: cv.certifications
        .filter((item) => [item.name, item.issuer, item.date].some((value) => value.trim()))
        .map((item) => `- ${[item.name.trim(), item.issuer.trim(), item.date.trim()].filter(Boolean).join(" | ")}`),
    },
    leadership: {
      title: getExportSectionTitle("leadership", cv.language),
      lines: cv.leadership
        .filter((item) =>
          [item.position, item.company, item.location, ...item.bullets].some((value) => value.trim())
        )
        .flatMap((item) => experienceLines(item, text.present)),
    },
    publications: {
      title: getExportSectionTitle("publications", cv.language),
      lines: cv.publications
        .filter((item) => [item.title, item.venue, item.authors, item.year, item.link].some((value) => value.trim()))
        .map((item) =>
          [item.authors.trim(), item.title.trim(), item.venue.trim(), item.year.trim(), item.link.trim()]
            .filter(Boolean)
            .join(" | ")
        ),
    },
    awards: {
      title: getExportSectionTitle("awards", cv.language),
      lines: cv.awards.filter((item) => item.trim()).map((item) => `- ${item.trim()}`),
    },
    memberships: {
      title: getExportSectionTitle("memberships", cv.language),
      lines: cv.memberships.filter((item) => item.trim()).map((item) => `- ${item.trim()}`),
    },
    languages: {
      title: getExportSectionTitle("languages", cv.language),
      lines: cv.languages
        .filter((item) => item.name.trim())
        .map((item) => `- ${item.name.trim()}${item.level.trim() ? ` (${item.level.trim()})` : ""}`),
    },
  };

  return getSectionOrder(cv)
    .filter((id) => id !== "personal" && isSectionVisible(cv, id))
    .map((id) => {
      const content = sectionContent[id];
      return content?.lines.length ? { id, ...content } : null;
    })
    .filter((section): section is ResumeSection => section !== null);
}

function getResumeHeader(cv: CVData): string {
  if (!isSectionVisible(cv, "personal")) return "";

  const p = cv.personal;
  const lines = [
    p.fullName.trim() ? p.fullName.trim().toUpperCase() : "",
    p.title.trim(),
    [p.email, p.phone, p.location, p.website, p.linkedin]
      .map((value) => value.trim())
      .filter(Boolean)
      .join(" | "),
  ].filter(Boolean);
  return lines.join("\n");
}

/** Generate a plain-text resume in the same order and visibility as the CV preview. */
export function generatePlainText(cv: CVData): string {
  const sections = getResumeSections(cv).map((section) =>
    `${section.title.toUpperCase()}\n${section.lines.join("\n")}`
  );
  return [getResumeHeader(cv), ...sections].filter(Boolean).join("\n\n");
}

/** Generate a complete Markdown resume using the same visible sections as the preview. */
export function generateMarkdown(cv: CVData): string {
  const p = cv.personal;
  const contacts = [p.email, p.phone, p.location, p.website, p.linkedin]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" | ");
  const markdownHeader = isSectionVisible(cv, "personal")
    ? [
        p.fullName.trim() ? `# ${p.fullName.trim()}` : "",
        p.title.trim() ? `**${p.title.trim()}**` : "",
        contacts,
      ].filter(Boolean).join("\n")
    : "";
  const sections = getResumeSections(cv).map((section) => {
    return `## ${section.title}\n${section.lines.join("\n")}`;
  });
  return [markdownHeader, ...sections].filter(Boolean).join("\n\n");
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
  const importedPhoto = src.personal?.photoDataUrl;
  const importedPhotoFrame = src.personal?.photoFrame;
  const importedPhotoSize = src.personal?.photoSize;
  const cv: CVData = {
    ...emptyCV,
    ...src,
    personal: {
      ...emptyCV.personal,
      ...(src.personal ?? {}),
      photoDataUrl: isProfilePhotoDataUrl(importedPhoto) ? importedPhoto : "",
      photoFrame: isPhotoFrame(importedPhotoFrame) ? importedPhotoFrame : "circle",
      photoSize: normalizeProfilePhotoSize(importedPhotoSize),
    },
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
    language: normalizeCVLanguage(src.language),
    fontFamily: src.fontFamily ?? emptyCV.fontFamily,
    density: src.density ?? emptyCV.density,
    fontSize: src.fontSize ?? emptyCV.fontSize,
  };

  return {
    cv,
    jobDescription: typeof obj.jobDescription === "string" ? obj.jobDescription : "",
  };
}
