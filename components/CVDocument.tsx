"use client";

import { useLayoutEffect, useMemo, useRef, useState, ReactNode } from "react";
import {
  CVData,
  ExperienceItem,
  EducationItem,
  ProjectItem,
} from "@/lib/types";

// A4 geometry in CSS pixels (1mm = 96/25.4 px).
const MM = 96 / 25.4;
const PAGE_H = 297 * MM; // ~1122.5px
const PAD_Y = 40; // py-10 top + bottom
const CONTENT_H = PAGE_H - PAD_Y * 2; // usable height inside one page
const SAFETY = 30; // generous buffer
const LIMIT = CONTENT_H - SAFETY;

function dateRange(start: string, end: string, current: boolean) {
  const right = current ? "Present" : end;
  if (start && right) return `${start} – ${right}`;
  return start || right || "";
}

interface Block {
  key: string;
  /** Section titles must not be left alone at the bottom of a page. */
  keepWithNext: boolean;
  node: ReactNode;
}

/** Single-column, ATS-safe document, auto-paginated into A4 pages. */
export default function CVDocument({ cv }: { cv: CVData }) {
  const { template, accentColor: accent } = cv;
  const isMinimal = template === "minimal";
  const isModern = template === "modern";
  const isClassic = template === "classic";
  const isAcademic = template === "academic";
  const fontClass = isClassic || isAcademic ? "font-cv" : "font-cvsans";

  const headingStyle: React.CSSProperties = isModern
    ? { color: accent, borderColor: accent }
    : { color: "#111827", borderColor: "#111827" };

  // Each block carries its own spacing via padding so heights are exact.
  const SectionTitle = ({ children }: { children: string }) => (
    <h2
      className={`text-[12px] font-bold uppercase ${
        isAcademic
          ? "pt-3 pb-0.5 tracking-normal border-b-2"
          : isMinimal
          ? "pt-3 pb-1 tracking-wide border-0"
          : "pt-3 pb-1 tracking-wide border-b"
      }`}
      style={headingStyle}
    >
      {children}
    </h2>
  );

  /** Two-row entry header used by Academic template:
   *  line 1: BOLD UPPERCASE left, location right
   *  line 2: italic role left, date range right
   */
  const academicEntryHeader = (
    primary: string,
    secondary: string,
    right1: string,
    right2: string
  ) => (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-bold uppercase text-gray-900">
          {primary || "—"}
        </span>
        <span className="whitespace-nowrap text-[10.5px] text-gray-600">
          {right1}
        </span>
      </div>
      {(secondary || right2) && (
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11.5px] italic text-gray-800">{secondary}</span>
          <span className="whitespace-nowrap text-[10.5px] text-gray-600">
            {right2}
          </span>
        </div>
      )}
    </>
  );

  const renderExperience = (e: ExperienceItem) =>
    isAcademic ? (
      <div className="pb-2.5">
        {academicEntryHeader(
          e.company,
          e.position,
          e.location,
          dateRange(e.startDate, e.endDate, e.current)
        )}
        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[11.5px] leading-snug text-gray-800">
          {e.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    ) : (
      <div className="pb-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] font-semibold text-gray-900">
            {e.position}
            {e.company && <span className="font-normal">, {e.company}</span>}
          </span>
          <span className="whitespace-nowrap text-[10.5px] text-gray-500">
            {dateRange(e.startDate, e.endDate, e.current)}
          </span>
        </div>
        {e.location && (
          <div className="text-[10.5px] italic text-gray-500">{e.location}</div>
        )}
        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px] leading-relaxed text-gray-700">
          {e.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    );

  const renderEducation = (e: EducationItem) =>
    isAcademic ? (
      <div className="pb-1.5">
        {academicEntryHeader(
          e.school,
          [e.degree, e.field].filter(Boolean).join(", "),
          e.location,
          dateRange(e.startDate, e.endDate, false)
        )}
        {e.gpa && (
          <div className="text-[11px] text-gray-700">GPA: {e.gpa}</div>
        )}
      </div>
    ) : (
      <div className="pb-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] font-semibold text-gray-900">
            {e.school}
          </span>
          <span className="whitespace-nowrap text-[10.5px] text-gray-500">
            {dateRange(e.startDate, e.endDate, false)}
          </span>
        </div>
        <div className="text-[11px] text-gray-700">
          {[e.degree, e.field].filter(Boolean).join(" - ")}
          {e.gpa && <span className="text-gray-500"> · GPA {e.gpa}</span>}
        </div>
      </div>
    );

  const renderProject = (pr: ProjectItem) =>
    isAcademic ? (
      <div className="pb-2">
        {academicEntryHeader(pr.name, pr.tech, pr.link, "")}
        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[11.5px] leading-snug text-gray-800">
          {pr.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    ) : (
      <div className="pb-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] font-semibold text-gray-900">
            {pr.name}
            {pr.tech && (
              <span className="font-normal text-gray-500"> - {pr.tech}</span>
            )}
          </span>
          {pr.link && (
            <span className="text-[10.5px] text-gray-500">{pr.link}</span>
          )}
        </div>
        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[11.5px] leading-relaxed text-gray-700">
          {pr.bullets.filter((b) => b.trim()).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    );

  const p = cv.personal;
  const skills = cv.skills.filter((s) => s.name.trim());
  const awards = cv.awards.filter((a) => a.trim());
  const memberships = cv.memberships.filter((m) => m.trim());
  const publications = cv.publications.filter(
    (pub) => pub.title.trim() || pub.authors.trim() || pub.venue.trim()
  );

  // Filter out entries that are completely empty (all meaningful fields are blank)
  const hasContent = (e: ExperienceItem) =>
    e.position.trim() || e.company.trim() || e.location.trim() || e.bullets.some((b) => b.trim());
  const hasEduContent = (e: EducationItem) =>
    e.school.trim() || e.degree.trim() || e.field.trim() || e.location.trim() || e.gpa.trim();
  const hasProjectContent = (pr: ProjectItem) =>
    pr.name.trim() || pr.tech.trim() || pr.link.trim() || pr.bullets.some((b) => b.trim());

  const expItems = cv.experience.filter(hasContent);
  const eduItems = cv.education.filter(hasEduContent);
  const prjItems = cv.projects.filter(hasProjectContent);
  const leadItems = cv.leadership.filter(hasContent);

  // ---- Build the ordered list of blocks ----
  const blocks = useMemo<Block[]>(() => {
    const list: Block[] = [];

    // ---- Header ----
    list.push({
      key: "header",
      keepWithNext: false,
      node: isAcademic ? (
        <header className="pb-2 text-center">
          <h1 className="text-[24px] font-bold uppercase tracking-[0.18em] text-gray-900">
            {p.fullName}
          </h1>
          <div className="mt-1 text-[11px] text-gray-700">
            {[p.email, p.phone, p.location, p.website, p.linkedin]
              .filter(Boolean)
              .join("  |  ")}
          </div>
        </header>
      ) : (
        <header className={isModern ? "pb-2" : "pb-2 text-center"}>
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
            <div className="text-[11px] leading-snug">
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
          {isModern && (
            <div className="mt-2 h-[3px] w-full" style={{ background: accent }} />
          )}
        </header>
      ),
    });

    const addSection = (key: string, title: string) =>
      list.push({
        key: `t_${key}`,
        keepWithNext: true,
        node: <SectionTitle>{title}</SectionTitle>,
      });

    // ---- Summary ----
    if (cv.summary.trim()) {
      addSection("summary", "Summary");
      list.push({
        key: "summary",
        keepWithNext: false,
        node: (
          <p className="pb-2 text-[11.5px] leading-relaxed text-gray-800">
            {cv.summary}
          </p>
        ),
      });
    }

    // ---- Education (Academic template puts this first under name) ----
    if (isAcademic && eduItems.length > 0) {
      addSection("edu", "Academic");
      eduItems.forEach((e) =>
        list.push({
          key: `edu_${e.id}`,
          keepWithNext: false,
          node: renderEducation(e),
        })
      );
    }

    // ---- Experience ----
    if (expItems.length > 0) {
      addSection("exp", isAcademic ? "Professional Experience" : "Work Experience");
      expItems.forEach((e) =>
        list.push({
          key: `exp_${e.id}`,
          keepWithNext: false,
          node: renderExperience(e),
        })
      );
    }

    // ---- Projects ----
    if (prjItems.length > 0) {
      addSection("prj", "Projects");
      prjItems.forEach((pr) =>
        list.push({
          key: `prj_${pr.id}`,
          keepWithNext: false,
          node: renderProject(pr),
        })
      );
    }

    // ---- Leadership ----
    if (leadItems.length > 0) {
      addSection("lead", "Leadership");
      leadItems.forEach((e) =>
        list.push({
          key: `lead_${e.id}`,
          keepWithNext: false,
          node: renderExperience(e),
        })
      );
    }

    // ---- Education (non-academic templates place this later) ----
    if (!isAcademic && eduItems.length > 0) {
      addSection("edu", "Education");
      eduItems.forEach((e) =>
        list.push({
          key: `edu_${e.id}`,
          keepWithNext: false,
          node: renderEducation(e),
        })
      );
    }

    // ---- Publications ----
    if (publications.length > 0) {
      addSection("pub", "Publications");
      list.push({
        key: "pub",
        keepWithNext: false,
        node: (
          <ol className="list-decimal space-y-1 pl-4 pb-2 text-[11.5px] leading-snug text-gray-800">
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

    // ---- Skills ----
    if (skills.length > 0) {
      addSection("skills", "Technical Skills");
      list.push({
        key: "skills",
        keepWithNext: false,
        node: (
          <p className="pb-2 text-[11.5px] leading-relaxed text-gray-800">
            {skills
              .map((s) =>
                s.technologies.trim()
                  ? `${s.name.trim()} (${s.technologies.trim()})`
                  : s.name.trim()
              )
              .join(", ")}
          </p>
        ),
      });
    }

    // ---- Certifications ----
    if (cv.certifications.length > 0) {
      addSection("cert", "Certifications");
      list.push({
        key: "cert",
        keepWithNext: false,
        node: (
          <ul className="space-y-0.5 pb-2 text-[11.5px] text-gray-800">
            {cv.certifications.map((c) => (
              <li key={c.id}>
                <span className="font-medium">{c.name}</span>
                {c.issuer && <span className="text-gray-500"> — {c.issuer}</span>}
                {c.date && <span className="text-gray-500"> ({c.date})</span>}
              </li>
            ))}
          </ul>
        ),
      });
    }

    // ---- Honors & Awards ----
    if (awards.length > 0) {
      addSection("awards", "Honors & Awards");
      list.push({
        key: "awards",
        keepWithNext: false,
        node: (
          <ul className="list-disc space-y-0.5 pb-2 pl-4 text-[11.5px] leading-relaxed text-gray-800">
            {awards.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        ),
      });
    }

    // ---- Memberships ----
    if (memberships.length > 0) {
      addSection("memb", "Memberships");
      list.push({
        key: "memb",
        keepWithNext: false,
        node: (
          <ul className="space-y-0.5 pb-2 text-[11.5px] text-gray-800">
            {memberships.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        ),
      });
    }

    // ---- Languages ----
    if (cv.languages.filter((l) => l.name.trim()).length > 0) {
      addSection("lang", "Languages");
      list.push({
        key: "lang",
        keepWithNext: false,
        node: (
          <p className="pb-2 text-[11.5px] text-gray-800">
            {cv.languages
              .filter((l) => l.name.trim())
              .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
              .join(", ")}
          </p>
        ),
      });
    }

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cv, accent, isModern, isMinimal, isAcademic]);

  // ---- Measure block heights, then pack into pages ----
  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pages, setPages] = useState<number[][] | null>(null);
  const signature = JSON.stringify(cv);

  // Reset pages when CV data changes
  const prevSignature = useRef(signature);
  if (prevSignature.current !== signature) {
    prevSignature.current = signature;
    setPages(null);
  }

  useLayoutEffect(() => {
    // Measure all blocks first
    const heights = blocks.map((_, i) => measureRefs.current[i]?.offsetHeight ?? 0);

    // Only paginate if all blocks have been measured (non-zero)
    const allMeasured = heights.every((h) => h > 0);
    if (!allMeasured) {
      return; // not ready yet
    }

    const result: number[][] = [[]];
    let cur = 0;
    let used = 0;

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const h = heights[i];

      // For section titles (keepWithNext), look ahead to find the FULL section height.
      // A "section" = title + all consecutive blocks until the next keepWithNext block.
      let sectionHeight = h;
      if (b.keepWithNext) {
        for (let j = i + 1; j < blocks.length; j++) {
          if (blocks[j].keepWithNext) break;
          sectionHeight += heights[j];
        }
      }

      // Check if adding this block (or entire section for titles) would overflow.
      const wouldOverflow = used + sectionHeight > LIMIT;

      if (wouldOverflow && result[cur].length > 0) {
        // Start a new page
        result.push([]);
        cur++;
        used = 0;
      }

      // If this is a section title and the whole section doesn't fit on an EMPTY page,
      // it means the section is larger than one page — just add it anyway and let
      // the next iterations split it naturally.
      result[cur].push(i);
      used += h;
    }

    // Remove empty trailing pages
    while (result.length > 1 && result[result.length - 1].length === 0) {
      result.pop();
    }

    setPages(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, template]);

  const sheetClass = `cv-sheet cv-page ${fontClass} text-[#1f2937]`;

  return (
    <div className="cv-pages flex flex-col items-center gap-6">
      {/* Hidden measurer - positioned off-screen so browser computes full layout */}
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

      {/* Visible paginated pages (fallback before measuring; guards stale indices) */}
      {(pages ?? [blocks.map((_, i) => i)]).map((idxs, pageIdx) => {
        const valid = idxs.filter((i) => blocks[i]);
        if (valid.length === 0) return null;
        return (
          <div key={pageIdx} className={sheetClass}>
            <div className="px-12 py-10">
              {valid.map((i) => (
                <div key={blocks[i].key} className="cv-block">
                  {blocks[i].node}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
