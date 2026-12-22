// Client-side store: preferences and accessibility settings stay local; shared records can sync to Supabase.
import { useSyncExternalStore } from "react";

import { supabase, supabaseConfigError } from "@/lib/supabase";

import { seedPlaces, seedPosts, seedReports } from "./data";
import { moderate, submitReport, type ModAction } from "./logic";
import type {
  Booking,
  DB,
  Place,
  Post,
  Report,
  Review,
  SupportMessage,
  SupportTicket,
} from "./types";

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
    supportTickets: [],
    messages: [],
    localAccounts: [],
    activeLocalAccountId: null,
  };
}

const SERVER = defaults();
let db: DB = SERVER;
let loaded = false;
const listeners = new Set<() => void>();

type CloudKey =
  "places" | "reports" | "bookings" | "reviews" | "posts" | "supportTickets" | "messages";
type CloudTable =
  "places" | "reports" | "bookings" | "reviews" | "forum_posts" | "support_tickets" | "messages";
type CloudRecord = Place | Report | Booking | Review | Post | SupportTicket | SupportMessage;
type CloudArray =
  Place[] | Report[] | Booking[] | Review[] | Post[] | SupportTicket[] | SupportMessage[];

const TABLE_FOR_KEY: Record<CloudKey, CloudTable> = {
  places: "places",
  reports: "reports",
  bookings: "bookings",
  reviews: "reviews",
  posts: "forum_posts",
  supportTickets: "support_tickets",
  messages: "messages",
};
const KEY_FOR_TABLE: Record<CloudTable, CloudKey> = {
  places: "places",
  reports: "reports",
  bookings: "bookings",
  reviews: "reviews",
  forum_posts: "posts",
  support_tickets: "supportTickets",
  messages: "messages",
};
const CLOUD_TABLES = Object.keys(KEY_FOR_TABLE) as CloudTable[];
const owners = new Map<CloudTable, Map<string, string | null>>();
const pendingCloudSync = new Map<
  CloudKey,
  { before: CloudArray; after: CloudArray; userId: string }
>();

export interface CloudSyncState {
  configured: boolean;
  status: "unconfigured" | "signed_out" | "syncing" | "synced" | "error";
  email: string | null;
  role: string | null;
  error: string | null;
}

const cloudListeners = new Set<() => void>();
let cloudState: CloudSyncState = {
  configured: Boolean(supabase),
  status: supabase ? "signed_out" : "unconfigured",
  email: null,
  role: null,
  error: supabaseConfigError,
};
let activeUserId: string | null = null;
let generation = 0;
let initialized = false;
let cloudReady = false;
let preserveLocalChanges = true;
let realtimeChannel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;
let cloudWriteQueue: Promise<void> = Promise.resolve();

function updateCloudState(patch: Partial<CloudSyncState>): void {
  cloudState = { ...cloudState, ...patch };
  cloudListeners.forEach((listener) => listener());
}

export function useCloudSync(): CloudSyncState {
  return useSyncExternalStore(
    (callback) => {
      cloudListeners.add(callback);
      return () => cloudListeners.delete(callback);
    },
    () => cloudState,
    () => cloudState,
  );
}

export function getCloudSyncState(): CloudSyncState {
  return cloudState;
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
      // An unreadable entry keeps its default value.
    }
  }
  next.settings = { ...defaults().settings, ...next.settings };
  db = next;
}

function write(key: keyof DB, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getDb(): DB {
  load();
  return db;
}

function isCloudKey(key: keyof DB): key is CloudKey {
  return key in TABLE_FOR_KEY;
}

function listFor(key: CloudKey, value: DB[CloudKey]): CloudRecord[] {
  switch (key) {
    case "places":
      return value as Place[];
    case "reports":
      return value as Report[];
    case "bookings":
      return value as Booking[];
    case "reviews":
      return value as Review[];
    case "posts":
      return value as Post[];
    case "supportTickets":
      return value as SupportTicket[];
    case "messages":
      return value as SupportMessage[];
  }
}

function applyCloudValue(key: CloudKey, value: CloudArray): void {
  db = { ...db, [key]: value } as DB;
  write(key, value);
  listeners.forEach((listener) => listener());
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "The Supabase request failed.";
}

function reportCloudError(error: unknown): void {
  const message = errorText(error);
  console.error("[RIFQ cloud sync]", error);
  updateCloudState({ status: "error", error: message });
}

interface CloudRow {
  id: string;
  data: unknown;
  owner_id: string | null;
  ticket_id?: string | null;
}

function rowsToValue(key: CloudKey, rows: CloudRow[], userId: string): CloudArray {
  switch (key) {
    case "places":
      return rows.map((row) => row.data as Place);
    case "reports":
      return rows.map((row) => ({ ...(row.data as Report), mine: row.owner_id === userId }));
    case "bookings":
      return rows.map((row) => row.data as Booking);
    case "reviews":
      return rows.map((row) => row.data as Review);
    case "posts":
      return rows.map((row) => row.data as Post);
    case "supportTickets":
      return rows.map((row) => row.data as SupportTicket);
    case "messages":
      return rows.map((row) => row.data as SupportMessage);
  }
}

function mergeLocalChanges(
  key: CloudKey,
  previous: DB[CloudKey],
  current: DB[CloudKey],
  remote: CloudArray,
): CloudArray {
  const before = new Map(listFor(key, previous).map((record) => [record.id, record]));
  const local = new Map(listFor(key, current).map((record) => [record.id, record]));
  const merged = new Map(listFor(key, remote).map((record) => [record.id, record]));
  for (const [id, oldRecord] of before) {
    if (!local.has(id)) merged.delete(id);
    else if (JSON.stringify(local.get(id)) !== JSON.stringify(oldRecord))
      merged.set(id, local.get(id)!);
  }
  for (const [id, record] of local) {
    if (!before.has(id)) merged.set(id, record);
  }
  return Array.from(merged.values()) as CloudArray;
}

async function hydrateTable(
  table: CloudTable,
  userId: string,
  previous: DB[CloudKey],
  requestGeneration: number,
): Promise<void> {
  if (!supabase) return;
  const { data, error } = await supabase.from(table).select("id,data,owner_id");
  if (error) throw error;
  if (generation !== requestGeneration || activeUserId !== userId) return;
  const rows = (data ?? []) as CloudRow[];
  const key = KEY_FOR_TABLE[table];
  owners.set(table, new Map(rows.map((row) => [row.id, row.owner_id])));
  const remote = rowsToValue(key, rows, userId);
  const current = db[key];
  const baseline = preserveLocalChanges ? SERVER[key] : previous;
  const merged = mergeLocalChanges(key, baseline, current, remote);
  applyCloudValue(key, merged);
  if (JSON.stringify(merged) !== JSON.stringify(remote)) {
    if (cloudState.status === "synced") enqueueSync(key, remote, merged, userId);
    else pendingCloudSync.set(key, { before: remote, after: merged, userId });
  }
}

function subscribeToRealtime(userId: string, requestGeneration: number): void {
  if (!supabase) return;
  if (realtimeChannel) void supabase.removeChannel(realtimeChannel);
  let channel = supabase.channel(`rifq-live-${userId}`);
  for (const table of CLOUD_TABLES) {
    channel = channel.on("postgres_changes", { event: "*", schema: "public", table }, () => {
      const key = KEY_FOR_TABLE[table];
      const previous = db[key];
      void hydrateTable(table, userId, previous, requestGeneration).catch(reportCloudError);
    });
  }
  realtimeChannel = channel.subscribe((status) => {
    if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      reportCloudError(new Error(`Supabase Realtime connection status: ${status}`));
    }
  });
}

async function hydrateAll(userId: string, requestGeneration: number): Promise<void> {
  const snapshots = CLOUD_TABLES.map((table) => {
    const key = KEY_FOR_TABLE[table];
    return { table, key, previous: db[key] };
  });
  await Promise.all(
    snapshots.map(({ table, previous }) =>
      hydrateTable(table, userId, previous, requestGeneration),
    ),
  );
  if (generation === requestGeneration && activeUserId === userId) {
    cloudReady = true;
    preserveLocalChanges = false;
    updateCloudState({ status: "synced", error: null });
    for (const [key, pending] of pendingCloudSync) {
      if (pending.userId === userId) enqueueSync(key, pending.before, pending.after, userId);
      pendingCloudSync.delete(key);
    }
    subscribeToRealtime(userId, requestGeneration);
  }
}

function clearPrivateCloudData(): void {
  db = {
    ...db,
    bookings: [],
    supportTickets: [],
    messages: [],
    reports: db.reports.map((report) => (report.mine ? { ...report, mine: false } : report)),
  };
  write("bookings", db.bookings);
  write("supportTickets", db.supportTickets);
  write("messages", db.messages);
  write("reports", db.reports);
  listeners.forEach((listener) => listener());
}

function handleSession(
  user: { id: string; email?: string; app_metadata?: Record<string, unknown> } | null,
): void {
  const userId = user?.id ?? null;
  if (
    userId === activeUserId &&
    (cloudState.status === "syncing" || cloudState.status === "synced")
  )
    return;
  const previousUserId = activeUserId;
  generation += 1;
  const requestGeneration = generation;
  cloudReady = false;
  activeUserId = userId;
  preserveLocalChanges = !previousUserId || !userId || previousUserId === userId;
  owners.clear();
  if (realtimeChannel && supabase) void supabase.removeChannel(realtimeChannel);
  realtimeChannel = null;
  if (!userId || (previousUserId && previousUserId !== userId)) clearPrivateCloudData();
  if (!userId || !user) {
    updateCloudState({ status: "signed_out", email: null, role: null, error: null });
    return;
  }
  updateCloudState({
    status: "syncing",
    email: user.email ?? null,
    role: typeof user.app_metadata?.["role"] === "string" ? user.app_metadata["role"] : null,
    error: null,
  });
  void hydrateAll(userId, requestGeneration).catch(reportCloudError);
}

export function initializeCloudSync(): void {
  if (initialized || !supabase || typeof window === "undefined") return;
  initialized = true;
  supabase.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => handleSession(session?.user ?? null), 0);
  });
  void supabase.auth
    .getSession()
    .then(({ data: sessionData, error }) => {
      if (error) throw error;
      handleSession(sessionData.session?.user ?? null);
    })
    .catch(reportCloudError);
}

function rowData(key: CloudKey, record: CloudRecord): unknown {
  if (key === "reports") return { ...(record as Report), mine: false };
  return record;
}

function isUserOwnedTable(key: CloudKey): boolean {
  return key !== "places";
}

async function syncSlice(
  key: CloudKey,
  beforeValue: DB[CloudKey],
  afterValue: DB[CloudKey],
  userId: string,
): Promise<void> {
  if (!supabase || activeUserId !== userId || !cloudReady) return;
  const table = TABLE_FOR_KEY[key];
  const before = listFor(key, beforeValue);
  const after = listFor(key, afterValue);
  const oldById = new Map(before.map((record) => [record.id, record]));
  const newById = new Map(after.map((record) => [record.id, record]));
  const deletedIds = Array.from(oldById.keys()).filter((id) => !newById.has(id));
  if (deletedIds.length > 0) {
    const deletable = deletedIds.filter((id) => {
      const ownerId = owners.get(table)?.get(id);
      return !isUserOwnedTable(key) || ownerId === userId;
    });
    if (deletable.length > 0) {
      const { error } = await supabase.from(table).delete().in("id", deletable);
      if (error) throw error;
    }
  }
  const changed = after.filter(
    (record) => JSON.stringify(oldById.get(record.id)) !== JSON.stringify(record),
  );
  if (changed.length === 0) return;
  const rows = changed.map((record) => {
    const knownOwner = owners.get(table)?.get(record.id);
    const ownerId = knownOwner === undefined ? userId : knownOwner;
    return {
      id: record.id,
      data: rowData(key, record),
      owner_id: key === "places" ? null : ownerId,
      ...(key === "messages" ? { ticket_id: (record as SupportMessage).ticketId } : {}),
    };
  });
  const { error } = await supabase.from(table).upsert(rows, { onConflict: "id" });
  if (error) throw error;
  const tableOwners = owners.get(table) ?? new Map<string, string | null>();
  for (const row of rows) tableOwners.set(row.id, row.owner_id);
  owners.set(table, tableOwners);
  if (cloudState.status === "error") updateCloudState({ status: "synced", error: null });
}

function enqueueSync(
  key: CloudKey,
  before: DB[CloudKey],
  after: DB[CloudKey],
  userId: string,
): void {
  cloudWriteQueue = cloudWriteQueue
    .catch(() => undefined)
    .then(() => syncSlice(key, before, after, userId));
  void cloudWriteQueue.catch(reportCloudError);
}

/** Updates one slice locally and, when signed in, queues the same change for Supabase. */
export function setDb<K extends keyof DB>(
  key: K,
  value: DB[K] | ((prev: DB[K]) => DB[K]),
): boolean {
  load();
  const previous = db[key];
  const next = typeof value === "function" ? (value as (prev: DB[K]) => DB[K])(previous) : value;
  db = { ...db, [key]: next };
  const ok = write(key, next);
  if (isCloudKey(key)) {
    const cloudKey = key as CloudKey;
    const previousCloud = previous as DB[CloudKey];
    const nextCloud = next as DB[CloudKey];
    if (activeUserId && cloudReady) {
      enqueueSync(cloudKey, previousCloud, nextCloud, activeUserId);
    }
  }
  listeners.forEach((listener) => listener());
  return ok;
}

export function useDb<K extends keyof DB>(key: K): DB[K] {
  return useSyncExternalStore(
    (callback) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    () => getDb()[key],
    () => SERVER[key],
  );
}

/** Wipes every rifq_v1_ entry. The demo reset keeps the accessibility settings. */
export function resetAll(keepSettings: boolean): void {
  const settings = getDb().settings;
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage may be disabled by the browser.
  }
  db = defaults();
  if (keepSettings) db.settings = settings;
  (Object.keys(db) as (keyof DB)[]).forEach((key) => write(key, db[key]));
  listeners.forEach((listener) => listener());
}

export function replaceDb(next: DB): boolean {
  load();
  const previous = db;
  db = next;
  let persisted = true;
  (Object.keys(db) as (keyof DB)[]).forEach((key) => {
    if (!write(key, db[key])) persisted = false;
  });
  listeners.forEach((listener) => listener());
  if (activeUserId && cloudReady) {
    const userId = activeUserId;
    (Object.keys(TABLE_FOR_KEY) as CloudKey[]).forEach((key) => {
      enqueueSync(key, previous[key], next[key], userId);
    });
  }
  return persisted;
}

export async function signInWithPassword(email: string, password: string): Promise<void> {
  if (!supabase) throw new Error(supabaseConfigError ?? "Supabase is not configured.");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUpWithPassword(email: string, password: string): Promise<boolean> {
  if (!supabase) throw new Error(supabaseConfigError ?? "Supabase is not configured.");
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return Boolean(data.session);
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export const uid = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const today = (): string => new Date().toISOString().slice(0, 10);

export function addReport(input: Omit<Report, "status" | "prevStatus">): boolean {
  const next = submitReport(getDb().places, getDb().reports, input);
  setDb("places", next.places);
  if (setDb("reports", next.reports)) return true;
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
  setDb("favorites", (favorites) =>
    has ? favorites.filter((item) => item !== id) : [...favorites, id],
  );
  return !has;
}
