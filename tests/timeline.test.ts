import { test } from "node:test";
import * as assert from "node:assert/strict";
import { emptyCV } from "../lib/sampleData";
import { buildProject, generateMarkdown, generatePlainText, parseProject } from "../lib/projectIO";
import { parseTimelineDate, sortResumeTimelines } from "../lib/timeline";
import type { CVData, ExperienceItem, ProjectItem } from "../lib/types";

function experience(position: string, startDate: string, endDate: string, current = false): ExperienceItem {
  return { id: position, position, company: "Company", location: "", startDate, endDate, current, bullets: [] };
}

function project(name: string, startDate?: string, endDate?: string, current?: boolean): ProjectItem {
  return { id: name, name, tech: "", link: "", bullets: [], startDate, endDate, current };
}

test("parses supported dates deterministically and rejects ambiguous input", () => {
  assert.equal(parseTimelineDate("2025"), 20250000);
  assert.equal(parseTimelineDate("Jan 2024"), 20240100);
  assert.equal(parseTimelineDate("Desember 2024"), 20241200);
  assert.equal(parseTimelineDate("Agt 2024"), 20240800);
  assert.equal(parseTimelineDate("2024-05"), 20240500);
  assert.equal(parseTimelineDate("05/2024"), 20240500);
  assert.equal(parseTimelineDate("2024-05-09"), 20240509);
  assert.equal(parseTimelineDate("9 May 2024"), 20240509);
  assert.equal(parseTimelineDate("May 9, 2024"), 20240509);
  assert.equal(parseTimelineDate("Expected 2026"), 20260000);
  assert.equal(parseTimelineDate("2026 (Expected)"), 20260000);
  for (const value of ["", "May 202", "Winter 2024", "13/2024", "2024-02-30", "2024-01-00", "2024-2025"]) {
    assert.equal(parseTimelineDate(value), null, value);
  }
});

test("sorts dated sections newest first without changing source or equal/undated order", () => {
  const cv: CVData = {
    ...emptyCV,
    experience: [
      experience("unknown one", "Winter 2024", ""),
      experience("ended 2019", "2015", "2019"),
      experience("ongoing older", "Jan 2022", "", true),
      experience("ended 2025", "Jan 2021", "Jul 2025"),
      experience("ongoing newer", "Mar 2024", "Present"),
      experience("unknown two", "", ""),
    ],
    education: [
      { id: "old", school: "Old school", degree: "", field: "", location: "", startDate: "2014", endDate: "2018", gpa: "" },
      { id: "new", school: "New school", degree: "", field: "", location: "", startDate: "2020", endDate: "2024", gpa: "" },
    ],
    projects: [
      project("undated A"), project("old project", "2020", "2021"),
      project("new project", "2023", "2025"), project("undated B"),
      project("current project", "Jan 2024", "", true),
    ],
    leadership: [experience("older leadership", "2019", "2020"), experience("new leadership", "2023", "2024")],
    certifications: [
      { id: "old", name: "Older certification", issuer: "", date: "2022" },
      { id: "new", name: "New certification", issuer: "", date: "2025" },
      { id: "same", name: "Same year", issuer: "", date: "2025" },
    ],
    publications: [
      { id: "old", title: "Older publication", authors: "", venue: "", year: "2021", link: "" },
      { id: "new", title: "New publication", authors: "", venue: "", year: "2024", link: "" },
    ],
    awards: ["Old award (2020)", "New award (2024)", "No date", "Range (2019–2023)", "Other undated"],
    memberships: ["Older membership (Since 2020)", "New membership (Since 2023)", "No date"],
  };
  const before = JSON.stringify(cv);
  const sorted = sortResumeTimelines(cv);
  assert.deepEqual(sorted.experience.map((item) => item.position), [
    "ongoing newer", "ongoing older", "ended 2025", "ended 2019", "unknown one", "unknown two",
  ]);
  assert.deepEqual(sorted.education.map((item) => item.school), ["New school", "Old school"]);
  assert.deepEqual(sorted.projects.map((item) => item.name), ["current project", "new project", "old project", "undated A", "undated B"]);
  assert.deepEqual(sorted.leadership.map((item) => item.position), ["new leadership", "older leadership"]);
  assert.deepEqual(sorted.certifications.map((item) => item.name), ["New certification", "Same year", "Older certification"]);
  assert.deepEqual(sorted.publications.map((item) => item.title), ["New publication", "Older publication"]);
  assert.deepEqual(sorted.awards, ["New award (2024)", "Range (2019–2023)", "Old award (2020)", "No date", "Other undated"]);
  assert.deepEqual(sorted.memberships, ["New membership (Since 2023)", "Older membership (Since 2020)", "No date"]);
  assert.equal(JSON.stringify(cv), before);
});

test("text exports use the same ordering and project dates; project files retain form order", () => {
  const cv: CVData = {
    ...emptyCV,
    projects: [project("Older project", "2020", "2021"), project("Latest project", "2024", "2025"), project("No project date")],
    experience: [experience("Older role", "2020", "2021"), experience("Latest role", "2023", "2024")],
  };
  for (const output of [generatePlainText(cv), generateMarkdown(cv)]) {
    assert.ok(output.indexOf("Latest role") < output.indexOf("Older role"));
    assert.ok(output.indexOf("Latest project") < output.indexOf("Older project"));
    assert.ok(output.indexOf("Older project") < output.indexOf("No project date"));
    assert.match(output, /Latest project \(2024 - 2025\)/);
  }
  const restored = parseProject(JSON.stringify(buildProject(cv, ""))).cv;
  assert.deepEqual(restored.projects.map((item) => item.name), ["Older project", "Latest project", "No project date"]);
  assert.equal(restored.projects[1].endDate, "2025");
});
