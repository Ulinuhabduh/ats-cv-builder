"use client";

import { useCVStore } from "@/lib/store";
import { TemplateId, FontFamily, SpacingDensity, CVLanguage } from "@/lib/types";
import { normalizeCVLanguage } from "@/lib/cvLanguage";
import { Modal, Button, Icon } from "./ui";
import { SECTIONS } from "./CVForm";

const TEMPLATES: { id: TemplateId; name: string; desc: string; atsFit: "Safer layout" | "More visual" }[] = [
  { id: "classic", name: "Classic", desc: "Traditional serif, centered header, single primary text flow", atsFit: "Safer layout" },
  { id: "modern", name: "Modern", desc: "Single-column sans-serif with a subtle accent bar", atsFit: "Safer layout" },
  { id: "minimal", name: "Minimal", desc: "Single-column layout with clean, borderless sections", atsFit: "Safer layout" },
  { id: "academic", name: "Academic", desc: "Education-first with side-by-side dates and metadata", atsFit: "More visual" },
  { id: "executive", name: "Executive", desc: "Bold hierarchy with a split contact header", atsFit: "More visual" },
];

const FONTS: { id: FontFamily; name: string; fontClass: string }[] = [
  { id: "serif", name: "Serif (Georgia / Times)", fontClass: "font-cv" },
  { id: "sans", name: "Sans-Serif (Inter / Arial)", fontClass: "font-sans" },
  { id: "modern-sans", name: "Modern Sans (Calibri)", fontClass: "font-cvsans" },
  { id: "mono", name: "Monospace (Technical)", fontClass: "font-mono" },
];

const DENSITIES: { id: SpacingDensity; name: string; desc: string }[] = [
  { id: "compact", name: "Compact (Fit 1 Page)", desc: "Tightest spacing, ideal for fitting everything onto 1 page" },
  { id: "normal", name: "Standard (Balanced)", desc: "Balanced readable padding for standard resumes" },
  { id: "spacious", name: "Spacious (Relaxed)", desc: "Generous whitespace and relaxed line heights" },
];

const ACCENTS = [
  { name: "Indigo", hex: "#4f46e5" },
  { name: "Teal", hex: "#0d9488" },
  { name: "Emerald", hex: "#059669" },
  { name: "Sky Blue", hex: "#0284c7" },
  { name: "Purple", hex: "#7c3aed" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Amber", hex: "#d97706" },
  { name: "Slate Charcoal", hex: "#334155" },
];

const LANGUAGES: { id: CVLanguage; name: string; desc: string }[] = [
  {
    id: "en",
    name: "English",
    desc: "English section headings and built-in labels (default).",
  },
  {
    id: "id",
    name: "Bahasa Indonesia",
    desc: "Indonesian section headings and built-in labels.",
  },
];

export default function DesignSettingsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const {
    cv,
    setTemplate,
    setFontFamily,
    setDensity,
    setAccent,
    setLanguage,
    toggleSectionVisibility,
  } = useCVStore();

  const hidden = cv.hiddenSections || [];
  const language = normalizeCVLanguage(cv.language);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resume Design & Formatting"
      description="Customize templates, typography, spacing density, and section visibility."
      maxWidth="max-w-xl"
    >
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        {/* Template Selection */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Resume Template Style
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplate(t.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  cv.template === t.id
                    ? "border-brand-500 bg-brand-50/60 text-brand-900 ring-2 ring-brand-500/20"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{t.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      t.atsFit === "Safer layout"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}>
                      {t.atsFit}
                    </span>
                    {cv.template === t.id && (
                      <Icon name="check" className="h-3.5 w-3.5 text-brand-600 font-bold" />
                    )}
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 leading-snug">{t.desc}</p>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
            “Safer layout” means one primary text flow, not a guarantee for every ATS. For text-only application fields, use the Plain Text export.
          </p>
        </div>

        {/* Resume Output Language */}
        <fieldset>
          <legend className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Resume Language
          </legend>
          <p className="mb-2.5 text-[11px] leading-relaxed text-slate-500">
            Used for section headings and built-in labels (Present, GPA, page numbers) in preview, PDF, and text exports. Your entered content is not translated.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LANGUAGES.map((option) => {
              const selected = language === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-brand-500/30 ${
                    selected
                      ? "border-brand-500 bg-brand-50/60 text-brand-900 ring-2 ring-brand-500/20"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="cv-language"
                    value={option.id}
                    checked={selected}
                    onChange={() => setLanguage(option.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
                  />
                  <span className="min-w-0">
                    <span className={`block text-xs font-bold ${selected ? "text-brand-900" : "text-slate-900"}`}>
                      {option.name}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500">
                      {option.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Font Family */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Typography / Font Family
          </label>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFontFamily(f.id)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  cv.fontFamily === f.id
                    ? "border-brand-500 bg-brand-50/60 text-brand-900 ring-2 ring-brand-500/20"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className={`text-xs font-bold block ${f.fontClass}`}>
                  {f.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Spacing Density */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Spacing Density (Page Fitting)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DENSITIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDensity(d.id)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  cv.density === d.id
                    ? "border-brand-500 bg-brand-50/60 text-brand-900 ring-2 ring-brand-500/20"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="text-xs font-bold text-slate-900 block">{d.name}</span>
                <p className="mt-0.5 text-[10px] text-slate-500 leading-tight">{d.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Accent Color & Branding
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setAccent(c.hex)}
                title={c.name}
                className={`grid h-7 w-7 place-items-center rounded-full transition ${
                  cv.accentColor === c.hex
                    ? "scale-110 ring-2 ring-slate-900 ring-offset-2 ring-offset-white"
                    : "ring-1 ring-slate-300 hover:scale-110"
                }`}
                style={{ background: c.hex }}
              >
                {cv.accentColor === c.hex && (
                  <Icon name="check" className="h-3.5 w-3.5 text-white shadow-xs" />
                )}
              </button>
            ))}
            {/* Custom Hex input */}
            <div className="flex items-center gap-1.5 ml-2">
              <span className="text-xs text-slate-500 font-medium">Hex:</span>
              <input
                type="text"
                value={cv.accentColor}
                onChange={(e) => setAccent(e.target.value)}
                placeholder="#4f46e5"
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:outline-none focus:border-brand-500 shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* Section Visibility */}
        <div className="border-t border-slate-100 pt-4">
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Section Visibility
          </label>
          <p className="mb-3 text-[11px] text-slate-500">
            Toggle which sections appear in the preview, PDF, and text exports.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SECTIONS.map((sec) => {
              const isHidden = hidden.includes(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => toggleSectionVisibility(sec.id)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    isHidden
                      ? "border-slate-100 bg-slate-50 text-slate-400"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Icon name={sec.icon} className="h-3.5 w-3.5 text-slate-500" />
                    {sec.label}
                  </span>
                  <Icon
                    name={isHidden ? "eye-off" : "eye"}
                    className={`h-3.5 w-3.5 ${isHidden ? "text-slate-400" : "text-emerald-600"}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
