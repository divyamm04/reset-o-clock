"use client";
import { useSyncExternalStore } from "react";
import { getState, onOutbox, readSyncMeta, replaceState, writeSyncMeta } from "./lineup";
import { localDay } from "./streaks";
import { applyChange, changeKey, cleanName, EMPTY_STATE, fromSnapshot, importChanges, type Snapshot } from "./syncModel";

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export type SyncStatus = "idle" | "syncing" | "offline" | "error";

export interface Account {
  /** "unknown" only while checking with the server; visitors who never signed in skip the check. */
  phase: "unknown" | "signedOut" | "signedIn";
  user: AccountUser | null;
  status: SyncStatus;
  lastSynced: number | null;
}

const PENDING = "resetoclock:auth-pending";
let account: Account = { phase: "unknown", user: null, status: "idle", lastSynced: null };
const listeners = new Set<() => void>();

function set(next: Partial<Account>) {
  account = { ...account, ...next };
  listeners.forEach((l) => l());
}

const SERVER: Account = { phase: "unknown", user: null, status: "idle", lastSynced: null };
export const useAccount = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => account,
    () => SERVER,
  );

const loadClient = () => import("./authClient").then((m) => m.authClient);

let checked = false;
/** Runs once per page. Asks the server who is signed in only if this browser has signed in before. */
export async function checkSession() {
  if (checked) return;
  checked = true;
  let pending = false;
  try {
    pending = localStorage.getItem(PENDING) !== null;
    localStorage.removeItem(PENDING);
  } catch {
    // Storage blocked: fall through to the owner check.
  }
  if (!pending && !readSyncMeta().owner) return set({ phase: "signedOut" });
  try {
    const client = await loadClient();
    const { data } = await client.getSession();
    if (!data?.user) return set({ phase: "signedOut", user: null });
    const u = data.user;
    set({ phase: "signedIn", user: { id: u.id, name: u.name, email: u.email, image: u.image } });
    await start(u.id);
  } catch {
    // Offline or the server is down: keep using this browser's copy.
    set({ phase: readSyncMeta().owner ? "signedIn" : "signedOut", status: "offline" });
  }
}

export async function signIn() {
  try {
    localStorage.setItem(PENDING, "1");
  } catch {
    // The redirect still works; the check after it just relies on the owner.
  }
  const client = await loadClient();
  await client.signIn.social({ provider: "google", callbackURL: location.pathname, errorCallbackURL: "/account?error=signin" });
}

async function start(userId: string) {
  const meta = readSyncMeta();
  if (meta.owner !== userId) {
    if (meta.owner) {
      // Someone else's data was left here. It is in their account, so clear it rather than mix it in.
      replaceState(EMPTY_STATE);
      writeSyncMeta({ owner: userId, outbox: [] });
    } else {
      writeSyncMeta({ owner: userId, outbox: importChanges(getState(), localDay(new Date())), importing: true });
    }
  }
  attach();
  await flush();
}

let inFlight: Promise<void> | null = null;
let again = false;
let timer: number | undefined;
let failures = 0;

function schedule(ms = 1200) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void flush(), ms);
}

/** Sends waiting edits and replaces this browser's copy with the account's merged data. */
export function flush(): Promise<void> {
  if (inFlight) {
    again = true;
    return inFlight;
  }
  const meta = readSyncMeta();
  if (!meta.owner) return Promise.resolve();
  const sent = meta.outbox;
  set({ status: "syncing" });
  inFlight = (async () => {
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changes: sent, import: meta.importing === true }),
      });
      if (res.status === 401) return set({ phase: "signedOut", user: null, status: "idle" });
      if (!res.ok) throw new Error(String(res.status));
      const snap = (await res.json()) as Snapshot;
      const now = readSyncMeta();
      if (now.owner !== meta.owner) return;
      // Edits made while this request was out are kept and replayed on top.
      const gone = new Set(sent.map((c) => `${changeKey(c)}@${c.at}`));
      const left = now.outbox.filter((c) => !gone.has(`${changeKey(c)}@${c.at}`));
      replaceState(left.reduce(applyChange, fromSnapshot(snap)));
      writeSyncMeta({ owner: now.owner, outbox: left });
      failures = 0;
      set({ status: "idle", lastSynced: Date.now() });
      if (left.length > 0) again = true;
    } catch {
      failures++;
      set({ status: navigator.onLine ? "error" : "offline" });
      schedule(Math.min(60_000, 5_000 * 2 ** (failures - 1)));
    } finally {
      inFlight = null;
      if (again) {
        again = false;
        schedule(300);
      }
    }
  })();
  return inFlight;
}

let attached = false;
function attach() {
  if (attached) return;
  attached = true;
  onOutbox(() => schedule());
  window.addEventListener("online", () => void flush());
  // Coming back to the tab pulls in edits from other devices. No polling, so an idle tab makes no requests.
  const refresh = () => {
    if (Date.now() - (account.lastSynced ?? 0) > 10_000) void flush();
  };
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refresh();
    // Leaving the page: hand unsent edits to the browser to deliver. They stay queued in case it can't.
    if (document.visibilityState === "hidden" && readSyncMeta().outbox.length > 0) {
      const m = readSyncMeta();
      navigator.sendBeacon("/api/sync", new Blob([JSON.stringify({ changes: m.outbox, import: m.importing === true })], { type: "application/json" }));
    }
  });
}

function forget() {
  replaceState(EMPTY_STATE);
  writeSyncMeta({ owner: null, outbox: [] });
  onOutbox(null);
  set({ phase: "signedOut", user: null, status: "idle", lastSynced: null });
}

/** Saves anything waiting, signs out, and clears this browser's copy. */
export async function signOut() {
  await flush();
  const client = await loadClient();
  await client.signOut();
  forget();
}

/** Changes the name shown on the site. Google's name is the starting value. */
export async function rename(raw: string) {
  const name = cleanName(raw);
  if (!name || !account.user) throw new Error("Enter a name.");
  const client = await loadClient();
  const { error } = await client.updateUser({ name });
  if (error) throw new Error(error.message ?? "Could not save the name.");
  set({ user: { ...account.user, name } });
}

/** Deletes the account and everything stored with it on the server, then clears this browser. */
export async function deleteAccount() {
  const client = await loadClient();
  const { error } = await client.deleteUser();
  if (error) throw new Error(error.message ?? "Could not delete the account.");
  forget();
}
