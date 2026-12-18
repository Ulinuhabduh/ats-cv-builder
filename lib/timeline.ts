import type { CVData } from "./types";

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, januari: 1,
  feb: 2, february: 2, februari: 2,
  mar: 3, march: 3, maret: 3,
  apr: 4, april: 4,
  may: 5, mei: 5,
  jun: 6, june: 6, juni: 6,
  jul: 7, july: 7, juli: 7,
  aug: 8, august: 8, agu: 8, ags: 8, agt: 8, agustus: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, okt: 10, oktober: 10,
  nov: 11, november: 11,
  dec: 12, december: 12, des: 12, desember: 12,
};

const PRESENT = /^(present|current|currently|now|ongoing|sekarang|saat ini|hingga sekarang|sedang berlangsung)$/i;

export function isPresentDateValue(value: string | undefined): boolean {
  return typeof value === "string" && PRESENT.test(value.trim());
}

/** Parse explicit resume dates without guessing from arbitrary text or locale-specific Date.parse. */
export function parseTimelineDate(value: string | undefined): number | null {
  if (typeof value !== "string") return null;
  const text = value.trim().toLowerCase()
    .replace(/^(?:expected|exp\.?|estimated|est\.?)\s*:?\s*/i, "")
    .replace(/\s*\((?:expected|estimated)\)\s*$/i, "")
    .replace(/\./g, "")
    .replace(/\s+/g, " ");

  const yearOnly = /^(\d{4})$/.exec(text);
  let year: number;
  let month = 0;
  let day = 0;

  if (yearOnly) {
    year = Number(yearOnly[1]);
  } else {
    const iso = /^(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?$/.exec(text);
    const monthYear = /^(\d{1,2})\/(\d{4})$/.exec(text);
    const namedMonth = /^([a-z]+)\s+(\d{4})$/.exec(text);
    const yearNamedMonth = /^(\d{4})\s+([a-z]+)$/.exec(text);
    const dayNamedMonth = /^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/.exec(text);
    const namedMonthDay = /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(text);

    if (iso) {
      year = Number(iso[1]);
      month = Number(iso[2]);
      day = iso[3] ? Number(iso[3]) : 0;
    } else if (monthYear) {
      year = Number(monthYear[2]);
      month = Number(monthYear[1]);
    } else if (namedMonth) {
      year = Number(namedMonth[2]);
      month = MONTHS[namedMonth[1]] || 0;
    } else if (yearNamedMonth) {
      year = Number(yearNamedMonth[1]);
      month = MONTHS[yearNamedMonth[2]] || 0;
    } else if (dayNamedMonth) {
      year = Number(dayNamedMonth[3]);
      month = MONTHS[dayNamedMonth[2]] || 0;
      day = Number(dayNamedMonth[1]);
    } else if (namedMonthDay) {
      year = Number(namedMonthDay[3]);
      month = MONTHS[namedMonthDay[1]] || 0;
      day = Number(namedMonthDay[2]);
    } else {
      return null;
    }
    if (month < 1 || month > 12) return null;
    if (day && (day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate())) return null;
    if ((iso?.[3] || dayNamedMonth || namedMonthDay) && day === 0) return null;
  }

  if (year < 1000 || year > 9999) return null;
  return year * 10_000 + month * 100 + day;
}

type TimelineRange = { startDate?: string; endDate?: string; current?: boolean };
type SortKey = { ongoing: boolean; recent: number | null; start: number | null };

function rangeKey(range: TimelineRange): SortKey | null {
  const start = parseTimelineDate(range.startDate);
  const ongoing = range.current === true || isPresentDateValue(range.endDate);
  const recent = ongoing ? start : parseTimelineDate(range.endDate) ?? start;
  return ongoing || recent !== null ? { ongoing, recent, start } : null;
}

/** Only treat trailing parenthesized dates as timelines in free-form entries. */
function freeTextKey(text: string): SortKey | null {
  const match = /\(([^()]*)\)\s*$/.exec(text);
  if (!match) return null;
  const date = match[1].trim();
  const since = /^(?:since|sejak)\s+(.+)$/i.exec(date);
  if (since && parseTimelineDate(since[1]) !== null) {
    return rangeKey({ startDate: since[1], current: true });
  }
  const single = parseTimelineDate(date);
  if (single !== null) return { ongoing: false, recent: single, start: null };

  const range = /^(.+?)\s*[–—]\s*(.+)$/.exec(date) ||
    /^(\d{4})\s*-\s*(\d{4}|present|current|sekarang)$/i.exec(date) ||
    /^(.+?)\s+-\s+(.+)$/.exec(date);
  if (!range) return null;
  const start = parseTimelineDate(range[1]);
  const end = parseTimelineDate(range[2]);
  const ongoing = isPresentDateValue(range[2]);
  if (start === null || (end === null && !ongoing)) return null;
  return rangeKey({ startDate: range[1], endDate: range[2] });
}

function sortByKey<T>(items: T[], getKey: (item: T) => SortKey | null): T[] {
  return items
    .map((item, index) => ({ item, index, key: getKey(item) }))
    .sort((a, b) => {
      if (!a.key || !b.key) return a.key ? -1 : b.key ? 1 : a.index - b.index;
      if (a.key.ongoing !== b.key.ongoing) return a.key.ongoing ? -1 : 1;
      return (b.key.recent ?? -1) - (a.key.recent ?? -1) ||
        (b.key.start ?? -1) - (a.key.start ?? -1) ||
        a.index - b.index;
    })
    .map(({ item }) => item);
}

/** Return a display-only copy: never mutate the editor's saved order. */
export function sortResumeTimelines(cv: CVData): CVData {
  return {
    ...cv,
    experience: sortByKey(cv.experience, rangeKey),
    education: sortByKey(cv.education, rangeKey),
    projects: sortByKey(cv.projects, rangeKey),
    leadership: sortByKey(cv.leadership, rangeKey),
    certifications: sortByKey(cv.certifications, (item) => rangeKey({ endDate: item.date })),
    publications: sortByKey(cv.publications, (item) => rangeKey({ endDate: item.year })),
    awards: sortByKey(cv.awards, freeTextKey),
    memberships: sortByKey(cv.memberships, freeTextKey),
  };
}
