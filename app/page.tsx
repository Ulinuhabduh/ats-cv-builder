"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCVStore } from "@/lib/store";
import { TemplateId } from "@/lib/types";
import { downloadProject, parseProject } from "@/lib/projectIO";
import { Button, Icon, IconName } from "@/components/ui";
import CVForm, { SECTIONS, SectionId } from "@/components/CVForm";
import CVDocument from "@/components/CVDocument";
import ATSPanel from "@/components/ATSPanel";

const TEMPLATES: { id: TemplateId; name: string }[] = [
  { id: "classic", name: "Classic" },
  { id: "modern", name: "Modern" },
  { id: "minimal", name: "Minimal" },
  { id: "academic", name: "Academic" },
];

const COLORS = ["#6366f1", "#14b8a6", "#f43f5e", "#3b82f6", "#a855f7", "#f8fafc"];

const TABS: { id: "editor" | "ats"; label: string; icon: IconName }[] = [
  { id: "editor", label: "Editor", icon: "pen" },
  { id: "ats", label: "ATS Analysis", icon: "target" },
];

export default function Page() {
  const {
    cv,
    jobDescription,
    setTemplate,
    setAccent,
    loadSample,
    reset,
    setData,
    setJobDescription,
  } = useCVStore();
  const [tab, setTab] = useState<"editor" | "ats">("editor");
  const [active, setActive] = useState<SectionId>("personal");
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Avoid hydration mismatch: persisted store hydrates on the client only.
  useEffect(() => setMounted(true), []);

  const { filled, progress } = useMemo(() => {
    const map: Record<SectionId, boolean> = {
      personal: Object.values(cv.personal).some((v) => v.trim() !== ""),
      summary: cv.summary.trim() !== "",
      experience: cv.experience.length > 0,
      education: cv.education.length > 0,
      skills: cv.skills.length > 0,
      projects: cv.projects.length > 0,
      certifications: cv.certifications.length > 0,
      leadership: cv.leadership.length > 0,
      publications: cv.publications.length > 0,
      awards: cv.awards.some((a) => a.trim() !== ""),
      memberships: cv.memberships.some((m) => m.trim() !== ""),
      languages: cv.languages.length > 0,
    };
    const count = Object.values(map).filter(Boolean).length;
    return {
      filled: map,
      progress: { count, pct: Math.round((count / SECTIONS.length) * 100) },
    };
  }, [cv]);

  const activeIndex = SECTIONS.findIndex((s) => s.id === active);

  const go = (dir: -1 | 1) => {
    const next = (activeIndex + dir + SECTIONS.length) % SECTIONS.length;
    setActive(SECTIONS[next].id);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const { cv: importedCv, jobDescription: jd } = parseProject(text);
      setData(importedCv);
      setJobDescription(jd);
    } catch (err) {
      alert(
        `Failed to import: ${
          err instanceof Error ? err.message : "unknown error"
        }`
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center gap-2.5 text-sm text-zinc-400">
        <Icon name="sparkles" className="h-5 w-5 animate-pulse text-brand-400" />
        Loading editor…
      </div>
    );
  }

  return (
    <div className="print-root flex h-screen flex-col overflow-hidden">
      {/* Hidden file input for project import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden no-print"
        onChange={(e) => handleImportFile(e.target.files?.[0])}
      />

      {/* Toolbar */}
      <header className="z-30 flex flex-wrap items-center gap-3 border-b border-white/[0.08] bg-[#0a0a12]/80 px-4 py-3 backdrop-blur-xl no-print">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-fuchsia-500 text-[13px] font-extrabold text-white shadow-glow">
            CV
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold text-white">ATS CV Builder</h1>
            <p className="text-[10px] text-zinc-500">Resume studio</p>
          </div>
        </div>

        {/* Template switcher */}
        <div className="ml-1 flex items-center gap-0.5 rounded-xl border border-white/10 bg-white/5 p-1">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTemplate(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                cv.template === t.id
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Accent colors */}
        <div className="flex items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setAccent(c)}
              aria-label={`Accent color ${c}`}
              className={`grid h-6 w-6 place-items-center rounded-full transition ${
                cv.accentColor === c
                  ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0a0a12]"
                  : "ring-1 ring-white/25 hover:scale-110"
              }`}
              style={{ background: c }}
            >
              {cv.accentColor === c && (
                <Icon name="check" className="h-3 w-3 text-[#0a0a12]" />
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-1.5">
          <Button onClick={loadSample} icon="sparkles">
            Sample
          </Button>
          <Button
            onClick={() => {
              if (confirm("Clear all CV data?")) reset();
            }}
            icon="refresh"
          >
            Reset
          </Button>

          <span className="mx-1 h-5 w-px bg-white/10" />

          <Button onClick={() => fileInputRef.current?.click()} icon="upload" variant="outline">
            Import
          </Button>
          <Button
            onClick={() => downloadProject(cv, jobDescription)}
            icon="save"
            variant="outline"
          >
            Save
          </Button>
          <Button
            onClick={() => window.print()}
            icon="download"
            variant="primary"
            className="px-4"
          >
            Download PDF
          </Button>
        </div>
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left: editor / ats */}
        <div
          className={`no-print flex flex-col border-r border-white/[0.08] bg-white/[0.02] ${
            tab === "editor" ? "w-[46%] min-w-[460px]" : "w-[40%] min-w-[380px]"
          }`}
        >
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-white/[0.08] px-3 pt-2.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-t-lg border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                  tab === t.id
                    ? "border-brand-400 text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-200"
                }`}
              >
                <Icon name={t.icon} className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === "editor" ? (
            <div className="flex min-h-0 flex-1">
              {/* Section nav rail */}
              <nav className="flex w-[68px] flex-col items-center gap-1.5 overflow-y-auto border-r border-white/[0.08] bg-white/[0.02] px-2 py-3">
                {SECTIONS.map((s) => {
                  const isActive = active === s.id;
                  return (
                    <button
                      key={s.id}
                      title={s.label}
                      onClick={() => setActive(s.id)}
                      className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${
                        isActive
                          ? "bg-gradient-to-br from-brand-500/25 to-fuchsia-500/15 text-brand-300 ring-1 ring-brand-400/40"
                          : "text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute -left-2.5 h-6 w-[3px] rounded-r-full bg-gradient-to-b from-brand-400 to-fuchsia-500" />
                      )}
                      <Icon name={s.icon} className="h-[18px] w-[18px]" />
                      <span
                        className={`absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                          filled[s.id] ? "bg-emerald-400" : "bg-zinc-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* Section content */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-white">
                      {SECTIONS[activeIndex].label}
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      Section {activeIndex + 1} of {SECTIONS.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => go(-1)}
                      title="Previous section"
                      className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <Icon name="chevron" className="h-4 w-4 -rotate-90" />
                    </button>
                    <button
                      onClick={() => go(1)}
                      title="Next section"
                      className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <Icon name="chevron" className="h-4 w-4 rotate-90" />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-400 via-brand-500 to-fuchsia-500 transition-all duration-500"
                      style={{ width: `${progress.pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-zinc-400">
                    {progress.count}/{SECTIONS.length}
                  </span>
                </div>

                <div className="scroll-slim flex-1 overflow-y-auto p-4">
                  <CVForm active={active} key={active} />
                </div>
              </div>
            </div>
          ) : (
            <div className="scroll-slim flex-1 overflow-y-auto p-4">
              <ATSPanel />
            </div>
          )}
        </div>

        {/* Right: live preview */}
        <div className="print-area scroll-slim preview-bg flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="preview-scale origin-top scale-90 lg:scale-100">
            <CVDocument cv={cv} />
          </div>
        </div>
      </div>

      {/* Print hint */}
      <p className="no-print flex flex-wrap items-center justify-center gap-1.5 border-t border-white/[0.08] bg-[#0a0a12]/80 px-4 py-2 text-center text-[11px] text-zinc-500 backdrop-blur-xl">
        <Icon name="info" className="h-3.5 w-3.5 shrink-0 text-brand-400" />
        <span>
          Tip: when the print dialog opens, choose <b className="text-zinc-300">Save as PDF</b> and
          set margins to <b className="text-zinc-300">None</b> for the best ATS result. Use{" "}
          <b className="text-zinc-300">Save</b> to download an editable file you can re-import
          later.
        </span>
      </p>
    </div>
  );
}
