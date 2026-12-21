// Client-side persistent store: every slice lives in localStorage under the rifq_v1_ prefix.
import { useSyncExternalStore } from "react";

import { seedPlaces, seedPosts, seedReports } from "./data";
import { moderate, submitReport, type ModAction } from "./logic";
import type { DB, Report } from "./types";

export const PREFIX = "rifq_v1_";

export function defaults(): DB {
  return {
    settings: {
      lang: "fr",
      theme: "system",
      textScale: 100,
      hc: null,
      reduceTransparency: null,
      reduceMotion: null,
      comfortSpacing: false,
      frame: "phone",
    },
    profile: null,
    consent: { geo: false, stats: false, notif: false },
    onboarded: false,
    places: seedPlaces(),
    reports: seedReports(),
    favorites: [],
    favAlerts: false,
    reviews: [],
    bookings: [],
    surveys: [],
    scans: {},
    posts: seedPosts(),
  };
}

const SERVER = defaults();
let db: DB = SERVER;
let loaded = false;
const listeners = new Set<() => void>();

function write(key: keyof DB, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false; // quota exceeded or storage disabled: keep working in memory
  }
}

function load(): void {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const next = defaults();
  const slots = next as unknown as Record<string, unknown>;
  for (const key of Object.keys(next) as (keyof DB)[]) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) write(key, next[key]);
      else slots[key] = JSON.parse(raw) as unknown;
    } catch {
      // unreadable entry: keep the default
    }
  }
  next.settings = { ...defaults().settings, ...next.settings };
  db = next;
}

export function getDb(): DB {
  load();
  return db;
}

/** Updates one slice; returns false when the browser refused to store it. */
export function setDb<K extends keyof DB>(key: K, value: DB[K] | ((prev: DB[K]) => DB[K])): boolean {
  load();
  const next = typeof value === "function" ? (value as (prev: DB[K]) => DB[K])(db[key]) : value;
  db = { ...db, [key]: next };
  const ok = write(key, next);
  listeners.forEach((l) => l());
  return ok;
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useDb<K extends keyof DB>(key: K): DB[K] {
  return useSyncExternalStore(
    subscribe,
    () => getDb()[key],
    () => SERVER[key],
  );
}

/** Wipes every rifq_v1_ entry. The demo reset keeps the accessibility settings. */
export function resetAll(keepSettings: boolean): void {
  const settings = getDb().settings;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
  db = defaults();
  if (keepSettings) db.settings = settings;
  (Object.keys(db) as (keyof DB)[]).forEach((k) => write(k, db[k]));
  listeners.forEach((l) => l());
}

export const uid = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const today = (): string => new Date().toISOString().slice(0, 10);

export function addReport(input: Omit<Report, "status" | "prevStatus">): boolean {
  const next = submitReport(getDb().places, getDb().reports, input);
  setDb("places", next.places);
  if (setDb("reports", next.reports)) return true;
  // Storage is full (usually the photo): keep the report without the image data.
  const { photoData: _dropped, ...light } = input;
  const retry = submitReport(getDb().places, getDb().reports.slice(1), light);
  return setDb("reports", retry.reports);
}

export function moderateReport(id: string, action: ModAction): void {
  const next = moderate(getDb().places, getDb().reports, id, action, today());
  setDb("places", next.places);
  setDb("reports", next.reports);
}

export function toggleFavorite(id: string): boolean {
  const has = getDb().favorites.includes(id);
  setDb("favorites", (f) => (has ? f.filter((x) => x !== id) : [...f, id]));
  return !has;
}
