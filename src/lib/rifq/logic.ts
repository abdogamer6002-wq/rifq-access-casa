// Pure business rules for the RIFQ demo (no React, no storage) so they can be unit-tested.
import type {
  Booking,
  Cat,
  Crit,
  District,
  Mobility,
  Obstacle,
  Place,
  Report,
  Review,
  ServiceId,
  Status,
  Survey,
} from "./types";

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Does a venue fit the mobility profile chosen during onboarding? */
export function matchesProfile(p: Place, m: Mobility | null): boolean {
  if (!m) return true;
  const c = p.criteria;
  const stepFree = c.entrance === "yes" || c.ramp === "yes";
  switch (m) {
    case "wheelchair":
      return stepFree && c.circulation === "yes" && (p.doorWidthCm === undefined || p.doorWidthCm >= 80);
    case "walking":
      return stepFree;
    case "stroller":
      return stepFree && c.circulation !== "no";
    case "other":
      return c.welcome === "yes";
  }
}

export interface Filters {
  q: string;
  cat: Cat | null;
  rel: Status | null;
  crit: Crit[];
  district: District | null;
  profile: boolean;
}

export function filterPlaces(places: Place[], f: Filters, mobility: Mobility | null): Place[] {
  const q = norm(f.q.trim());
  return places.filter(
    (p) =>
      (!q || norm(`${p.name} ${p.address}`).includes(q)) &&
      (!f.cat || p.cat === f.cat) &&
      (!f.rel || p.status === f.rel) &&
      (!f.district || p.district === f.district) &&
      f.crit.every((c) => p.criteria[c] === "yes") &&
      (!f.profile || matchesProfile(p, mobility)),
  );
}

export type ReportField = "type" | "description" | "photoAlt";
export const MIN_DESCRIPTION = 10;

/** Returns the invalid fields of an obstacle report (empty array = valid). */
export function validateReport(input: {
  type: Obstacle | null;
  description: string;
  hasPhoto: boolean;
  photoAlt: string;
}): ReportField[] {
  const errors: ReportField[] = [];
  if (!input.type) errors.push("type");
  if (input.description.trim().length < MIN_DESCRIPTION) errors.push("description");
  if (input.hasPhoto && !input.photoAlt.trim()) errors.push("photoAlt");
  return errors;
}

/** A new report is pending and flips its venue to "to_confirm". */
export function submitReport(
  places: Place[],
  reports: Report[],
  input: Omit<Report, "status" | "prevStatus">,
): { places: Place[]; reports: Report[] } {
  const place = places.find((p) => p.id === input.placeId);
  const report: Report = {
    ...input,
    status: "pending",
    ...(place ? { prevStatus: place.status } : {}),
  };
  return {
    reports: [report, ...reports],
    places: places.map((p) => (p.id === input.placeId ? { ...p, status: "to_confirm" as const } : p)),
  };
}

export type ModAction = "verify" | "declare" | "reject";

export function moderate(
  places: Place[],
  reports: Report[],
  reportId: string,
  action: ModAction,
  today: string,
): { places: Place[]; reports: Report[] } {
  const report = reports.find((r) => r.id === reportId);
  if (!report) return { places, reports };
  const nextReports = reports.map((r) =>
    r.id === reportId ? { ...r, status: action === "reject" ? ("rejected" as const) : ("approved" as const) } : r,
  );
  const nextPlaces = places.map((p) => {
    if (p.id !== report.placeId) return p;
    if (action === "verify") return { ...p, status: "verified" as const, verifiedAt: today };
    if (action === "declare") return { ...p, status: "declared" as const, verifiedAt: today };
    return { ...p, status: report.prevStatus ?? p.status };
  });
  return { places: nextPlaces, reports: nextReports };
}

export function npsScore(surveys: Survey[]): number | null {
  if (surveys.length === 0) return null;
  const promoters = surveys.filter((s) => s.nps >= 9).length;
  const detractors = surveys.filter((s) => s.nps <= 6).length;
  return Math.round(((promoters - detractors) / surveys.length) * 100);
}

export function csatAverage(surveys: Survey[]): number | null {
  if (surveys.length === 0) return null;
  const sum = surveys.reduce((a, s) => a + (s.clarity + s.utility) / 2, 0);
  return Math.round((sum / surveys.length) * 10) / 10;
}

/** Weekly active users are simulated: the demo runs on one device. */
export const SIM_WAU = 42;

export interface KpiInput {
  places: Place[];
  reports: Report[];
  reviews: Review[];
  favorites: string[];
  scans: Record<string, number>;
  bookings: Booking[];
  surveys: Survey[];
}

export function kpis(d: KpiInput) {
  const verified = d.places.filter((p) => p.status === "verified").length;
  const contributions = d.reports.length + d.reviews.length;
  return {
    venues: d.places.length,
    verified,
    verifiedPct: d.places.length ? Math.round((verified / d.places.length) * 100) : 0,
    reports: d.reports.length,
    contributionPct: Math.round((contributions / SIM_WAU) * 1000) / 10,
    favorites: d.favorites.length,
    scans: Object.values(d.scans).reduce((a, n) => a + n, 0),
    bookings: d.bookings.filter((b) => b.service !== "b2b" && b.status !== "cancelled").length,
    csat: csatAverage(d.surveys),
    nps: npsScore(d.surveys),
  };
}

export type GoId = "wau" | "contrib" | "csat" | "verified";
export interface GoRow {
  id: GoId;
  value: number | null;
  target: number;
  ok: boolean;
}

/** The four GO / NO-GO thresholds of the pilot. */
export function goNoGo(k: ReturnType<typeof kpis>): GoRow[] {
  return [
    { id: "wau", value: SIM_WAU, target: 30, ok: SIM_WAU >= 30 },
    { id: "contrib", value: k.contributionPct, target: 8, ok: k.contributionPct >= 8 },
    { id: "csat", value: k.csat, target: 3.5, ok: k.csat !== null && k.csat >= 3.5 },
    { id: "verified", value: k.verified, target: 5, ok: k.verified >= 5 },
  ];
}

/** Anonymized B2G diagnostic: missing equipment per district. */
export function diagnostic(places: Place[]) {
  const districts: District[] = ["maarif", "gautier", "centre"];
  return districts.map((district) => {
    const list = places.filter((p) => p.district === district);
    const missing = (c: Crit) => list.filter((p) => p.criteria[c] === "no").length;
    return { district, ramp: missing("ramp"), elevator: missing("elevator"), toilets: missing("toilets") };
  });
}

const WORDS = {
  district: {
    maarif: ["maarif", "معاريف"],
    gautier: ["gautier", "غوتيي", "كوتيي"],
    centre: ["centre", "center", "centro", "belyout", "وسط", "بليوط", "سنطر"],
  } satisfies Record<District, string[]>,
  crit: {
    ramp: ["rampe", "ramp", "منحدر", "رامب"],
    elevator: ["ascenseur", "elevator", "lift", "ascensor", "مصعد", "سانسور"],
    toilets: ["toilet", "restroom", "bano", "aseo", "wc", "مراحيض", "مرحاض", "طواليط"],
    parking: ["parking", "stationnement", "aparcamiento", "موقف", "باركينغ"],
  } satisfies Partial<Record<Crit, string[]>>,
  cat: {
    food: ["cafe", "restaurant", "coffee", "مقهى", "قهوة", "مطعم", "ريسطو"],
    health: ["clini", "sante", "health", "salud", "pharmac", "farmacia", "مصحة", "صحة", "صيدلية", "سبيطار", "كلينيك"],
  } satisfies Partial<Record<Cat, string[]>>,
  service: {
    sign: ["signes", "sign language", "lsm", "interpret", "senas", "إشارة"],
    transport: ["transport", "taxi", "نقل", "طاكسي"],
    care: ["domicile", "care", "auxiliaire", "cuidado", "رعاية"],
    family: ["repit", "family", "famil", "respiro", "أسرة", "عائلة", "فاميلة"],
    health: ["medecin", "doctor", "medico", "rendez-vous", "طبيب"],
  } satisfies Record<ServiceId, string[]>,
};

function pick<K extends string>(text: string, table: Partial<Record<K, string[]>>): K | null {
  for (const key of Object.keys(table) as K[]) {
    if ((table[key] ?? []).some((w) => text.includes(w))) return key;
  }
  return null;
}

/** Local rule-based assistant: maps a free-text question to venues and services. */
export function assistantReply(question: string, places: Place[]) {
  const text = norm(question);
  const district = pick<District>(text, WORDS.district);
  const crit = pick<Crit>(text, WORDS.crit);
  const cat = pick<Cat>(text, WORDS.cat);
  const service = pick<ServiceId>(text, WORDS.service);
  const understood = Boolean(district ?? crit ?? cat);
  const results = understood
    ? places.filter(
        (p) =>
          (!district || p.district === district) &&
          (!cat || p.cat === cat) &&
          (!crit || p.criteria[crit] === "yes"),
      )
    : [];
  return { district, crit, cat, service, understood, results };
}
