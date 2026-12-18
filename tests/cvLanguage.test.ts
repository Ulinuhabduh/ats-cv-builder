import { test } from "node:test";
import * as assert from "node:assert/strict";
import { emptyCV } from "../lib/sampleData";
import { buildProject, generateMarkdown, generatePlainText, parseProject } from "../lib/projectIO";
import { analyzeKeywords } from "../lib/atsAnalyzer";
import { getCVOutputText, getPreviewSectionTitle, normalizeCVLanguage } from "../lib/cvLanguage";
import type { CVData } from "../lib/types";

function multilingualCV(language?: CVData["language"]): CVData {
  return {
    ...emptyCV,
    language,
    personal: {
      ...emptyCV.personal,
      fullName: "Rina Pratama",
      title: "Software Engineer",
      email: "rina@example.com",
    },
    summary: "Membangun aplikasi web yang andal.",
    experience: [
      {
        id: "exp2",
        position: "Junior Developer",
        company: "Studio Lama",
        location: "Bandung",
        startDate: "2020",
        endDate: "2022",
        current: false,
        bullets: ["Memelihara aplikasi internal."],
      },
      {
        id: "exp1",
        position: "Software Engineer",
        company: "Nusantara Tech",
        location: "Jakarta",
        startDate: "Jan 2023",
        endDate: "",
        current: true,
        bullets: ["Membangun API pembayaran."],
      },
    ],
    education: [
      {
        id: "edu1",
        school: "Universitas Indonesia",
        degree: "Sarjana Ilmu Komputer",
        field: "",
        location: "Depok",
        startDate: "2016",
        endDate: "2020",
        gpa: "3.75",
      },
    ],
    skills: [{ id: "sk1", name: "Bahasa Pemrograman", technologies: "TypeScript, Go" }],
    projects: [
      {
        id: "proj1",
        name: "Aplikasi Kasir",
        link: "",
        tech: "Next.js",
        startDate: "2024",
        endDate: "",
        current: true,
        bullets: ["Membuat laporan penjualan."],
      },
    ],
    certifications: [
      { id: "cert1", name: "Sertifikasi Cloud", issuer: "Penyedia Cloud", date: "2024" },
    ],
    leadership: [
      {
        id: "lead1",
        position: "Ketua Komunitas",
        company: "Komunitas Web",
        location: "",
        startDate: "2021",
        endDate: "2022",
        current: false,
        bullets: ["Mengadakan meetup bulanan."],
      },
    ],
    publications: [
      {
        id: "pub1",
        title: "Panduan Arsitektur Web",
        venue: "Jurnal Teknologi",
        authors: "Pratama, R.",
        year: "2023",
        link: "",
      },
    ],
    awards: ["Penghargaan Inovasi (2024)"],
    memberships: ["Asosiasi Insinyur Perangkat Lunak"],
    languages: [{ id: "lang1", name: "Indonesia", level: "Asli" }],
  };
}

function lines(text: string): string[] {
  return text.split("\n");
}

test("normalizes missing or unknown CV languages to English", () => {
  assert.equal(normalizeCVLanguage(undefined), "en");
  assert.equal(normalizeCVLanguage(null), "en");
  assert.equal(normalizeCVLanguage("en"), "en");
  assert.equal(normalizeCVLanguage("id"), "id");
  assert.equal(normalizeCVLanguage("fr"), "en");
});

test("preview labels switch between English and Indonesian, including academic variants", () => {
  assert.equal(getPreviewSectionTitle("experience", "en", "classic"), "Work Experience");
  assert.equal(getPreviewSectionTitle("experience", "id", "classic"), "Pengalaman Kerja");
  assert.equal(getPreviewSectionTitle("experience", "en", "academic"), "Professional Experience");
  assert.equal(getPreviewSectionTitle("experience", "id", "academic"), "Pengalaman Profesional");
  assert.equal(getPreviewSectionTitle("education", "id", "academic"), "Latar Belakang Akademik");
  assert.equal(getPreviewSectionTitle("projects", "id", "classic"), "Proyek");
  assert.equal(getPreviewSectionTitle("projects", "en", "classic"), "Projects");
  assert.equal(getCVOutputText("en").pageOf(2, 3), "Page 2 of 3");
  assert.equal(getCVOutputText("id").pageOf(2, 3), "Halaman 2 dari 3");
});

test("Indonesian section heading terms are not counted as matched job keywords", () => {
  const result = analyzeKeywords(
    multilingualCV("id"),
    "Pendidikan, pengalaman kerja, sertifikasi, publikasi, penghargaan, keanggotaan, afiliasi, bahasa"
  );
  assert.deepEqual(result?.matched, []);
  assert.deepEqual(result?.missing, []);
});

test("Indonesian CV output translates headings and built-in labels without translating user content", () => {
  const cv = multilingualCV("id");
  const text = generatePlainText(cv);
  const textLines = lines(text);

  for (const heading of [
    "RINGKASAN PROFESIONAL",
    "PENGALAMAN KERJA",
    "PENDIDIKAN",
    "KETERAMPILAN TEKNIS",
    "PROYEK",
    "SERTIFIKASI",
    "KEPEMIMPINAN & RELAWAN",
    "PUBLIKASI & PENELITIAN",
    "PENGHARGAAN & PRESTASI",
    "KEANGGOTAAN & AFILIASI",
    "BAHASA",
  ]) {
    assert.ok(textLines.includes(heading), `missing Indonesian heading: ${heading}`);
  }
  assert.ok(text.includes("Jan 2023 - Sekarang"));
  assert.ok(text.includes("IPK: 3.75"));
  assert.ok(text.includes("Membangun aplikasi web yang andal."));
  assert.ok(text.includes("Software Engineer | Nusantara Tech"));
  assert.ok(!text.includes("WORK EXPERIENCE"));
  assert.ok(!text.includes("GPA:"));
  assert.ok(!text.includes("Present"));

  const markdown = generateMarkdown(cv);
  for (const heading of [
    "## Ringkasan Profesional",
    "## Pengalaman Kerja",
    "## Pendidikan",
    "## Keterampilan Teknis",
    "## Proyek",
    "## Sertifikasi",
    "## Kepemimpinan & Relawan",
    "## Publikasi & Penelitian",
    "## Penghargaan & Prestasi",
    "## Keanggotaan & Afiliasi",
    "## Bahasa",
  ]) {
    assert.ok(markdown.includes(heading), `missing Indonesian Markdown heading: ${heading}`);
  }
  assert.ok(markdown.indexOf("Software Engineer") < markdown.indexOf("Junior Developer"));
  assert.ok(!markdown.includes("## Professional Summary"));
});

test("English output remains the default with existing headings and labels", () => {
  const cv = multilingualCV();
  const text = generatePlainText(cv);
  const textLines = lines(text);

  for (const heading of [
    "PROFESSIONAL SUMMARY",
    "WORK EXPERIENCE",
    "EDUCATION",
    "TECHNICAL SKILLS",
    "PROJECTS",
    "CERTIFICATIONS",
    "LEADERSHIP & VOLUNTEERING",
    "PUBLICATIONS & RESEARCH",
    "HONORS & AWARDS",
    "MEMBERSHIPS & AFFILIATIONS",
    "LANGUAGES",
  ]) {
    assert.ok(textLines.includes(heading), `missing English heading: ${heading}`);
  }
  assert.ok(text.includes("Jan 2023 - Present"));
  assert.ok(text.includes("GPA: 3.75"));
  assert.ok(text.includes("Membangun aplikasi web yang andal."));
  assert.ok(!text.includes("PENGALAMAN KERJA"));

  const markdown = generateMarkdown(cv);
  assert.ok(markdown.includes("## Professional Summary"));
  assert.ok(markdown.includes("## Work Experience"));
  assert.ok(markdown.includes("## Projects"));
  assert.ok(!markdown.includes("## Ringkasan Profesional"));
});

test("project files preserve Indonesian choice and default legacy or invalid values to English", () => {
  const saved = parseProject(JSON.stringify(buildProject(multilingualCV("id"), "lowongan"))).cv;
  assert.equal(saved.language, "id");
  assert.equal(saved.summary, "Membangun aplikasi web yang andal.");

  const legacy = JSON.parse(JSON.stringify(buildProject(multilingualCV("id"), ""))) as {
    cv: Record<string, unknown>;
  };
  delete legacy.cv.language;
  assert.equal(parseProject(JSON.stringify(legacy)).cv.language, "en");

  const invalid = JSON.parse(JSON.stringify(buildProject(multilingualCV("en"), ""))) as {
    cv: Record<string, unknown>;
  };
  invalid.cv.language = "fr";
  assert.equal(parseProject(JSON.stringify(invalid)).cv.language, "en");
});
