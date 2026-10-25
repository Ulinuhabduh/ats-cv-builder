"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useCVStore } from "@/lib/store";
import { TemplateId, SectionId } from "@/lib/types";
import { parseProject, downloadProject } from "@/lib/projectIO";
import { analyzeCV } from "@/lib/atsAnalyzer";
import { Button, Icon, IconName, ToastProvider, useToast, Modal } from "@/components/ui";
import CVForm, { SECTIONS } from "@/components/CVForm";
import CVDocument from "@/components/CVDocument";
import ATSPanel from "@/components/ATSPanel";
import PresetModal from "@/components/PresetModal";
import ExportModal from "@/components/ExportModal";
import DesignSettingsModal from "@/components/DesignSettingsModal";
import SectionReorderModal from "@/components/SectionReorderModal";
import KeyboardShortcutsModal from "@/components/KeyboardShortcutsModal";

const TEMPLATES: { id: TemplateId; name: string }[] = [
  { id: "classic", name: "Classic" },
  { id: "modern", name: "Modern" },
  { id: "minimal", name: "Minimal" },
  { id: "academic", name: "Academic" },
  { id: "executive", name: "Executive" },
];

const TABS: { id: "editor" | "ats"; label: string; icon: IconName }[] = [
  { id: "editor", label: "Resume Editor", icon: "pen" },
  { id: "ats", label: "ATS & AI Review", icon: "target" },
];

type ViewMode = "split" | "editor" | "preview";

function AppContent() {
  const {
    cv,
    jobDescription,
    setTemplate,
    setDensity,
    loadPreset,
    reset,
    setData,
    setJobDescription,
  } = useCVStore();

  const { showToast } = useToast();
  const [tab, setTab] = useState<"editor" | "ats">("editor");
  const [active, setActive] = useState<SectionId>("personal");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [zoom, setZoom] = useState<number>(95);
  const [mounted, setMounted] = useState(false);

  // Modals
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false);
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  const atsReport = useMemo(() => analyzeCV(cv, jobDescription), [cv, jobDescription]);

  // Global Keyboard Shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isMac = typeof window !== "undefined" && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const mod = isMac ? e.metaKey : e.ctrlKey;

      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        downloadProject(cv, jobDescription);
        showToast("Project saved to your computer as .json!");
      } else if (mod && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setIsExportModalOpen(true);
      } else if (mod && e.key.toLowerCase() === "o") {
        e.preventDefault();
        fileInputRef.current?.click();
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setViewMode((v) => (v === "split" ? "preview" : "split"));
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setTab("ats");
      } else if (mod && e.key.toLowerCase() === "e") {
        e.preventDefault();
        setTab("editor");
      } else if (e.key === "?" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setIsShortcutsModalOpen(true);
      }
    },
    [cv, jobDescription, showToast]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const { filled, progress } = useMemo(() => {
    const map: Record<SectionId, boolean> = {
      personal: [
        cv.personal.fullName,
        cv.personal.title,
        cv.personal.email,
        cv.personal.phone,
        cv.personal.location,
        cv.personal.website,
        cv.personal.linkedin,
      ].some((value) => value.trim() !== ""),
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

  const handleNavigateFromATS = (sectionId: SectionId) => {
    setTab("editor");
    setActive(sectionId);
    if (viewMode === "preview") setViewMode("split");
    showToast(`Jumped to ${sectionId.charAt(0).toUpperCase() + sectionId.slice(1)} section`, "info");
  };

  const handleFitToOnePage = () => {
    setDensity("compact");
    showToast("Spacing set to Compact to fit perfectly onto 1 page!");
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const { cv: importedCv, jobDescription: jd } = parseProject(text);
      setData(importedCv);
      setJobDescription(jd);
      showToast("Resume project imported successfully!");
    } catch (err) {
      showToast(
        `Failed to import: ${
          err instanceof Error ? err.message : "invalid file format"
        }`,
        "error"
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center gap-3 bg-[#f8fafc] text-sm text-slate-500">
        <Icon name="sparkles" className="h-6 w-6 animate-pulse text-slate-800" />
        <span className="font-semibold text-slate-700">Loading CV Studio…</span>
      </div>
    );
  }

  return (
    <div className="print-root flex h-screen flex-col overflow-hidden bg-[#f8fafc] text-slate-900">
      {/* Hidden file input for project import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden no-print"
        onChange={(e) => handleImportFile(e.target.files?.[0])}
      />

      {/* Minimalist Modern Top Bar */}
      <header className="z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-white/90 px-4 py-2.5 backdrop-blur-md no-print shadow-2xs">
        {/* App Logo & Status */}
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white font-extrabold text-xs shadow-xs">
            CV
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight">ATS CV Builder</h1>
              <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[9.5px] font-bold text-slate-700">
                PRO Studio
              </span>
            </div>
            <p className="text-[10.5px] text-slate-400 font-medium">Auto-saved to local browser</p>
          </div>
        </div>

        {/* Center: Template & Design Quick Bar */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Template Switcher */}
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100/70 p-1">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  cv.template === t.id
                    ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* Design Settings Trigger */}
          <Button
            variant="outline"
            icon="sliders"
            onClick={() => setIsDesignModalOpen(true)}
            className="text-xs"
          >
            Design & Fonts
          </Button>

          {/* Reorder Sections Trigger */}
          <Button
            variant="outline"
            icon="grid"
            onClick={() => setIsReorderModalOpen(true)}
            className="text-xs"
          >
            Reorder
          </Button>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100/70 p-1 ml-1">
            <button
              type="button"
              title="Split View (Editor + Preview)"
              onClick={() => setViewMode("split")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition flex items-center gap-1.5 ${
                viewMode === "split"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon name="columns" className="h-3.5 w-3.5" />
              <span>Split</span>
            </button>
            <button
              type="button"
              title="Focus Editor"
              onClick={() => setViewMode("editor")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition flex items-center gap-1.5 ${
                viewMode === "editor"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon name="pen" className="h-3.5 w-3.5" />
              <span>Editor</span>
            </button>
            <button
              type="button"
              title="Focus Preview"
              onClick={() => setViewMode("preview")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition flex items-center gap-1.5 ${
                viewMode === "preview"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon name="eye" className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          {/* Resume content checklist pill */}
          <button
            type="button"
            title="Heuristic CV content checks; this is not an ATS parser test."
            aria-label={`Resume content checks: ${atsReport.score} out of 100`}
            onClick={() => {
              setTab("ats");
              if (viewMode === "preview") setViewMode("split");
            }}
            className={`hidden sm:flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition hover:shadow-2xs ${
              atsReport.score >= 80
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : atsReport.score >= 55
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            <Icon name="target" className="h-3.5 w-3.5" />
            <span>Content: {atsReport.score}/100</span>
          </button>

          {/* Sample Presets */}
          <Button
            onClick={() => setIsPresetModalOpen(true)}
            icon="sparkles"
            variant="outline"
          >
            Samples
          </Button>

          {/* Reset */}
          <Button
            onClick={() => setIsResetConfirmOpen(true)}
            icon="refresh"
            variant="ghost"
          >
            Reset
          </Button>

          <span className="mx-1 h-5 w-px bg-slate-200" />

          {/* Shortcuts info */}
          <button
            type="button"
            onClick={() => setIsShortcutsModalOpen(true)}
            title="Keyboard shortcuts (?)"
            className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <Icon name="help" className="h-4 w-4" />
          </button>

          {/* Import */}
          <Button
            onClick={() => fileInputRef.current?.click()}
            icon="upload"
            variant="outline"
          >
            Import
          </Button>

          {/* Export / Download */}
          <Button
            onClick={() => setIsExportModalOpen(true)}
            icon="download"
            variant="primary"
            className="px-3.5"
          >
            Export / PDF
          </Button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left: Editor & ATS Column */}
        {viewMode !== "preview" && (
          <div
            className={`no-print flex flex-col border-r border-slate-200/90 bg-white transition-all duration-300 ${
              viewMode === "editor"
                ? "w-full"
                : tab === "editor"
                ? "w-[48%] min-w-[440px] max-w-[700px]"
                : "w-[42%] min-w-[400px] max-w-[620px]"
            }`}
          >
            {/* Tabs Bar */}
            <div className="flex items-center justify-between border-b border-slate-200/90 px-3 pt-2.5 bg-slate-50/40">
              <div className="flex items-center gap-1">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-1.5 rounded-t-xl border-b-2 px-3.5 py-2 text-xs font-bold transition ${
                      tab === t.id
                        ? "border-slate-900 text-slate-900 bg-white shadow-2xs"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Icon name={t.icon} className="h-3.5 w-3.5" />
                    {t.label}
                    {t.id === "ats" && (
                      <span
                        className={`ml-1 rounded-full px-1.5 py-0.2 text-[9px] font-bold ${
                          atsReport.score >= 80
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {atsReport.score}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Mobile quick icons */}
              <div className="flex items-center gap-1 mb-1.5 lg:hidden">
                <button
                  type="button"
                  title="Reorder sections"
                  onClick={() => setIsReorderModalOpen(true)}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                >
                  <Icon name="grid" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Design styling"
                  onClick={() => setIsDesignModalOpen(true)}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                >
                  <Icon name="sliders" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Tab 1: Editor */}
            {tab === "editor" ? (
              <div className="flex min-h-0 flex-1">
                {/* Section Nav Rail */}
                <nav className="flex w-[68px] flex-col items-center gap-1.5 overflow-y-auto border-r border-slate-200/90 bg-slate-50/60 px-2 py-3">
                  {SECTIONS.map((s) => {
                    const isActive = active === s.id;
                    return (
                      <button
                        key={s.id}
                        title={s.label}
                        onClick={() => setActive(s.id)}
                        className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${
                          isActive
                            ? "bg-white text-slate-900 font-bold border border-slate-200 shadow-xs ring-2 ring-slate-900/5"
                            : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute -left-2.5 h-6 w-[3px] rounded-r-full bg-slate-900" />
                        )}
                        <Icon name={s.icon} className="h-[18px] w-[18px]" />
                        <span
                          className={`absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                            filled[s.id] ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>

                {/* Section Content Area */}
                <div className="flex min-w-0 flex-1 flex-col bg-[#fcfdfe]">
                  {/* Section Header & Step Controls */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 bg-white">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-slate-900">
                        {SECTIONS[activeIndex].label}
                      </h2>
                      <p className="text-[10.5px] text-slate-400 font-medium">
                        Section {activeIndex + 1} of {SECTIONS.length}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => go(-1)}
                        title="Previous section"
                        className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                      >
                        <Icon name="chevron" className="h-4 w-4 -rotate-90" />
                      </button>
                      <button
                        onClick={() => go(1)}
                        title="Next section"
                        className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                      >
                        <Icon name="chevron" className="h-4 w-4 rotate-90" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/50 px-4 py-1.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500"
                        style={{ width: `${progress.pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {progress.count}/{SECTIONS.length} completed ({progress.pct}%)
                    </span>
                  </div>

                  {/* Form Component */}
                  <div className="scroll-slim flex-1 overflow-y-auto p-4 sm:p-5">
                    <CVForm active={active} key={active} />
                  </div>
                </div>
              </div>
            ) : (
              /* Tab 2: ATS Intelligence */
              <div className="scroll-slim flex-1 overflow-y-auto p-4 sm:p-5 bg-[#fcfdfe]">
                <ATSPanel onNavigateToSection={handleNavigateFromATS} />
              </div>
            )}
          </div>
        )}

        {/* Right: Live Preview */}
        {viewMode !== "editor" && (
          <div className="print-area scroll-slim preview-bg flex-1 overflow-y-auto relative flex flex-col items-center">
            {/* Live Preview Floating Toolbar */}
            <div className="sticky top-4 z-20 mb-3 flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-1.5 shadow-lg backdrop-blur-md no-print text-slate-800">
              <span className="text-[11px] font-bold text-slate-600">Preview</span>

              <span className="h-3.5 w-px bg-slate-200" />

              {/* Zoom Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(50, z - 10))}
                  title="Zoom out"
                  className="grid h-6 w-6 place-items-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Icon name="zoom-out" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(95)}
                  title="Reset Zoom"
                  className="px-1.5 text-[11px] font-bold text-slate-700 hover:text-slate-900"
                >
                  {zoom}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(150, z + 10))}
                  title="Zoom in"
                  className="grid h-6 w-6 place-items-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Icon name="zoom-in" className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="h-3.5 w-px bg-slate-200" />

              {/* 1-Page Fit Magic Button */}
              <button
                type="button"
                onClick={handleFitToOnePage}
                title="Automatically adjust density to fit on 1 page"
                className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200"
              >
                <Icon name="zap" className="h-3.5 w-3.5 text-amber-500" />
                <span>Fit 1-Page</span>
              </button>

              <span className="h-3.5 w-px bg-slate-200" />

              {/* Quick Design Modal trigger */}
              <button
                type="button"
                onClick={() => setIsDesignModalOpen(true)}
                title="Change design style"
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Icon name="palette" className="h-3.5 w-3.5 text-brand-600" />
                <span>Style</span>
              </button>

              {/* View Switch if in full preview mode */}
              {viewMode === "preview" && (
                <button
                  type="button"
                  onClick={() => setViewMode("split")}
                  title="Back to Split Editor"
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Icon name="columns" className="h-3.5 w-3.5" />
                  <span>Show Editor</span>
                </button>
              )}

              {/* PDF Print Trigger */}
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                title="Download PDF"
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-slate-800 shadow-2xs"
              >
                <Icon name="download" className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
            </div>

            {/* Document Render Canvas */}
            <div
              className="preview-scale origin-top transition-transform duration-200 pb-16"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <CVDocument cv={cv} />
            </div>
          </div>
        )}
      </div>

      {/* Minimalist Footer */}
      <footer className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-1.5 text-center text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <Icon name="shield" className="h-3.5 w-3.5 text-emerald-600" />
          <span>100% Client-side & Private. No data is stored on external servers.</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Shortcuts: Press <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-700 text-[10px]">Ctrl+S</kbd> to save, <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-700 text-[10px]">Ctrl+P</kbd> to export, <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-700 text-[10px]">?</kbd> for help.</span>
        </div>
      </footer>

      {/* Dialog Modals */}
      <PresetModal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        onSelectPreset={(presetId) => {
          loadPreset(presetId);
          showToast("Industry sample resume loaded successfully!");
        }}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        cv={cv}
        jobDescription={jobDescription}
      />

      <DesignSettingsModal
        isOpen={isDesignModalOpen}
        onClose={() => setIsDesignModalOpen(false)}
      />

      <SectionReorderModal
        isOpen={isReorderModalOpen}
        onClose={() => setIsReorderModalOpen(false)}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Reset All CV Data?"
        description="Are you sure you want to clear your entire CV? All current entries and job descriptions will be erased."
        maxWidth="max-w-sm"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setIsResetConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              reset();
              setIsResetConfirmOpen(false);
              showToast("CV data cleared.");
            }}
          >
            Yes, Reset All
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
