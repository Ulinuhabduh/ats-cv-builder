import { CVData, SectionId, TemplateId } from "./types";

const DEFAULT_SECTION_ORDER: SectionId[] = [
  "personal",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "leadership",
  "publications",
  "awards",
  "memberships",
  "languages",
];

const ACADEMIC_SECTION_ORDER: SectionId[] = [
  "personal",
  "summary",
  "education",
  "experience",
  "projects",
  "leadership",
  "publications",
  "skills",
  "certifications",
  "awards",
  "memberships",
  "languages",
];

export function getDefaultSectionOrder(template: TemplateId): SectionId[] {
  return [...(template === "academic" ? ACADEMIC_SECTION_ORDER : DEFAULT_SECTION_ORDER)];
}

export function getSectionOrder(
  cv: Pick<CVData, "template" | "sectionOrder">
): SectionId[] {
  const order = cv.sectionOrder?.length ? cv.sectionOrder : getDefaultSectionOrder(cv.template);
  return ["personal", ...order.filter((sectionId) => sectionId !== "personal")];
}

export function isSectionVisible(
  cv: Pick<CVData, "hiddenSections">,
  sectionId: SectionId
): boolean {
  return !cv.hiddenSections?.includes(sectionId);
}
