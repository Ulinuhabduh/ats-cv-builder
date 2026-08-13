"use client";

import { useMemo } from "react";
import { useCVStore } from "@/lib/store";
import { analyzeCV } from "@/lib/atsAnalyzer";
import { Textarea, Icon } from "./ui";

function scoreColor(score: number) {
  if (score >= 80) return "#34d399";
  if (score >= 55) return "#fbbf24";
  return "#f87171";
}

function scoreLabel(score: number) {
  if (score >= 80) return { text: "Great", color: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30" };
  if (score >= 55) return { text: "Decent", color: "bg-amber-500/15 text-amber-300 ring-amber-400/30" };
  return { text: "Needs work", color: "bg-red-500/15 text-red-300 ring-red-400/30" };
}

function ScoreRing({ score }: { score: number }) {
  const color = scoreColor(score);
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <div
        className="absolute inset-0 rounded-full opacity-20 blur-2xl"
        style={{ background: color }}
      />
      <svg viewBox="0 0 100 100" className="relative h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="text-[10px] font-medium text-zinc-500">/ 100</span>
      </div>
    </div>
  );
}

export default function ATSPanel() {
  const { cv, jobDescription, setJobDescription } = useCVStore();
  const report = useMemo(() => analyzeCV(cv, jobDescription), [cv, jobDescription]);

  const verdict =
    report.score >= 80
      ? "Great! Your CV is strong for ATS."
      : report.score >= 55
      ? "Decent — there's still room to improve."
      : "Needs work to pass ATS screening.";

  const passed = report.checks.filter((c) => c.passed).length;
  const { text: labelText, color: labelColor } = scoreLabel(report.score);

  return (
    <div className="space-y-4">
      {/* Score */}
      <div className="animate-fade-up relative overflow-hidden rounded-2xl glass p-5 shadow-card">
        <div
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-[0.07]"
          style={{ background: scoreColor(report.score) }}
        />
        <div className="relative flex items-center gap-4">
          <ScoreRing score={report.score} />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">ATS Score</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">{verdict}</p>
            <span
              className={`mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${labelColor}`}
            >
              {labelText}
            </span>
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div className="animate-fade-up rounded-2xl glass p-5 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Checklist</h3>
          <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-zinc-400">
            {passed}/{report.checks.length} passed
          </span>
        </div>
        <ul className="space-y-2.5">
          {report.checks.map((c) => (
            <li key={c.id} className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  c.passed
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                <Icon name={c.passed ? "check" : "alert"} className="h-3 w-3" />
              </span>
              <div className="min-w-0">
                <span
                  className={`text-xs font-medium ${
                    c.passed ? "text-zinc-400" : "text-zinc-100"
                  }`}
                >
                  {c.label}
                </span>
                {!c.passed && (
                  <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
                    {c.hint}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Keyword match */}
      <div className="animate-fade-up rounded-2xl glass p-5 shadow-card">
        <h3 className="text-sm font-semibold text-white">Match Against a Job</h3>
        <p className="mt-0.5 mb-3 text-xs text-zinc-400">
          Paste a job description and we'll check which keywords are already in your CV.
        </p>
        <Textarea
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here..."
        />

        {report.keywords && (
          <div className="mt-4 space-y-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${report.keywords.coverage}%`,
                  background: scoreColor(report.keywords.coverage),
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Keyword match</span>
              <span
                className="text-sm font-bold"
                style={{ color: scoreColor(report.keywords.coverage) }}
              >
                {report.keywords.coverage}%
              </span>
            </div>
            {report.keywords.matched.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <Icon name="check" className="h-3 w-3" />
                  Found ({report.keywords.matched.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {report.keywords.matched.map((k) => (
                    <span
                      key={k}
                      className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300 ring-1 ring-emerald-400/25"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {report.keywords.missing.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-400">
                  <Icon name="alert" className="h-3 w-3" />
                  Missing — consider adding ({report.keywords.missing.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {report.keywords.missing.map((k) => (
                    <span
                      key={k}
                      className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-300 ring-1 ring-red-400/25"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
