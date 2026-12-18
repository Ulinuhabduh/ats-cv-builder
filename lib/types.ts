export type PhotoFrame = "circle" | "rounded" | "square" | "polaroid";

export interface Personal {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  /** Optional compressed JPEG data URL; excluded from text and AI review. */
  photoDataUrl?: string;
  /** Display frame for the optional profile photo. */
  photoFrame?: PhotoFrame;
  /** Display size in CSS pixels, normalized to supported steps. */
  photoSize?: number;
}

export interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  tech: string;
  /** Optional for projects saved before date fields were added. */
  startDate?: string;
  endDate?: string;
  current?: boolean;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  venue: string;
  authors: string;
  year: string;
  link: string;
}

export interface SkillItem {
  id: string;
  name: string;
  technologies: string; // comma-separated, e.g. "Django, PyTorch, Flask"
}

export type TemplateId = "classic" | "modern" | "minimal" | "academic" | "executive";
export type CVLanguage = "en" | "id";
export type FontFamily = "serif" | "sans" | "modern-sans" | "mono";
export type SpacingDensity = "compact" | "normal" | "spacious";
export type DocumentFontSize = "sm" | "md" | "lg";

export type SectionId =
  | "personal"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "leadership"
  | "publications"
  | "awards"
  | "memberships"
  | "languages";

export interface CVData {
  personal: Personal;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  /** Leadership / volunteering positions — same shape as experience entries. */
  leadership: ExperienceItem[];
  publications: PublicationItem[];
  /** Free-form short entries, one per line. */
  awards: string[];
  memberships: string[];
  template: TemplateId;
  accentColor: string;
  /** Language for section headings and built-in labels in preview and exports. */
  language?: CVLanguage;
  fontFamily?: FontFamily;
  density?: SpacingDensity;
  fontSize?: DocumentFontSize;
  sectionOrder?: SectionId[];
  hiddenSections?: SectionId[];
}
