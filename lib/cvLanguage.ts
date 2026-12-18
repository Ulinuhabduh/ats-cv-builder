import type { CVLanguage, SectionId, TemplateId } from "./types";

export type ContentSectionId = Exclude<SectionId, "personal">;

export interface CVOutputText {
  present: string;
  gpa: string;
  profilePhotoAlt: string;
  pageOf: (page: number, total: number) => string;
  previewSections: Record<ContentSectionId, string>;
  academicPreviewSections: Record<"education" | "experience", string>;
  exportSections: Record<ContentSectionId, string>;
}

const OUTPUT_TEXT: Record<CVLanguage, CVOutputText> = {
  en: {
    present: "Present",
    gpa: "GPA",
    profilePhotoAlt: "Profile photo",
    pageOf: (page, total) => `Page ${page} of ${total}`,
    previewSections: {
      summary: "Summary",
      education: "Education",
      experience: "Work Experience",
      skills: "Technical Skills",
      projects: "Projects",
      certifications: "Certifications",
      leadership: "Leadership & Volunteering",
      publications: "Publications & Research",
      awards: "Honors & Awards",
      memberships: "Memberships & Affiliations",
      languages: "Languages",
    },
    academicPreviewSections: {
      education: "Academic Background",
      experience: "Professional Experience",
    },
    exportSections: {
      summary: "Professional Summary",
      education: "Education",
      experience: "Work Experience",
      skills: "Technical Skills",
      projects: "Projects",
      certifications: "Certifications",
      leadership: "Leadership & Volunteering",
      publications: "Publications & Research",
      awards: "Honors & Awards",
      memberships: "Memberships & Affiliations",
      languages: "Languages",
    },
  },
  id: {
    present: "Sekarang",
    gpa: "IPK",
    profilePhotoAlt: "Foto profil",
    pageOf: (page, total) => `Halaman ${page} dari ${total}`,
    previewSections: {
      summary: "Ringkasan",
      education: "Pendidikan",
      experience: "Pengalaman Kerja",
      skills: "Keterampilan Teknis",
      projects: "Proyek",
      certifications: "Sertifikasi",
      leadership: "Kepemimpinan & Relawan",
      publications: "Publikasi & Penelitian",
      awards: "Penghargaan & Prestasi",
      memberships: "Keanggotaan & Afiliasi",
      languages: "Bahasa",
    },
    academicPreviewSections: {
      education: "Latar Belakang Akademik",
      experience: "Pengalaman Profesional",
    },
    exportSections: {
      summary: "Ringkasan Profesional",
      education: "Pendidikan",
      experience: "Pengalaman Kerja",
      skills: "Keterampilan Teknis",
      projects: "Proyek",
      certifications: "Sertifikasi",
      leadership: "Kepemimpinan & Relawan",
      publications: "Publikasi & Penelitian",
      awards: "Penghargaan & Prestasi",
      memberships: "Keanggotaan & Afiliasi",
      languages: "Bahasa",
    },
  },
};

export function normalizeCVLanguage(value: unknown): CVLanguage {
  return value === "id" ? "id" : "en";
}

export function getCVOutputText(language: CVLanguage | undefined): CVOutputText {
  return OUTPUT_TEXT[normalizeCVLanguage(language)];
}

export function getPreviewSectionTitle(
  sectionId: ContentSectionId,
  language: CVLanguage | undefined,
  template: TemplateId
): string {
  const text = getCVOutputText(language);
  if (
    template === "academic" &&
    (sectionId === "education" || sectionId === "experience")
  ) {
    return text.academicPreviewSections[sectionId];
  }
  return text.previewSections[sectionId];
}

export function getExportSectionTitle(
  sectionId: ContentSectionId,
  language: CVLanguage | undefined
): string {
  return getCVOutputText(language).exportSections[sectionId];
}
