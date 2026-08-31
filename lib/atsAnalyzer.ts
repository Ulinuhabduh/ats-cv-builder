import { CVData, SectionId } from "./types";

export interface CheckResult {
  id: string;
  label: string;
  passed: boolean;
  weight: number;
  hint: string;
  sectionId: SectionId;
  category: "Contact" | "Summary" | "Experience" | "Skills" | "Education" | "Completeness";
}

export interface KeywordResult {
  matched: string[];
  missing: string[];
  coverage: number; // 0-100
}

export interface CVStats {
  wordCount: number;
  bulletCount: number;
  actionVerbBulletsCount: number;
  metricBulletsCount: number;
  skillsCount: number;
  experienceCount: number;
}

export interface ATSReport {
  score: number; // 0-100
  checks: CheckResult[];
  keywords: KeywordResult | null;
  stats: CVStats;
}

// Common strong action verbs (EN + ID) used to detect impactful bullet writing.
export const ACTION_VERBS = [
  "led", "built", "created", "designed", "developed", "improved", "increased",
  "reduced", "managed", "launched", "implemented", "optimized", "delivered",
  "achieved", "automated", "migrated", "mentored", "drove", "spearheaded",
  "architected", "engineered", "scaled", "streamlined", "transformed", "boosted",
  "memimpin", "membangun", "membuat", "merancang", "mengembangkan", "meningkatkan",
  "mengurangi", "mengelola", "meluncurkan", "menerapkan", "mengoptimasi",
  "mengoptimalkan", "menghasilkan", "mencapai", "mengotomasi", "membimbing",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STOPWORDS = new Set([
  "the", "and", "for", "with", "you", "your", "our", "are", "will", "this",
  "that", "have", "has", "from", "who", "what", "into", "able", "must", "should",
  "dan", "yang", "untuk", "dengan", "atau", "pada", "dari", "akan", "adalah",
  "kami", "anda", "para", "dapat", "serta", "dalam", "ini", "itu", "juga",
  "a", "an", "of", "to", "in", "on", "as", "is", "at", "by", "or", "be",
]);

function getAllBullets(cv: CVData): string[] {
  const list: string[] = [];
  cv.experience.forEach((e) => e.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  cv.projects.forEach((p) => p.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  cv.leadership.forEach((l) => l.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  return list;
}

export function plainText(cv: CVData): string {
  const p = cv.personal;
  const parts: string[] = [
    p.fullName, p.title, p.email, p.phone, p.location, p.website, p.linkedin,
    cv.summary,
    ...cv.experience.flatMap((e) => [e.position, e.company, e.location, ...e.bullets]),
    ...cv.education.flatMap((e) => [e.school, e.degree, e.field]),
    ...cv.skills.flatMap((s) => [s.name, s.technologies]),
    ...cv.projects.flatMap((pr) => [pr.name, pr.tech, ...pr.bullets]),
    ...cv.certifications.flatMap((c) => [c.name, c.issuer]),
    ...cv.languages.flatMap((l) => [l.name, l.level]),
    ...cv.leadership.flatMap((lead) => [lead.position, lead.company, lead.location, ...lead.bullets]),
    ...cv.publications.flatMap((pub) => [pub.title, pub.venue, pub.authors]),
    ...cv.awards,
    ...cv.memberships,
  ];
  return parts.filter(Boolean).join(" ");
}

export function analyzeKeywords(cv: CVData, jd: string): KeywordResult | null {
  const trimmed = jd.trim();
  if (!trimmed) return null;

  const tokens = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  // frequency to surface the most relevant terms
  const freq = new Map<string, number>();
  tokens.forEach((t) => freq.set(t, (freq.get(t) || 0) + 1));
  const keywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([w]) => w);

  const haystack = plainText(cv).toLowerCase();
  const matched: string[] = [];
  const missing: string[] = [];
  keywords.forEach((k) => {
    if (haystack.includes(k)) matched.push(k);
    else missing.push(k);
  });

  const coverage = keywords.length
    ? Math.round((matched.length / keywords.length) * 100)
    : 0;

  return { matched, missing, coverage };
}

export function analyzeCV(cv: CVData, jd: string): ATSReport {
  const p = cv.personal;
  const allBullets = getAllBullets(cv);
  const bulletCount = allBullets.length;

  const actionVerbBullets = allBullets.filter((b) => {
    const firstWord = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") || "";
    return ACTION_VERBS.includes(firstWord) || ACTION_VERBS.some((v) => b.toLowerCase().includes(v));
  });

  const metricBullets = allBullets.filter((b) =>
    /\d+|%|\$|€|£|k\b|m\b|x\b/i.test(b)
  );

  const rawText = plainText(cv);
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const summaryWords = cv.summary.trim().split(/\s+/).filter(Boolean).length;
  const validSkills = cv.skills.filter((s) => s.name.trim().length > 0);

  const stats: CVStats = {
    wordCount,
    bulletCount,
    actionVerbBulletsCount: actionVerbBullets.length,
    metricBulletsCount: metricBullets.length,
    skillsCount: validSkills.length,
    experienceCount: cv.experience.length,
  };

  const checks: CheckResult[] = [
    {
      id: "name",
      label: "Full name provided",
      passed: p.fullName.trim().length > 0,
      weight: 6,
      hint: "Add your full name prominently at the top of your resume.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "title",
      label: "Target job title headline",
      passed: p.title.trim().length > 0,
      weight: 6,
      hint: "Add a clear job headline (e.g. 'Senior Frontend Engineer') matching your target role.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "email",
      label: "Professional email address",
      passed: EMAIL_RE.test(p.email.trim()),
      weight: 8,
      hint: "Use a clean, professional email (e.g. name@domain.com).",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "phone",
      label: "Contact phone number",
      passed: p.phone.replace(/\D/g, "").length >= 8,
      weight: 6,
      hint: "Include an international reachable phone number with country code.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "location",
      label: "City & country location",
      passed: p.location.trim().length > 0,
      weight: 4,
      hint: "Add your location (e.g. 'Jakarta, Indonesia' or 'San Francisco, CA').",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "summary",
      label: "Impactful summary (25–90 words)",
      passed: summaryWords >= 25 && summaryWords <= 95,
      weight: 10,
      hint: `Current summary has ${summaryWords} words. Aim for 30–80 words summarizing your core strengths & quantified impact.`,
      sectionId: "summary",
      category: "Summary",
    },
    {
      id: "experience",
      label: "Work experience entries",
      passed: cv.experience.length > 0,
      weight: 12,
      hint: "Add relevant work experience or internships with responsibilities.",
      sectionId: "experience",
      category: "Experience",
    },
    {
      id: "bullets",
      label: "Sufficient achievement bullets (≥ 3)",
      passed: bulletCount >= 3,
      weight: 10,
      hint: `You currently have ${bulletCount} bullets. Aim for at least 3-6 impactful achievement bullets.`,
      sectionId: "experience",
      category: "Experience",
    },
    {
      id: "actionverbs",
      label: "Action verbs at start of bullets",
      passed: actionVerbBullets.length >= 2,
      weight: 8,
      hint: "Start each bullet with powerful action verbs like 'Architected', 'Spearheaded', 'Optimized'.",
      sectionId: "experience",
      category: "Experience",
    },
    {
      id: "metrics",
      label: "Quantifiable numbers & percentages (%)",
      passed: metricBullets.length >= 2,
      weight: 10,
      hint: "Quantify your achievements with numbers (e.g., 'reduced latency by 40%', 'managed $2M budget', 'team of 6').",
      sectionId: "experience",
      category: "Experience",
    },
    {
      id: "education",
      label: "Education degree / institution",
      passed: cv.education.length > 0,
      weight: 8,
      hint: "Add your university degrees, diplomas, or major educational milestones.",
      sectionId: "education",
      category: "Education",
    },
    {
      id: "skills",
      label: "Categorized technical skills (≥ 4)",
      passed: validSkills.length >= 4,
      weight: 10,
      hint: "List your technical skills, programming languages, and industry frameworks.",
      sectionId: "skills",
      category: "Skills",
    },
    {
      id: "contactlinks",
      label: "LinkedIn / GitHub / Portfolio link",
      passed: p.linkedin.trim().length > 0 || p.website.trim().length > 0,
      weight: 4,
      hint: "Add your LinkedIn profile URL or portfolio website for recruiter credibility.",
      sectionId: "personal",
      category: "Contact",
    },
  ];

  const totalWeight = checks.reduce((n, c) => n + c.weight, 0);
  const gained = checks.reduce((n, c) => n + (c.passed ? c.weight : 0), 0);
  const score = Math.round((gained / totalWeight) * 100);

  return {
    score,
    checks,
    keywords: analyzeKeywords(cv, jd),
    stats,
  };
}
