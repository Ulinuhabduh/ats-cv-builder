import { CVData, SectionId } from "./types";
import { isSectionVisible } from "./cvSections";
import { generatePlainText } from "./projectIO";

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
  "it", "we", "us", "if", "do", "no", "per", "via", "than", "then",
  "experience", "experiences", "year", "years", "role", "roles", "work", "working",
  "responsibility", "responsibilities", "requirement", "requirements", "required",
  "preferred", "candidate", "candidates", "position", "positions", "team", "teams",
  "ability", "strong", "including", "across", "using", "seeking", "looking",
  "skill", "skills", "education", "summary", "certification", "certifications",
  "language", "languages", "awards", "honors", "leadership", "publication", "publications",
  "membership", "memberships", "affiliation", "affiliations",
  "pengalaman", "tahun", "kemampuan", "keterampilan", "mampu", "memiliki",
  "ringkasan", "kerja", "pendidikan", "sertifikasi", "kepemimpinan", "publikasi",
  "penghargaan", "keanggotaan", "afiliasi", "bahasa",
]);

const SHORT_KEYWORDS = new Set(["r"]);

function getAllBullets(cv: CVData): string[] {
  const list: string[] = [];
  if (isSectionVisible(cv, "experience")) {
    cv.experience.forEach((e) => e.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  }
  if (isSectionVisible(cv, "projects")) {
    cv.projects.forEach((p) => p.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  }
  if (isSectionVisible(cv, "leadership")) {
    cv.leadership.forEach((l) => l.bullets.forEach((b) => b.trim() && list.push(b.trim())));
  }
  return list;
}

export function plainText(cv: CVData): string {
  return generatePlainText(cv);
}

function normalizeMatchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/[^a-z0-9+#./\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const leftBoundary = keyword.startsWith(".") ? "" : "(?:^|[^a-z0-9])";
  return new RegExp(`${leftBoundary}${escaped}(?=$|[^a-z0-9])`).test(text);
}

export function analyzeKeywords(cv: CVData, jd: string): KeywordResult | null {
  const trimmed = jd.trim();
  if (!trimmed) return null;

  const normalizedJD = normalizeMatchText(trimmed);
  const tokens = normalizedJD.match(/asp\.net|\.net|ci\/cd|c\+\+|c#|[a-z0-9]+(?:[.+#][a-z0-9]+)*/g) ?? [];
  const keywordsInJD = tokens.filter(
    (word) => (word.length >= 2 || SHORT_KEYWORDS.has(word)) && !STOPWORDS.has(word)
  );

  // frequency to surface the most relevant terms
  const freq = new Map<string, number>();
  keywordsInJD.forEach((t) => freq.set(t, (freq.get(t) || 0) + 1));
  const keywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([w]) => w);

  const haystack = normalizeMatchText(generatePlainText(cv));
  const matched: string[] = [];
  const missing: string[] = [];
  keywords.forEach((k) => {
    if (containsKeyword(haystack, k)) matched.push(k);
    else missing.push(k);
  });

  const coverage = keywords.length
    ? Math.round((matched.length / keywords.length) * 100)
    : 0;

  return { matched, missing, coverage };
}

export function analyzeCV(cv: CVData, jd: string): ATSReport {
  const p = cv.personal;
  const personalVisible = isSectionVisible(cv, "personal");
  const summaryVisible = isSectionVisible(cv, "summary");
  const experienceVisible = isSectionVisible(cv, "experience");
  const educationVisible = isSectionVisible(cv, "education");
  const skillsVisible = isSectionVisible(cv, "skills");
  const experienceItems = cv.experience.filter((item) =>
    [item.position, item.company, item.location, ...item.bullets].some((value) => value.trim())
  );
  const educationItems = cv.education.filter((item) =>
    [item.school, item.degree, item.field, item.location, item.gpa].some((value) => value.trim())
  );
  const allBullets = getAllBullets(cv);
  const bulletCount = allBullets.length;

  const actionVerbBullets = allBullets.filter((b) => {
    const firstWord = b.trim().split(/\s+/)[0]?.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, "") || "";
    return ACTION_VERBS.includes(firstWord);
  });

  const metricBullets = allBullets.filter((b) =>
    /\d+|%|\$|€|£|k\b|m\b|x\b/i.test(b)
  );

  const rawText = generatePlainText(cv);
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const summaryWords = summaryVisible ? cv.summary.trim().split(/\s+/).filter(Boolean).length : 0;
  const validSkills = skillsVisible ? cv.skills.filter((s) => s.name.trim().length > 0) : [];

  const stats: CVStats = {
    wordCount,
    bulletCount,
    actionVerbBulletsCount: actionVerbBullets.length,
    metricBulletsCount: metricBullets.length,
    skillsCount: validSkills.length,
    experienceCount: experienceVisible ? experienceItems.length : 0,
  };

  const checks: CheckResult[] = [
    {
      id: "name",
      label: "Full name provided",
      passed: personalVisible && p.fullName.trim().length > 0,
      weight: 6,
      hint: "Add your full name prominently at the top of your resume.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "title",
      label: "Target job title headline",
      passed: personalVisible && p.title.trim().length > 0,
      weight: 6,
      hint: "Add a clear job headline (e.g. 'Senior Frontend Engineer') matching your target role.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "email",
      label: "Professional email address",
      passed: personalVisible && EMAIL_RE.test(p.email.trim()),
      weight: 8,
      hint: "Use a clean, professional email (e.g. name@domain.com).",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "phone",
      label: "Contact phone number",
      passed: personalVisible && p.phone.replace(/\D/g, "").length >= 8,
      weight: 6,
      hint: "Include an international reachable phone number with country code.",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "location",
      label: "City & country location",
      passed: personalVisible && p.location.trim().length > 0,
      weight: 4,
      hint: "Add your location (e.g. 'Jakarta, Indonesia' or 'San Francisco, CA').",
      sectionId: "personal",
      category: "Contact",
    },
    {
      id: "summary",
      label: "Impactful summary (25–90 words)",
      passed: summaryVisible && summaryWords >= 25 && summaryWords <= 95,
      weight: 10,
      hint: `Current summary has ${summaryWords} words. Aim for 30–80 words summarizing your core strengths & quantified impact.`,
      sectionId: "summary",
      category: "Summary",
    },
    {
      id: "experience",
      label: "Work experience entries",
      passed: experienceVisible && experienceItems.length > 0,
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
      passed: educationVisible && educationItems.length > 0,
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
      passed: personalVisible && (p.linkedin.trim().length > 0 || p.website.trim().length > 0),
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
