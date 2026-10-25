export type ReviewPriority = "high" | "medium" | "low";

export interface AIReviewImprovement {
  priority: ReviewPriority;
  area: string;
  issue: string;
  recommendation: string;
  evidence: string[];
}

export interface AIReviewResult {
  score: number;
  summary: string;
  strengths: string[];
  improvements: AIReviewImprovement[];
}

export interface AIReviewContactContext {
  personalSectionVisible: boolean;
  presentFields: string[];
  missingFields: string[];
}

function isBoundedString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function clipString(value: string, maxLength: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}

function normalizeEvidenceText(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Keep only concise suggestions that cite text present in the supplied resume/context. */
export function normalizeAIReviewResult(
  value: unknown,
  evidenceSources: string[]
): AIReviewResult | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const result = value as Record<string, unknown>;
  if (
    !Number.isInteger(result.score) ||
    (result.score as number) < 0 ||
    (result.score as number) > 100 ||
    typeof result.summary !== "string" ||
    !result.summary.trim() ||
    !Array.isArray(result.strengths) ||
    !Array.isArray(result.improvements)
  ) {
    return null;
  }

  const strengths = result.strengths
    .filter((strength): strength is string => typeof strength === "string" && Boolean(strength.trim()))
    .slice(0, 4)
    .map((strength) => clipString(strength, 300));
  const normalizedSources = evidenceSources.map(normalizeEvidenceText).filter(Boolean);

  const improvements = result.improvements
    .flatMap((item): AIReviewImprovement[] => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return [];
      const improvement = item as Record<string, unknown>;
      if (
        (improvement.priority !== "high" &&
          improvement.priority !== "medium" &&
          improvement.priority !== "low") ||
        typeof improvement.area !== "string" ||
        !improvement.area.trim() ||
        typeof improvement.issue !== "string" ||
        !improvement.issue.trim() ||
        typeof improvement.recommendation !== "string" ||
        !improvement.recommendation.trim() ||
        !Array.isArray(improvement.evidence) ||
        improvement.evidence.length === 0
      ) {
        return [];
      }

      const evidence = improvement.evidence.filter((quote): quote is string => {
        if (typeof quote !== "string" || quote.trim().length < 12 || quote.length > 500) return false;
        const normalizedQuote = normalizeEvidenceText(quote);
        return normalizedSources.some((source) => source.includes(normalizedQuote));
      });
      if (evidence.length === 0 || evidence.length !== improvement.evidence.length) return [];

      return [{
        priority: improvement.priority,
        area: clipString(improvement.area, 80),
        issue: clipString(improvement.issue, 400),
        recommendation: clipString(improvement.recommendation, 500),
        evidence: evidence.slice(0, 3).map((quote) => clipString(quote, 300)),
      }];
    })
    .slice(0, 5);

  const normalized: AIReviewResult = {
    score: result.score as number,
    summary: clipString(result.summary, 700),
    strengths,
    improvements,
  };
  return isAIReviewResult(normalized) ? normalized : null;
}

/** Drop contact advice that contradicts the app's redacted field-availability metadata. */
export function filterUnsupportedContactSuggestions(
  result: AIReviewResult,
  contactInfo: AIReviewContactContext
): AIReviewResult {
  const contactTopic = /\b(contacts?|e-?mails?|phones?|telephones?|mobiles?|linkedin|websites?|locations?|addresses?|telepon|alamat|lokasi|portofolios?)\b/i;
  const fieldMentions: Array<[string, RegExp]> = [
    ["email", /\b(e-?mails?)\b/i],
    ["phone", /\b(phones?|telephones?|mobiles?|telepon|nomor\s+(hp|telepon))\b/i],
    ["location", /\b(locations?|addresses?|lokasi|alamat)\b/i],
    ["website", /\b(websites?|web\s+site|situs\s+web|portfolios?|portofolios?)\b/i],
    ["linkedin", /\blinked[\s-]?in\b/i],
  ];

  return {
    ...result,
    improvements: result.improvements.filter((item) => {
      const text = `${item.area} ${item.issue} ${item.recommendation}`;
      if (!contactTopic.test(text)) return true;
      if (!contactInfo.personalSectionVisible) return true;
      if (contactInfo.missingFields.length === 0) return false;

      return !fieldMentions.some(
        ([field, pattern]) => !contactInfo.missingFields.includes(field) && pattern.test(text)
      );
    }),
  };
}

export function isAIReviewResult(value: unknown): value is AIReviewResult {
  if (!value || typeof value !== "object") return false;

  const result = value as Record<string, unknown>;
  if (
    !Number.isInteger(result.score) ||
    (result.score as number) < 0 ||
    (result.score as number) > 100 ||
    !isBoundedString(result.summary, 700) ||
    !Array.isArray(result.strengths) ||
    result.strengths.length > 4 ||
    !result.strengths.every((strength) => isBoundedString(strength, 300)) ||
    !Array.isArray(result.improvements) ||
    result.improvements.length > 5
  ) {
    return false;
  }

  return result.improvements.every((item) => {
    if (!item || typeof item !== "object") return false;
    const improvement = item as Record<string, unknown>;
    return (
      (improvement.priority === "high" ||
        improvement.priority === "medium" ||
        improvement.priority === "low") &&
      isBoundedString(improvement.area, 80) &&
      isBoundedString(improvement.issue, 400) &&
      isBoundedString(improvement.recommendation, 500) &&
      Array.isArray(improvement.evidence) &&
      improvement.evidence.length > 0 &&
      improvement.evidence.length <= 3 &&
      improvement.evidence.every((quote) => isBoundedString(quote, 300))
    );
  });
}
