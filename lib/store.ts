import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CVData,
  Personal,
  ExperienceItem,
  EducationItem,
  ProjectItem,
  CertificationItem,
  LanguageItem,
  PublicationItem,
  SkillItem,
  TemplateId,
  FontFamily,
  SpacingDensity,
  DocumentFontSize,
  SectionId,
  CVLanguage,
} from "./types";
import { emptyCV, sampleCV, RESUME_PRESETS } from "./sampleData";
import { normalizeCVLanguage } from "./cvLanguage";

const uid = () => Math.random().toString(36).slice(2, 10);

function moveItem<T>(arr: T[], index: number, direction: "up" | "down"): T[] {
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= arr.length) return arr;
  const copy = [...arr];
  const [removed] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, removed);
  return copy;
}

interface CVState {
  cv: CVData;
  jobDescription: string;
  // generic
  setData: (data: CVData) => void;
  loadSample: () => void;
  loadPreset: (presetId: string) => void;
  reset: () => void;
  setJobDescription: (v: string) => void;
  // personal & top-level
  updatePersonal: <K extends keyof Personal>(field: K, value: Personal[K]) => void;
  setSummary: (v: string) => void;
  setTemplate: (t: TemplateId) => void;
  setAccent: (c: string) => void;
  setFontFamily: (f: FontFamily) => void;
  setDensity: (d: SpacingDensity) => void;
  setFontSize: (s: DocumentFontSize) => void;
  setLanguage: (language: CVLanguage) => void;
  setSectionOrder: (order: SectionId[]) => void;
  toggleSectionVisibility: (sectionId: SectionId) => void;
  // skills
  addSkill: () => void;
  updateSkill: (id: string, patch: Partial<SkillItem>) => void;
  removeSkill: (id: string) => void;
  moveSkill: (id: string, dir: "up" | "down") => void;
  // experience
  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;
  duplicateExperience: (id: string) => void;
  moveExperience: (id: string, dir: "up" | "down") => void;
  // education
  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;
  duplicateEducation: (id: string) => void;
  moveEducation: (id: string, dir: "up" | "down") => void;
  // projects
  addProject: () => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  moveProject: (id: string, dir: "up" | "down") => void;
  // certifications
  addCertification: () => void;
  updateCertification: (id: string, patch: Partial<CertificationItem>) => void;
  removeCertification: (id: string) => void;
  moveCertification: (id: string, dir: "up" | "down") => void;
  // languages
  addLanguage: () => void;
  updateLanguage: (id: string, patch: Partial<LanguageItem>) => void;
  removeLanguage: (id: string) => void;
  moveLanguage: (id: string, dir: "up" | "down") => void;
  // leadership (same shape as experience)
  addLeadership: () => void;
  updateLeadership: (id: string, patch: Partial<ExperienceItem>) => void;
  removeLeadership: (id: string) => void;
  duplicateLeadership: (id: string) => void;
  moveLeadership: (id: string, dir: "up" | "down") => void;
  // publications
  addPublication: () => void;
  updatePublication: (id: string, patch: Partial<PublicationItem>) => void;
  removePublication: (id: string) => void;
  movePublication: (id: string, dir: "up" | "down") => void;
  // simple string lists
  setAwards: (v: string[]) => void;
  setMemberships: (v: string[]) => void;
}

export const useCVStore = create<CVState>()(
  persist(
    (set) => ({
      cv: emptyCV,
      jobDescription: "",

      setData: (data) => set({ cv: { ...data, language: normalizeCVLanguage(data.language) } }),
      loadSample: () => set({ cv: sampleCV }),
      loadPreset: (presetId) => {
        const found = RESUME_PRESETS.find((p) => p.id === presetId);
        if (found) {
          set({ cv: found.data });
        }
      },
      reset: () => set({ cv: emptyCV }),
      setJobDescription: (v) => set({ jobDescription: v }),

      updatePersonal: (field, value) =>
        set((s) => ({ cv: { ...s.cv, personal: { ...s.cv.personal, [field]: value } } })),
      setSummary: (v) => set((s) => ({ cv: { ...s.cv, summary: v } })),
      setTemplate: (t) => set((s) => ({ cv: { ...s.cv, template: t } })),
      setAccent: (c) => set((s) => ({ cv: { ...s.cv, accentColor: c } })),
      setFontFamily: (f) => set((s) => ({ cv: { ...s.cv, fontFamily: f } })),
      setDensity: (d) => set((s) => ({ cv: { ...s.cv, density: d } })),
      setFontSize: (fontSize) => set((s) => ({ cv: { ...s.cv, fontSize } })),
      setLanguage: (language) =>
        set((s) => ({ cv: { ...s.cv, language: normalizeCVLanguage(language) } })),

      setSectionOrder: (order) => set((s) => ({ cv: { ...s.cv, sectionOrder: order } })),
      toggleSectionVisibility: (sectionId) =>
        set((s) => {
          const hidden = s.cv.hiddenSections || [];
          const isHidden = hidden.includes(sectionId);
          return {
            cv: {
              ...s.cv,
              hiddenSections: isHidden
                ? hidden.filter((id) => id !== sectionId)
                : [...hidden, sectionId],
            },
          };
        }),

      addSkill: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            skills: [...s.cv.skills, { id: uid(), name: "", technologies: "" }],
          },
        })),
      updateSkill: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            skills: s.cv.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
          },
        })),
      removeSkill: (id) =>
        set((s) => ({
          cv: { ...s.cv, skills: s.cv.skills.filter((sk) => sk.id !== id) },
        })),
      moveSkill: (id, dir) =>
        set((s) => {
          const idx = s.cv.skills.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, skills: moveItem(s.cv.skills, idx, dir) } };
        }),

      addExperience: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            experience: [
              ...s.cv.experience,
              {
                id: uid(),
                position: "",
                company: "",
                location: "",
                startDate: "",
                endDate: "",
                current: false,
                bullets: [""],
              },
            ],
          },
        })),
      updateExperience: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            experience: s.cv.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        })),
      removeExperience: (id) =>
        set((s) => ({
          cv: { ...s.cv, experience: s.cv.experience.filter((e) => e.id !== id) },
        })),
      duplicateExperience: (id) =>
        set((s) => {
          const item = s.cv.experience.find((e) => e.id === id);
          if (!item) return s;
          const clone: ExperienceItem = { ...item, id: uid(), position: `${item.position} (Copy)` };
          const idx = s.cv.experience.findIndex((e) => e.id === id);
          const copy = [...s.cv.experience];
          copy.splice(idx + 1, 0, clone);
          return { cv: { ...s.cv, experience: copy } };
        }),
      moveExperience: (id, dir) =>
        set((s) => {
          const idx = s.cv.experience.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, experience: moveItem(s.cv.experience, idx, dir) } };
        }),

      addEducation: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            education: [
              ...s.cv.education,
              {
                id: uid(),
                school: "",
                degree: "",
                field: "",
                location: "",
                startDate: "",
                endDate: "",
                gpa: "",
              },
            ],
          },
        })),
      updateEducation: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            education: s.cv.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        })),
      removeEducation: (id) =>
        set((s) => ({
          cv: { ...s.cv, education: s.cv.education.filter((e) => e.id !== id) },
        })),
      duplicateEducation: (id) =>
        set((s) => {
          const item = s.cv.education.find((e) => e.id === id);
          if (!item) return s;
          const clone: EducationItem = { ...item, id: uid() };
          const idx = s.cv.education.findIndex((e) => e.id === id);
          const copy = [...s.cv.education];
          copy.splice(idx + 1, 0, clone);
          return { cv: { ...s.cv, education: copy } };
        }),
      moveEducation: (id, dir) =>
        set((s) => {
          const idx = s.cv.education.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, education: moveItem(s.cv.education, idx, dir) } };
        }),

      addProject: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            projects: [
              ...s.cv.projects,
              { id: uid(), name: "", link: "", tech: "", startDate: "", endDate: "", current: false, bullets: [""] },
            ],
          },
        })),
      updateProject: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            projects: s.cv.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
          },
        })),
      removeProject: (id) =>
        set((s) => ({
          cv: { ...s.cv, projects: s.cv.projects.filter((p) => p.id !== id) },
        })),
      duplicateProject: (id) =>
        set((s) => {
          const item = s.cv.projects.find((p) => p.id === id);
          if (!item) return s;
          const clone: ProjectItem = { ...item, id: uid(), name: `${item.name} (Copy)` };
          const idx = s.cv.projects.findIndex((p) => p.id === id);
          const copy = [...s.cv.projects];
          copy.splice(idx + 1, 0, clone);
          return { cv: { ...s.cv, projects: copy } };
        }),
      moveProject: (id, dir) =>
        set((s) => {
          const idx = s.cv.projects.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, projects: moveItem(s.cv.projects, idx, dir) } };
        }),

      addCertification: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            certifications: [
              ...s.cv.certifications,
              { id: uid(), name: "", issuer: "", date: "" },
            ],
          },
        })),
      updateCertification: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            certifications: s.cv.certifications.map((c) =>
              c.id === id ? { ...c, ...patch } : c
            ),
          },
        })),
      removeCertification: (id) =>
        set((s) => ({
          cv: { ...s.cv, certifications: s.cv.certifications.filter((c) => c.id !== id) },
        })),
      moveCertification: (id, dir) =>
        set((s) => {
          const idx = s.cv.certifications.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, certifications: moveItem(s.cv.certifications, idx, dir) } };
        }),

      addLanguage: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            languages: [...s.cv.languages, { id: uid(), name: "", level: "" }],
          },
        })),
      updateLanguage: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            languages: s.cv.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)),
          },
        })),
      removeLanguage: (id) =>
        set((s) => ({
          cv: { ...s.cv, languages: s.cv.languages.filter((l) => l.id !== id) },
        })),
      moveLanguage: (id, dir) =>
        set((s) => {
          const idx = s.cv.languages.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, languages: moveItem(s.cv.languages, idx, dir) } };
        }),

      addLeadership: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            leadership: [
              ...s.cv.leadership,
              {
                id: uid(),
                position: "",
                company: "",
                location: "",
                startDate: "",
                endDate: "",
                current: false,
                bullets: [""],
              },
            ],
          },
        })),
      updateLeadership: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            leadership: s.cv.leadership.map((l) => (l.id === id ? { ...l, ...patch } : l)),
          },
        })),
      removeLeadership: (id) =>
        set((s) => ({
          cv: { ...s.cv, leadership: s.cv.leadership.filter((l) => l.id !== id) },
        })),
      duplicateLeadership: (id) =>
        set((s) => {
          const item = s.cv.leadership.find((e) => e.id === id);
          if (!item) return s;
          const clone: ExperienceItem = { ...item, id: uid(), position: `${item.position} (Copy)` };
          const idx = s.cv.leadership.findIndex((e) => e.id === id);
          const copy = [...s.cv.leadership];
          copy.splice(idx + 1, 0, clone);
          return { cv: { ...s.cv, leadership: copy } };
        }),
      moveLeadership: (id, dir) =>
        set((s) => {
          const idx = s.cv.leadership.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, leadership: moveItem(s.cv.leadership, idx, dir) } };
        }),

      addPublication: () =>
        set((s) => ({
          cv: {
            ...s.cv,
            publications: [
              ...s.cv.publications,
              { id: uid(), title: "", venue: "", authors: "", year: "", link: "" },
            ],
          },
        })),
      updatePublication: (id, patch) =>
        set((s) => ({
          cv: {
            ...s.cv,
            publications: s.cv.publications.map((p) =>
              p.id === id ? { ...p, ...patch } : p
            ),
          },
        })),
      removePublication: (id) =>
        set((s) => ({
          cv: { ...s.cv, publications: s.cv.publications.filter((p) => p.id !== id) },
        })),
      movePublication: (id, dir) =>
        set((s) => {
          const idx = s.cv.publications.findIndex((i) => i.id === id);
          if (idx === -1) return s;
          return { cv: { ...s.cv, publications: moveItem(s.cv.publications, idx, dir) } };
        }),

      setAwards: (v) => set((s) => ({ cv: { ...s.cv, awards: v } })),
      setMemberships: (v) => set((s) => ({ cv: { ...s.cv, memberships: v } })),
    }),
    {
      name: "ats-cv-data",
      storage: {
        getItem: (key: string) => {
          if (typeof window === "undefined" || !window.localStorage) return null;
          try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
          } catch {
            return null;
          }
        },
        setItem: (key: string, value: unknown) => {
          if (typeof window === "undefined" || !window.localStorage) return;
          try {
            localStorage.setItem(key, JSON.stringify(value));
          } catch {
            // Ignore quota/storage errors
          }
        },
        removeItem: (key: string) => {
          if (typeof window === "undefined" || !window.localStorage) return;
          try {
            localStorage.removeItem(key);
          } catch {
            // Ignore errors
          }
        },
      },
      merge: (persisted, current) => {
        const c = current as CVState;
        const p = (persisted ?? {}) as Partial<CVState> & { cv?: Partial<CVData> };
        const merged: CVData = { ...c.cv, ...(p.cv ?? {}) };
        // migrate old skills (string[]) to SkillItem[]
        if (Array.isArray(merged.skills) && typeof merged.skills[0] === "string") {
          merged.skills = (merged.skills as unknown as string[]).map((s) => ({
            id: Math.random().toString(36).slice(2, 10),
            name: s,
            technologies: "",
          }));
        }
        return {
          ...c,
          ...p,
          cv: { ...merged, language: normalizeCVLanguage(merged.language) },
        };
      },
    }
  )
);
