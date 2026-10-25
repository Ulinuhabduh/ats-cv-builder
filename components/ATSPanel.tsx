"use client";

import { useMemo, useState } from "react";
import { useCVStore } from "@/lib/store";
import { analyzeCV } from "@/lib/atsAnalyzer";
import { generatePlainText } from "@/lib/projectIO";
import { isSectionVisible } from "@/lib/cvSections";
import { AIReviewResult, isAIReviewResult } from "@/lib/aiReview";
import { SectionId } from "@/lib/types";
import { Textarea, Input, Icon, useToast } from "./ui";

function scoreColor(score: number) {
  if (score >= 80) return "#059669"; // Emerald 600
  if (score >= 55) return "#d97706"; // Amber 600
  return "#e11d48"; // Rose 600
}

function scoreLabel(score: number) {
  if (score >= 80)
    return { text: "Strong content signals", color: "bg-emerald-50 text-emerald-700 border border-emerald-200" };
  if (score >= 55)
    return { text: "Some content gaps", color: "bg-amber-50 text-amber-700 border border-amber-200" };
  return { text: "Content needs work", color: "bg-rose-50 text-rose-700 border border-rose-200" };
}

function aiScoreLabel(score: number) {
  if (score >= 80) return "Strong content";
  if (score >= 55) return "Room to improve";
  return "Needs attention";
}

function ScoreRing({ score }: { score: number }) {
  const color = scoreColor(score);
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <div
        className="absolute inset-0 rounded-full opacity-10 blur-xl"
        style={{ background: color }}
      />
      <svg viewBox="0 0 100 100" className="relative h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f1f5f9" strokeWidth="8" />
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
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(0.16, 1, 0.3, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-slate-900">
          {score}
        </span>
        <span className="text-[10.5px] font-semibold text-slate-400">/ 100</span>
      </div>
    </div>
  );
}

export default function ATSPanel({
  onNavigateToSection,
}: {
  onNavigateToSection?: (section: SectionId) => void;
}) {
  const { cv, jobDescription, setJobDescription } = useCVStore();
  const [checkFilter, setCheckFilter] = useState<"all" | "missing" | "passed">("all");
  const [apiKey, setApiKey] = useState("");
  const [aiReview, setAiReview] = useState<AIReviewResult | null>(null);
  const [reviewedInput, setReviewedInput] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [aiReviewError, setAiReviewError] = useState("");
  const { showToast } = useToast();

  const report = useMemo(() => analyzeCV(cv, jobDescription), [cv, jobDescription]);
  const resumeForReview = useMemo(() => {
    return generatePlainText({
      ...cv,
      personal: {
        ...cv.personal,
        fullName: "",
        email: "",
        phone: "",
        location: "",
        website: "",
        linkedin: "",
      },
    });
  }, [cv]);
  const contactInfo = useMemo(() => {
    const personalSectionVisible = isSectionVisible(cv, "personal");
    if (!personalSectionVisible) {
      return { personalSectionVisible, presentFields: [], missingFields: [] };
    }

    const fields = [
      { id: "email", value: cv.personal.email },
      { id: "phone", value: cv.personal.phone },
      { id: "location", value: cv.personal.location },
      { id: "website", value: cv.personal.website },
      { id: "linkedin", value: cv.personal.linkedin },
    ] as const;
    return {
      personalSectionVisible,
      presentFields: fields.filter((field) => field.value.trim()).map((field) => field.id),
      missingFields: fields.filter((field) => !field.value.trim()).map((field) => field.id),
    };
  }, [cv]);
  const currentReviewInput = useMemo(
    () => JSON.stringify({ resume: resumeForReview, jobDescription, contactInfo }),
    [resumeForReview, jobDescription, contactInfo]
  );
  const isReviewCurrent = Boolean(aiReview && reviewedInput === currentReviewInput);
  const hasStaleReview = Boolean(aiReview && reviewedInput !== currentReviewInput);

  const requestAIReview = async () => {
    if (!apiKey.trim()) {
      setAiReviewError("Enter your OpenAI API key to continue.");
      return;
    }
    if (!resumeForReview.trim()) {
      setAiReviewError("Add content to a visible resume section before requesting a review.");
      return;
    }

    setIsReviewing(true);
    setAiReviewError("");
    const inputSnapshot = currentReviewInput;

    try {
      const response = await fetch("/api/ai-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({ resume: resumeForReview, jobDescription, contactInfo }),
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          result && typeof result === "object" && "error" in result && typeof result.error === "string"
            ? result.error
            : "The AI review could not be completed. Please try again.";
        throw new Error(message);
      }
      if (!isAIReviewResult(result)) {
        throw new Error("The AI returned an incomplete review. Please try again.");
      }

      setAiReview(result);
      setReviewedInput(inputSnapshot);
    } catch (error) {
      setAiReviewError(
        error instanceof Error ? error.message : "The AI review could not be completed. Please try again."
      );
    } finally {
      setIsReviewing(false);
    }
  };

  const verdict =
  report.score >= 80
      ? "Your CV meets many of the built-in content checks."
      : report.score >= 55
      ? "Your CV has a solid base; the checklist below highlights content that may need attention."
      : "Several common resume-content checks are missing. Review the checklist below.";

  const passedChecks = report.checks.filter((c) => c.passed);
  const failingChecks = report.checks.filter((c) => !c.passed);
  const { text: labelText, color: labelColor } = scoreLabel(report.score);

  const displayedChecks =
    checkFilter === "missing"
      ? failingChecks
      : checkFilter === "passed"
      ? passedChecks
      : report.checks;

  const copyKeyword = (keyword: string) => {
    navigator.clipboard.writeText(keyword);
    showToast(`Keyword "${keyword}" copied!`);
  };

  return (
    <div className="space-y-4">
      {/* Score Header Card */}
      <div className="animate-fade-up relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <ScoreRing score={report.score} />
          <div className="min-w-0 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-sm font-bold text-slate-900">Resume Content Checklist</h3>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${labelColor}`}
              >
                {labelText}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{verdict}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
              Heuristic guidance only; this does not test a specific ATS parser or predict ranking.
            </p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 border-t border-slate-100 pt-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Words</span>
            <div className="text-sm font-bold text-slate-900">{report.stats.wordCount}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Bullets</span>
            <div className="text-sm font-bold text-slate-900">{report.stats.bulletCount}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Action Verbs</span>
            <div className="text-sm font-bold text-emerald-600">{report.stats.actionVerbBulletsCount}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Metrics (Numbers)</span>
            <div className="text-sm font-bold text-indigo-600">{report.stats.metricBulletsCount}</div>
          </div>
        </div>
      </div>

      {/* Optional BYOK AI review */}
      <section className="animate-fade-up overflow-hidden rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-xs" aria-labelledby="ai-review-title">
        <div className="flex items-start gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700">
            <Icon name="sparkles" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 id="ai-review-title" className="text-sm font-bold text-slate-900">AI Resume Review</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Get a content score and specific suggestions. This is guidance, not an ATS parsing test or hiring prediction.
            </p>
          </div>
        </div>

        <p className="mt-3 text-[10.5px] leading-relaxed text-slate-500">
          Your key isn&apos;t saved. Resume text and the optional job description are sent to OpenAI; charges may apply.
        </p>

        <label htmlFor="openai-api-key" className="mt-4 block text-xs font-semibold text-slate-700">
          OpenAI API key
        </label>
        <div className="mt-1.5 flex gap-2">
          <Input
            id="openai-api-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="sk-..."
            aria-describedby="openai-key-help"
            className="min-w-0 font-mono text-xs"
          />
          {apiKey && (
            <button
              type="button"
              onClick={() => setApiKey("")}
              className="shrink-0 rounded-xl px-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Clear OpenAI API key"
            >
              Clear
            </button>
          )}
        </div>
        <p id="openai-key-help" className="mt-1 text-[10.5px] text-slate-500">
          The key is cleared when you leave this tab, refresh, or close the page. It is never included in your saved CV project.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={requestAIReview}
            disabled={isReviewing || !apiKey.trim() || !resumeForReview.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            {isReviewing ? "Reviewing…" : hasStaleReview ? "Review updated CV" : "Review with AI"}
          </button>
          <span className="text-[10.5px] text-slate-500">
            {jobDescription.trim()
              ? "Includes relevance to the job description."
              : "Paste a job description in the matcher below for role-specific feedback."}
          </span>
        </div>

        {aiReviewError && (
          <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700">
            {aiReviewError}
          </p>
        )}
        {hasStaleReview && !isReviewing && (
          <p role="status" className="mt-3 text-xs text-amber-700">
            The resume or job description changed since this score. Run a new review for current feedback.
          </p>
        )}

        {aiReview && isReviewCurrent && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <ScoreRing score={aiReview.score} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">AI content score</h4>
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                    {aiScoreLabel(aiReview.score)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{aiReview.summary}</p>
              </div>
            </div>

            {aiReview.strengths.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-2 text-xs font-bold text-slate-800">What is working</h4>
                <ul className="space-y-1.5">
                  {aiReview.strengths.map((strength, index) => (
                    <li key={`${index}-${strength}`} className="flex gap-2 text-xs leading-relaxed text-slate-600">
                      <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiReview.improvements.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-2 text-xs font-bold text-slate-800">What to improve</h4>
                <ul className="space-y-2">
                  {aiReview.improvements.map((item, index) => (
                    <li key={`${index}-${item.area}`} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-800">{item.area}</span>
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          item.priority === "high"
                            ? "bg-rose-100 text-rose-700"
                            : item.priority === "medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-600"
                        }`}>
                          {item.priority} priority
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{item.issue}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                        <span className="font-semibold">Try:</span> {item.recommendation}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
                        <span className="font-semibold">Evidence:</span> {item.evidence.map((quote) => `“${quote}”`).join(" · ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {aiReview.improvements.length === 0 && (
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                No specific improvement passed the evidence check. Review the resume manually or try again.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Interactive Checklist */}
      <div className="animate-fade-up rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Resume Content Checks</h3>
            <p className="text-[11px] text-slate-500">Click on any failing check to jump directly to that section.</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={() => setCheckFilter("all")}
              className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${
                checkFilter === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              All ({report.checks.length})
            </button>
            <button
              onClick={() => setCheckFilter("missing")}
              className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${
                checkFilter === "missing" ? "bg-white text-amber-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Needs Fix ({failingChecks.length})
            </button>
            <button
              onClick={() => setCheckFilter("passed")}
              className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${
                checkFilter === "passed" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Passed ({passedChecks.length})
            </button>
          </div>
        </div>

        <ul className="space-y-2">
          {displayedChecks.map((c) => (
            <li
              key={c.id}
              onClick={() => {
                if (!c.passed && onNavigateToSection) {
                  onNavigateToSection(c.sectionId);
                }
              }}
              className={`group flex items-start justify-between gap-3 rounded-xl border p-3 transition ${
                c.passed
                  ? "border-slate-100 bg-slate-50/40"
                  : "cursor-pointer border-amber-200 bg-amber-50/40 hover:border-amber-300 hover:bg-amber-50"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                    c.passed
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  <Icon name={c.passed ? "check" : "alert"} className="h-3 w-3" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        c.passed ? "text-slate-600" : "text-slate-900"
                      }`}
                    >
                      {c.label}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 uppercase">
                      {c.category}
                    </span>
                  </div>
                  {!c.passed && (
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {c.hint}
                    </p>
                  )}
                </div>
              </div>
              {!c.passed && onNavigateToSection && (
                <span className="shrink-0 text-[10.5px] font-bold text-brand-600 group-hover:underline flex items-center gap-1 self-center">
                  Fix <Icon name="chevron" className="h-3 w-3 rotate-[-90deg]" />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Keyword Match Against Job Description */}
      <div className="animate-fade-up rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand-50 text-brand-600 border border-brand-200">
            <Icon name="target" className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-sm font-bold text-slate-900">Target Job Description Matcher</h3>
        </div>
        <p className="mt-1 mb-3 text-xs text-slate-500 leading-relaxed">
          Paste the job requirements from LinkedIn, Jobstreet, or company careers page. We'll extract keywords and match them against your CV.
        </p>
        <p className="-mt-1 mb-3 text-[10.5px] leading-relaxed text-slate-500">
          This is an exact-term estimate, not semantic matching. Only add a term if it accurately describes your experience.
        </p>
        <Textarea
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste job description / requirements here (e.g. 'We are looking for a Senior React Engineer with TypeScript, Docker, GraphQL, AWS experience...')"
        />

        {report.keywords && (
          <div className="mt-4 space-y-3.5 border-t border-slate-100 pt-4">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${report.keywords.coverage}%`,
                  background: scoreColor(report.keywords.coverage),
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Exact-Term Match Estimate</span>
              <span
                className="text-base font-extrabold"
                style={{ color: scoreColor(report.keywords.coverage) }}
              >
                {report.keywords.coverage}%
              </span>
            </div>

            {report.keywords.missing.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1 text-[11.5px] font-semibold text-amber-800">
                  <Icon name="alert" className="h-3.5 w-3.5 text-amber-600" />
                  JD terms not found ({report.keywords.missing.length}) — click to copy:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {report.keywords.missing.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => copyKeyword(k)}
                      title="Click to copy keyword"
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 transition hover:border-amber-300 hover:bg-amber-100 active:scale-95 shadow-2xs"
                    >
                      <span>+ {k}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {report.keywords.matched.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1 text-[11.5px] font-semibold text-emerald-800">
                  <Icon name="check" className="h-3.5 w-3.5 text-emerald-600" />
                  Matched Keywords ({report.keywords.matched.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {report.keywords.matched.map((k) => (
                    <span
                      key={k}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"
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
