"use client";

import { useLayoutEffect, useMemo, useRef, useState, ReactNode } from "react";
import {
  CVData,
  ExperienceItem,
  EducationItem,
  ProjectItem,
} from "@/lib/types";
import { getSectionOrder, isSectionVisible } from "@/lib/cvSections";
import { sortResumeTimelines, isPresentDateValue } from "@/lib/timeline";
import {
  getCVOutputText,
  getPreviewSectionTitle,
  normalizeCVLanguage,
} from "@/lib/cvLanguage";
import {
  isPhotoFrame,
  isProfilePhotoDataUrl,
  normalizeProfilePhotoSize,
} from "@/lib/profilePhoto";

// A4 geometry in CSS pixels (1mm = 96/25.4 px).
const MM = 96 / 25.4;
const PAGE_H = 297 * MM; // ~1122.5px
const PAD_Y = 38;
const CONTENT_H = PAGE_H - PAD_Y * 2;
const SAFETY = 28;
const LIMIT = CONTENT_H - SAFETY;

function dateRange(start: string, end: string, current: boolean, presentLabel: string) {
  const right = current || isPresentDateValue(end) ? presentLabel : end;
  if (start && right) return `${start} – ${right}`;
  return start || right || "";
}

interface Block {
  key: string;
  keepWithNext: boolean;
  node: ReactNode;
}

/** Text-based resume document, auto-paginated into A4 pages. */
export default function CVDocument({ cv }: { cv: CVData }) {
  const {
    template,
    accentColor: accent,
    fontFamily = "serif",
    density = "normal",
    fontSize = "md",
    hiddenSections = [],
    sectionOrder,
  } = cv;

  const language = normalizeCVLanguage(cv.language);
  const cvText = getCVOutputText(language);

  const isMinimal = template === "minimal";
  const isModern = template === "modern";
  const isClassic = template === "classic";
  const isAcademic = template === "academic";
  const isExecutive = template === "executive";

  // Font family selector
  let fontClass = "font-cv";
  if (fontFamily === "sans") fontClass = "font-sans";
  else if (fontFamily === "modern-sans") fontClass = "font-cvsans";
  else if (fontFamily === "mono") fontClass = "font-mono";
  else if (isClassic || isAcademic) fontClass = "font-cv";
  else fontClass = "font-cvsans";

  // Density spacing helpers
  const itemPadding =
    density === "compact"
      ? "pb-1"
      : density === "spacious"
      ? "pb-3.5"
      : "pb-2";

  const listSpacing =
    density === "compact"
      ? "space-y-0"
      : density === "spacious"
      ? "space-y-1"
      : "space-y-0.5";

  const headingStyle: React.CSSProperties =
    isModern || isExecutive
      ? { color: accent, borderColor: accent }
      : { color: "#111827", borderColor: "#111827" };

  const SectionTitle = ({ children }: { children: string }) => (
    <h2
      className={`text-[13px] font-bold uppercase ${
        isAcademic
          ? "pt-1.5 pb-0.5 tracking-normal border-b-2"
          : isMinimal
          ? "pt-1.5 pb-0.5 tracking-wide border-0 text-gray-800"
          : isExecutive
          ? "pt-1 pb-0.5 tracking-wider border-b-2"
          : "pt-1.5 pb-0.5 tracking-wide border-b"
      }`}
      style={headingStyle}
    >
      {children}
    </h2>
  );

  const academicEntryHeader = (
    primary: string,
    secondary: string,
    right1: string,
    right2: string
  ) => (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-bold uppercase text-gray-900">
          {primary || "—"}
        </span>
        <span className="whitespace-nowrap text-[12px] text-gray-600">
          {right1}
        </span>
      </div>
      {(secondary || right2) && (
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] italic text-gray-800">{secondary}</span>
          <span className="whitespace-nowrap text-[12px] text-gray-600">
            {right2}
          </span>
        </div>
      )}
    </>
  );

  const renderExperience = (e: ExperienceItem) =>
    isAcademic ? (
      <div className={itemPadding}>
        {academicEntryHeader(
          e.company,
          e.position,
          e.location,
          dateRange(e.startDate, e.endDate, e.current, cvText.present)
        )}
        <ul className={`mt-0.5 list-disc ${listSpacing} pl-4 text-[13px] leading-snug text-gray-800`}>
          {e.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    ) : isExecutive ? (
      <div className={itemPadding}>
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-[13px] font-bold text-gray-950">
            {e.position}
            {e.company && <span className="font-semibold text-gray-700"> | {e.company}</span>}
          </div>
          <span className="whitespace-nowrap text-[12px] font-medium text-gray-600">
            {dateRange(e.startDate, e.endDate, e.current, cvText.present)}
          </span>
        </div>
        {e.location && (
          <div className="text-[12px] text-gray-600 font-medium">{e.location}</div>
        )}
        <ul className={`mt-1 list-disc ${listSpacing} pl-4 text-[13px] leading-relaxed text-gray-800`}>
          {e.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    ) : (
      <div className={itemPadding}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold text-gray-900">
            {e.position}
            {e.company && <span className="font-normal">, {e.company}</span>}
          </span>
          <span className="whitespace-nowrap text-[12px] text-gray-500">
            {dateRange(e.startDate, e.endDate, e.current, cvText.present)}
          </span>
        </div>
        {e.location && (
          <div className="text-[12px] italic text-gray-500">{e.location}</div>
        )}
        <ul className={`mt-1 list-disc ${listSpacing} pl-4 text-[13px] leading-relaxed text-gray-700`}>
          {e.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    );

  const renderEducation = (e: EducationItem) =>
    isAcademic ? (
      <div className={itemPadding}>
        {academicEntryHeader(
          e.school,
          [e.degree, e.field].filter(Boolean).join(", "),
          e.location,
          dateRange(e.startDate, e.endDate, false, cvText.present)
        )}
        {e.gpa && (
          <div className="text-[12px] text-gray-700 font-medium">
            {cvText.gpa}: {e.gpa}
          </div>
        )}
      </div>
    ) : (
      <div className={itemPadding}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold text-gray-900">
            {e.school}
          </span>
          <span className="whitespace-nowrap text-[12px] text-gray-500">
            {dateRange(e.startDate, e.endDate, false, cvText.present)}
          </span>
        </div>
        <div className="text-[12px] text-gray-700">
          {[e.degree, e.field].filter(Boolean).join(" - ")}
          {e.gpa && <span className="text-gray-500 font-medium"> · {cvText.gpa} {e.gpa}</span>}
        </div>
      </div>
    );

  const renderProject = (pr: ProjectItem) => {
    const dates = dateRange(pr.startDate || "", pr.endDate || "", pr.current === true, cvText.present);
    return (
      <div className={itemPadding}>
        {isAcademic ? (
          academicEntryHeader(pr.name, pr.tech, "", dates)
        ) : (
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-[13px] font-semibold text-gray-900">
              {pr.name}
              {pr.tech && <span className="font-normal text-gray-500"> - {pr.tech}</span>}
            </div>
            {dates && <span className="whitespace-nowrap text-[12px] text-gray-500">{dates}</span>}
          </div>
        )}
        {pr.link && (
          <div className="break-all text-[12px] text-gray-500">{pr.link}</div>
        )}
        <ul className={`mt-0.5 list-disc ${listSpacing} pl-4 text-[13px] leading-relaxed text-gray-700`}>
          {pr.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    );
  };

  const displayCV = useMemo(() => sortResumeTimelines(cv), [cv]);
  const p = cv.personal;
  const profilePhoto = isProfilePhotoDataUrl(p.photoDataUrl) ? p.photoDataUrl : "";
  const photoFrame = isPhotoFrame(p.photoFrame) ? p.photoFrame : "circle";
  const profilePhotoSize = normalizeProfilePhotoSize(p.photoSize);
  const photoFrameClass =
    photoFrame === "circle"
      ? "rounded-full border border-slate-200"
      : photoFrame === "rounded"
      ? "rounded-xl border border-slate-200"
      : photoFrame === "polaroid"
      ? "rounded-sm border-4 border-b-[12px] border-white shadow-sm"
      : "rounded-none border border-slate-200";
  const profilePhotoClass = `${photoFrameClass} shrink-0 object-cover`;
  const profilePhotoStyle = {
    width: profilePhotoSize,
    height: profilePhotoSize + (photoFrame === "polaroid" ? 8 : 0),
  };
  const skills = cv.skills.filter((s) => s.name.trim());
  const awards = displayCV.awards.filter((a) => a.trim());
  const memberships = displayCV.memberships.filter((m) => m.trim());
  const publications = displayCV.publications.filter(
    (pub) => pub.title.trim() || pub.authors.trim() || pub.venue.trim()
  );

  const hasContent = (e: ExperienceItem) =>
    e.position.trim() || e.company.trim() || e.location.trim() || e.bullets.some((b) => b.trim());
  const hasEduContent = (e: EducationItem) =>
    e.school.trim() || e.degree.trim() || e.field.trim() || e.location.trim() || e.gpa.trim();
  const hasProjectContent = (pr: ProjectItem) =>
    pr.name.trim() || pr.tech.trim() || pr.link.trim() || pr.bullets.some((b) => b.trim());

  const expItems = displayCV.experience.filter(hasContent);
  const eduItems = displayCV.education.filter(hasEduContent);
  const prjItems = displayCV.projects.filter(hasProjectContent);
  const leadItems = displayCV.leadership.filter(hasContent);

  // ---- Build the ordered list of blocks dynamically ----
  const blocks = useMemo<Block[]>(() => {
    const list: Block[] = [];

    // Header Block
    if (isSectionVisible(cv, "personal")) {
      list.push({
        key: "header",
        keepWithNext: false,
        node: isAcademic ? (
          <header className="pb-1.5 text-center">
            {profilePhoto && (
              <img src={profilePhoto} alt={cvText.profilePhotoAlt} className={`${profilePhotoClass} mx-auto mb-1.5`} style={profilePhotoStyle} />
            )}
            <h1 className="text-[24px] font-bold uppercase tracking-[0.18em] text-gray-900">
              {p.fullName}
            </h1>
            <div className="mt-1 text-[12px] text-gray-700">
              {[p.email, p.phone, p.location, p.website, p.linkedin]
                .filter(Boolean)
                .join("  |  ")}
            </div>
          </header>
        ) : isExecutive ? (
          <header className="pb-1.5">
            <div className="flex items-end justify-between gap-3 border-b pb-1" style={{ borderColor: accent }}>
              <div className="flex min-w-0 items-center gap-3">
                {profilePhoto && (
                  <img src={profilePhoto} alt={cvText.profilePhotoAlt} className={profilePhotoClass} style={profilePhotoStyle} />
                )}
                <div className="min-w-0">
                  <h1 className="text-[26px] font-extrabold uppercase tracking-tight text-gray-950">
                    {p.fullName}
                  </h1>
                  {p.title && (
                    <div className="text-[13px] font-semibold tracking-wide" style={{ color: accent }}>
                      {p.title}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right text-[12px] leading-tight text-gray-600">
                {[p.email, p.phone, p.location, p.website, p.linkedin]
                  .filter(Boolean)
                  .map((it, i) => (
                    <div key={i}>{it}</div>
                  ))}
              </div>
            </div>
          </header>
        ) : (
          <header className={isModern ? "pb-1.5" : "pb-1.5 text-center"}>
            <div className={`flex gap-3 ${isModern ? "items-start justify-between" : "flex-col items-center"}`}>
              {!isModern && profilePhoto && (
                <img src={profilePhoto} alt={cvText.profilePhotoAlt} className={profilePhotoClass} style={profilePhotoStyle} />
              )}
              <div className={isModern ? "min-w-0 flex-1" : "w-full text-center"}>
                <h1
                  className="text-[26px] font-bold leading-tight"
                  style={{ color: isModern ? accent : "#111827" }}
                >
                  {p.fullName}
                </h1>
                {p.title && (
                  <div className="text-[13px] font-medium text-gray-600">{p.title}</div>
                )}
                <div className={isModern ? "mt-1" : "mt-1 flex justify-center"}>
                  <div className="text-[12px] leading-snug">
                    {[p.email, p.phone, p.location, p.website, p.linkedin]
                      .filter(Boolean)
                      .map((it, i, arr) => (
                        <span key={i}>
                          {it}
                          {i < arr.length - 1 && <span className="mx-1.5 opacity-50">•</span>}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
              {isModern && profilePhoto && (
                <img src={profilePhoto} alt={cvText.profilePhotoAlt} className={profilePhotoClass} style={profilePhotoStyle} />
              )}
            </div>
            {isModern && (
              <div className="mt-1.5 h-[3px] w-full" style={{ background: accent }} />
            )}
          </header>
        ),
      });
    }

    const addSection = (key: string, title: string) =>
      list.push({
        key: `t_${key}`,
        keepWithNext: true,
        node: <SectionTitle>{title}</SectionTitle>,
      });

    const activeOrder = getSectionOrder(cv);

    activeOrder.forEach((secId) => {
      if (!isSectionVisible(cv, secId) || secId === "personal") return;

      switch (secId) {
        case "summary":
          if (cv.summary.trim()) {
            addSection("summary", getPreviewSectionTitle("summary", language, template));
            list.push({
              key: "summary",
              keepWithNext: false,
              node: (
                <p className="pb-1.5 text-[13px] leading-relaxed text-gray-800">
                  {cv.summary}
                </p>
              ),
            });
          }
          break;

        case "education":
          if (eduItems.length > 0) {
            addSection("edu", getPreviewSectionTitle("education", language, template));
            eduItems.forEach((e) =>
              list.push({
                key: `edu_${e.id}`,
                keepWithNext: false,
                node: renderEducation(e),
              })
            );
          }
          break;

        case "experience":
          if (expItems.length > 0) {
            addSection("exp", getPreviewSectionTitle("experience", language, template));
            expItems.forEach((e) =>
              list.push({
                key: `exp_${e.id}`,
                keepWithNext: false,
                node: renderExperience(e),
              })
            );
          }
          break;

        case "skills":
          if (skills.length > 0) {
            addSection("skills", getPreviewSectionTitle("skills", language, template));
            list.push({
              key: "skills",
              keepWithNext: false,
              node: (
                <div className="pb-1.5 text-[13px] leading-relaxed text-gray-800 space-y-0.5">
                  {skills.map((s) => (
                    <div key={s.id} className="flex flex-wrap items-baseline gap-1">
                      <span className="font-semibold text-gray-900">{s.name}:</span>
                      <span className="text-gray-700">{s.technologies || "—"}</span>
                    </div>
                  ))}
                </div>
              ),
            });
          }
          break;

        case "projects":
          if (prjItems.length > 0) {
            addSection("prj", getPreviewSectionTitle("projects", language, template));
            prjItems.forEach((pr) =>
              list.push({
                key: `prj_${pr.id}`,
                keepWithNext: false,
                node: renderProject(pr),
              })
            );
          }
          break;

        case "certifications":
          if (cv.certifications.length > 0) {
            addSection("cert", getPreviewSectionTitle("certifications", language, template));
            list.push({
              key: "cert",
              keepWithNext: false,
              node: (
                <ul className="space-y-0.5 pb-1.5 text-[13px] text-gray-800">
                  {displayCV.certifications.map((c) => (
                    <li key={c.id}>
                      <span className="font-semibold text-gray-900">{c.name}</span>
                      {c.issuer && <span className="text-gray-600"> — {c.issuer}</span>}
                      {c.date && <span className="text-gray-500"> ({c.date})</span>}
                    </li>
                  ))}
                </ul>
              ),
            });
          }
          break;

        case "leadership":
          if (leadItems.length > 0) {
            addSection("lead", getPreviewSectionTitle("leadership", language, template));
            leadItems.forEach((e) =>
              list.push({
                key: `lead_${e.id}`,
                keepWithNext: false,
                node: renderExperience(e),
              })
            );
          }
          break;

        case "publications":
          if (publications.length > 0) {
            addSection("pub", getPreviewSectionTitle("publications", language, template));
            list.push({
              key: "pub",
              keepWithNext: false,
              node: (
                <ol className="list-decimal space-y-1 pl-4 pb-1.5 text-[13px] leading-snug text-gray-800">
                  {publications.map((pub) => {
                    const meta = [pub.venue, pub.year].filter(Boolean).join(", ");
                    return (
                      <li key={pub.id}>
                        {pub.authors && <span>{pub.authors}. </span>}
                        <span className="italic">{pub.title}</span>
                        {meta && <span>. {meta}</span>}
                        {pub.link && (
                          <span className="text-gray-500"> — {pub.link}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              ),
            });
          }
          break;

        case "awards":
          if (awards.length > 0) {
            addSection("awards", getPreviewSectionTitle("awards", language, template));
            list.push({
              key: "awards",
              keepWithNext: false,
              node: (
                <ul className="list-disc space-y-0.5 pb-1.5 pl-4 text-[13px] leading-relaxed text-gray-800">
                  {awards.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              ),
            });
          }
          break;

        case "memberships":
          if (memberships.length > 0) {
            addSection("memb", getPreviewSectionTitle("memberships", language, template));
            list.push({
              key: "memb",
              keepWithNext: false,
              node: (
                <ul className="space-y-0.5 pb-1.5 text-[13px] text-gray-800">
                  {memberships.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              ),
            });
          }
          break;

        case "languages":
          if (cv.languages.filter((l) => l.name.trim()).length > 0) {
            addSection("lang", getPreviewSectionTitle("languages", language, template));
            list.push({
              key: "lang",
              keepWithNext: false,
              node: (
                <p className="pb-1.5 text-[13px] text-gray-800">
                  {cv.languages
                    .filter((l) => l.name.trim())
                    .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
                    .join("  •  ")}
                </p>
              ),
            });
          }
          break;
      }
    });

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cv, accent, isModern, isMinimal, isAcademic, isExecutive, hiddenSections, density, sectionOrder]);

  // Measure block heights, then pack into pages
  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pages, setPages] = useState<number[][] | null>(null);
  const signature = JSON.stringify({ cv, hiddenSections, density, fontSize, fontFamily, sectionOrder });

  const prevSignature = useRef(signature);
  if (prevSignature.current !== signature) {
    prevSignature.current = signature;
    setPages(null);
  }

  useLayoutEffect(() => {
    const heights = blocks.map((_, i) => measureRefs.current[i]?.offsetHeight ?? 0);
    const allMeasured = heights.every((h) => h > 0);
    if (!allMeasured) return;

    const result: number[][] = [[]];
    let cur = 0;
    let used = 0;

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const h = heights[i];

      // Keep a heading with the next block(s) that also request this behavior,
      // then stop. Do not group the entire section or long sections leave large
      // empty gaps at the bottom of the previous page.
      let keepGroupHeight = h;
      let groupEnd = i;
      while (blocks[groupEnd]?.keepWithNext && groupEnd + 1 < blocks.length) {
        groupEnd++;
        keepGroupHeight += heights[groupEnd];
      }

      const wouldOverflow = used + keepGroupHeight > LIMIT;

      if (wouldOverflow && result[cur].length > 0) {
        result.push([]);
        cur++;
        used = 0;
      }

      result[cur].push(i);
      used += h;
    }

    while (result.length > 1 && result[result.length - 1].length === 0) {
      result.pop();
    }

    setPages(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, template]);

  const sheetClass = `cv-sheet cv-page ${fontClass} text-[#1f2937]`;
  const resolvedPages = pages ?? [blocks.map((_, i) => i)];

  return (
    <div className="cv-pages flex flex-col items-center gap-6" lang={language}>
      {/* Hidden measurer */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          visibility: "hidden",
          zIndex: -1,
        }}
      >
        <div className={`${fontClass} text-[#1f2937]`} style={{ width: "210mm" }}>
          <div className="px-12">
            {blocks.map((b, i) => (
              <div
                key={b.key}
                ref={(el) => {
                  measureRefs.current[i] = el;
                }}
              >
                {b.node}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Visible paginated pages */}
      {resolvedPages.map((idxs, pageIdx) => {
        const valid = idxs.filter((i) => blocks[i]);
        if (valid.length === 0) return null;
        return (
          <div key={pageIdx} className={sheetClass}>
            <div className="cv-page-content px-12 py-9 flex flex-col min-h-[297mm] justify-between">
              <div>
                {valid.map((i) => (
                  <div key={blocks[i].key} className="cv-block">
                    {blocks[i].node}
                  </div>
                ))}
              </div>
              {/* Page Number indicator */}
              {resolvedPages.length > 1 && (
                <div className="cv-page-number mt-4 pt-2 border-t border-gray-200 text-center text-[9.5px] text-gray-400 select-none">
                  {cvText.pageOf(pageIdx + 1, resolvedPages.length)}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
