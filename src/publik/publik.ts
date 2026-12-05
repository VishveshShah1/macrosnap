// publik.ts — Sign in with publik, usage counting, and publik API as one provider option, on a phone.
// At app start, before any screen of your own: <PublikGate> runs `await ensureSignedIn(ui)`. It
//   1. loads or provisions this phone's publik key (POST /api/v1/installs), kept in expo-secure-store;
//   2. shows Sign in with publik until GET /api/v1/wallet says "claimed" (no other way past it).
//      The sign-in runs inside the app (ui.signIn: a full-screen web view, PublikSignIn.tsx); no browser opens;
//   3. when USES_AI: uses the publik account for AI, with no pay screen (setChoice() changes it);
//   4. starts usage counting: app_opened now, active_session every 30 minutes in the foreground (POST /api/v1/telemetry).
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { AppState, Platform } from "react-native";

export const APP_SLUG = "macrosnap";
export const APP_VERSION = "1.0.0";
/** false: the app calls no model. It still signs in and counts users; it stores no choice. */
export const USES_AI = false;
const APP_TOKEN = (process.env.EXPO_PUBLIC_PUBLIK_APP_TOKEN ?? "").trim();
const ORIGIN = process.env.EXPO_PUBLIC_PUBLIK_ORIGIN || "https://publikhq.com"; // EXPO_PUBLIC_PUBLIK_ORIGIN: tests only
export const DEFAULT_BASE_URL = `${ORIGIN}/api/v1`;
/** Ask for a tier, never a vendor model name. */
export const MODELS = { fast: "publik-fast", balanced: "publik-balanced", smart: "publik-smart" } as const;
export const POLL_MS = 3_000, POLL_LIMIT_MS = 10 * 60_000;
/** active_session: every 30 minutes while the app is in the foreground. */
export const TELEMETRY_INTERVAL_SECONDS = 1_800;
const OS: "ios" | "android" = Platform.OS === "ios" ? "ios" : "android";
const UNREACHABLE = "publik is not reachable. Check your connection.";
// A phone's words: Tap. The sign-in runs inside the app; only an app that passes openUrl (and no signIn) opens a publik page outside it.
const SIGN_IN_WAITING = "Waiting for you to sign in on the publik page.";
const SIGN_IN_TIMEOUT = "No sign-in after 10 minutes. Tap Sign in with publik to try again.";
const SIGN_IN_NO_LINK = "publik did not send a sign-in link for this phone. Tap Sign in with publik to try again.";
const SIGN_IN_NO_VIEW = "This build cannot show Sign in with publik. Ask the developer for a new build.";

export type Choice = "publik" | "own_key";
export interface Wallet {
  claimState: "anonymous" | "claimed"; claimUrl: string | null; embedUrl: string | null; handle: string | null;
  plan: { kind: "none" | "plan" | "pack"; label: string | null }; balanceMicros: number; topUpUrl: string | null;
}
export type GateAction = "sign_in" | "retry" | "get_plan" | "connect" | "own_key";
export interface GateScreen { id: "sign_in" | "unreachable" | "choose"; title: string; body: string; note: string | null; buttons: { action: GateAction; label: string }[] }
/**
 * show(): draw the screen and resolve with the button tapped. When `signal` aborts, the gate moved on.
 * signIn(): show `embedUrl` in a full-screen web view inside the app (PublikSignIn.tsx). Resolve "done" when the view
 * reaches a path that starts with /embed/done, and "closed" when the person closes it. A publik phone app must give it.
 * openUrl(): read only when the app passes it and gives no signIn. The module never opens a browser by itself.
 */
export interface GateUI { show(screen: GateScreen, signal: AbortSignal): Promise<GateAction>; signIn?(embedUrl: string): Promise<"done" | "closed">; openUrl?(url: string): void }
export interface GateResult { key: string; wallet: Wallet; choice: Choice | null; offline: boolean }
export type Provider = { kind: "own" | "publik"; baseURL: string; apiKey: string } | { kind: "needs_own_key" };
interface Stored { key: string; installId: string; claimUrl: string | null; embedUrl?: string | null; choice: Choice | null; claimed: boolean } // embedUrl: absent in a key an older build stored

/** Three calls, the shape of AsyncStorage. The default is expo-secure-store. */
export interface KeyValueStore { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void>; removeItem(key: string): Promise<void> }
const secureStore: KeyValueStore = {
  getItem: (k) => SecureStore.getItemAsync(k),
  setItem: (k, v) => SecureStore.setItemAsync(k, v, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  removeItem: (k) => SecureStore.deleteItemAsync(k),
};
let storage: KeyValueStore = secureStore;
/** No expo-secure-store (a bare React Native app): useStorage(AsyncStorage). The key is then not encrypted on the phone. */
export function useStorage(s: KeyValueStore): void { storage = s; }
export const newUUID = (): string => Crypto.randomUUID().toLowerCase();
const INSTALL_KEY = "publik.install", TELEMETRY_ID_KEY = "publik.telemetry_install_id", COUNT_USE_KEY = "publik.count_use";

/** The stored key, or null: a store that cannot be read is "no key" (the gate mints a new one), never a lockout. */
async function load(): Promise<Stored | null> {
  try {
    const s = JSON.parse((await storage.getItem(INSTALL_KEY)) ?? "null") as Stored | null;
    return s && typeof s.key === "string" && s.key.startsWith("pk_") ? s : null;
  } catch { return null; }
}
const save = (s: Stored) => storage.setItem(INSTALL_KEY, JSON.stringify(s));
/** The person's answer to the plan screen. Settings call it to change the answer; null asks again at the next start. */
export async function setChoice(choice: Choice | null): Promise<void> {
  const s = await load();
  if (s) await save({ ...s, choice });
}
/** Sign out on this phone: forget the key and stop counting. The next start shows Sign in with publik again. */
export async function signOut(): Promise<void> {
  stopTelemetry();
  await storage.removeItem(INSTALL_KEY).catch(() => undefined);
}

function deadline(ms: number) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, clear: () => clearTimeout(t) };
}
/** Only publik links are ever opened. */
export function isSafePublikLink(url: unknown): url is string {
  try { return typeof url === "string" && new URL(url).origin === new URL(ORIGIN).origin; } catch { return false; }
}
/** The sign-in page inside the app: publik's own /embed/claim/<code>, and nothing else. */
export function isEmbedClaimUrl(url: unknown): url is string {
  return typeof url === "string" && url.startsWith(`${ORIGIN}/embed/claim/`) && !/[\s\\]/.test(url);
}
/** The last page of the sign-in: a path that starts with /embed/done on publik. The web view closes there. */
export function isEmbedDoneUrl(url: unknown): boolean {
  return typeof url === "string" && url.startsWith(`${ORIGIN}/embed/done`);
}
/** embed_url from publik; else claim_url with /claim/ made /embed/claim/. Null when that is not publik's sign-in page. */
export function embedUrlFor(embed: string | null | undefined, claim: string | null | undefined): string | null {
  const url = embed ?? claim?.replace("/claim/", "/embed/claim/") ?? null;
  return isEmbedClaimUrl(url) ? url : null;
}
/** Only for an app that passes openUrl: claim_url with in_app=1, which publik answers with its bare sign-in page (no site navigation, no prices). */
export function inAppClaimUrl(url: string): string {
  const [head, hash = ""] = url.split(/(?=#)/);
  const [path, query = ""] = head!.split("?");
  return `${path}?${[...query.split("&").filter((kv) => kv && kv.split("=")[0] !== "in_app"), "in_app=1"].join("&")}${hash}`;
}

/** POST /api/v1/installs: this phone's publik key. A replay (200) or a disconnected install gets a new install ID. */
async function provision(): Promise<{ ok: true; stored: Stored } | { ok: false; message?: string }> {
  if (!APP_TOKEN.startsWith("pat_")) return { ok: false, message: "This build has no publik app token. Ask the developer for a new build." };
  const prior = await load();
  let installId = prior?.installId ?? newUUID();
  for (let attempt = 0; attempt < 2; attempt++) {
    const d = deadline(15_000);
    let res: Response, b: Record<string, any>;
    try {
      res = await fetch(`${ORIGIN}/api/v1/installs`, {
        method: "POST", headers: { "content-type": "application/json" }, signal: d.signal,
        body: JSON.stringify({ app_token: APP_TOKEN, app_slug: APP_SLUG, app_version: APP_VERSION, os: OS, os_version: String(Platform.Version).slice(0, 32),
          device_name: OS === "ios" ? "iPhone" : "Android phone", install_id: installId, disclosure_version: 1, dialects: ["chat_completions"] }),
      });
      b = ((await res.json().catch(() => null)) ?? {}) as Record<string, any>;
    } catch { return { ok: false }; } finally { d.clear(); }
    if (res.status === 201 && typeof b.key === "string" && b.key.startsWith("pk_")) {
      const stored: Stored = { key: b.key, installId: b.install_id ?? installId, claimUrl: isSafePublikLink(b.claim_url) ? b.claim_url : null,
        embedUrl: isEmbedClaimUrl(b.embed_url) ? b.embed_url : null, choice: prior?.choice ?? null, claimed: b.claim_state === "claimed" };
      try { await save(stored); } catch { return { ok: false, message: "This phone could not keep its publik key. Restart the app and try again." }; }
      return { ok: true, stored };
    }
    if (res.status === 200 || b.error?.type === "install_revoked") { installId = newUUID(); continue; }
    if (res.status === 401) return { ok: false, message: "This app token is not valid. Ask the developer for a new build." };
    if (res.status === 429) return { ok: false, message: "Too many phones on this network signed in to publik in the last hour. Try again later." };
    if (res.status === 408 || res.status >= 500) return { ok: false };
    return { ok: false, message: b.error?.message ?? `publik could not set up this phone (${res.status}).` };
  }
  return { ok: false };
}

/** No answer from publik: no connection, no answer in 15 s, a page that is not publik's JSON (a captive portal), 408, 429 or 5xx. */
export class PublikUnreachable extends Error {
  constructor() { super(UNREACHABLE); this.name = "PublikUnreachable"; }
}
/** GET /api/v1/wallet. A 401 or 403 counts (the key is gone) only with publik's own JSON error, so a captive portal never signs the phone out. */
export async function readWallet(key: string): Promise<{ status: number; wallet: Wallet | null; message: string | null }> {
  const d = deadline(15_000);
  try {
    let res: Response, b: Record<string, any> | null;
    try {
      res = await fetch(`${ORIGIN}/api/v1/wallet`, { headers: { authorization: `Bearer ${key}` }, signal: d.signal });
      b = (await res.json().catch(() => null)) as Record<string, any> | null;
    } catch { throw new PublikUnreachable(); }
    if (res.status === 408 || res.status === 429 || res.status >= 500 || !b || typeof b !== "object") throw new PublikUnreachable();
    if (!res.ok) {
      if (!b.error || (typeof b.error.type !== "string" && typeof b.error.message !== "string")) throw new PublikUnreachable();
      return { status: res.status, wallet: null, message: typeof b.error.message === "string" ? b.error.message : null };
    }
    if (typeof b.claim_state !== "string") throw new PublikUnreachable();
    const kind = b.plan?.kind === "plan" || b.plan?.kind === "pack" ? b.plan.kind : "none";
    return { status: res.status, message: null, wallet: {
      claimState: b.claim_state === "claimed" ? "claimed" : "anonymous", claimUrl: isSafePublikLink(b.claim_url) ? b.claim_url : null,
      embedUrl: isEmbedClaimUrl(b.embed_url) ? b.embed_url : null,
      handle: typeof b.account?.handle === "string" && b.account.handle ? b.account.handle : null,
      plan: { kind, label: typeof b.plan?.label === "string" ? b.plan.label : null },
      balanceMicros: typeof b.balance_micros === "number" ? b.balance_micros : 0, topUpUrl: isSafePublikLink(b.top_up_url) ? b.top_up_url : null } };
  } finally { d.clear(); }
}

/** The words of the gate. The same in every publik module; a phone says Tap. `browser`: the app passed openUrl and no signIn. */
export function gateScreen(id: GateScreen["id"], w: Wallet | null, note: string | null = null, message?: string, browser = false): GateScreen {
  if (id === "unreachable") return { id, title: "Sign in with publik", body: message ?? UNREACHABLE, note, buttons: [{ action: "retry", label: "Retry" }] };
  if (id === "sign_in") return { id, title: "Sign in with publik", note, buttons: [{ action: "sign_in", label: "Sign in with publik" }],
    body: browser ? "This app uses your publik account. Tap Sign in with publik, then sign in on the publik page that opens. This screen continues when you are signed in."
      : "This app uses your publik account. Tap Sign in with publik and sign in here. No browser opens." };
  const who = w?.handle ? `You are signed in as @${w.handle}.` : "You are signed in to publik.";
  if (!w || (w.plan.kind === "none" && w.balanceMicros === 0)) return { id, title: "Choose how to pay for AI", note,
    body: `${who} This app uses AI. Get a publik plan, or use your own key.`, buttons: [{ action: "get_plan", label: "Get a plan" }, { action: "own_key", label: "Use my own key" }] };
  const what = w.plan.kind === "plan" ? (w.plan.label ? `Your plan: ${w.plan.label}.` : "You have a publik plan.") : "You have publik use ready.";
  return { id, title: "Connect your plan", note, body: `${who} ${what} Connect it to use AI in this app, or use your own key.`,
    buttons: [{ action: "connect", label: "Connect your plan" }, { action: "own_key", label: "Use my own key" }] };
}

/** Only for an app that passes openUrl. `ms` of foreground time (null: no timer). "resumed" at once when the app comes back to the foreground. */
function waitInForeground(ms: number | null, signal: AbortSignal): Promise<"timer" | "resumed"> {
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | null = null, away = AppState.currentState !== "active";
    const finish = (why: "timer" | "resumed") => { if (timer) clearTimeout(timer); sub.remove(); signal.removeEventListener("abort", stop); resolve(why); };
    const stop = () => finish("timer");
    const arm = () => { if (ms !== null && !timer && AppState.currentState === "active") timer = setTimeout(() => finish("timer"), ms); };
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") return away ? finish("resumed") : arm();
      away = true;
      if (timer) clearTimeout(timer);
      timer = null;
    });
    if (signal.aborted) return finish("timer");
    signal.addEventListener("abort", stop);
    arm();
  });
}

/** Show a screen; with `until`, also check GET /wallet: every 3 s for at most 10 minutes (poll), or only when the app comes back (no poll). */
async function ask(ui: GateUI, screen: GateScreen, watch?: { key: string; until: (w: Wallet) => boolean; poll: boolean }): Promise<GateAction | "done" | "timeout"> {
  const stop = new AbortController();
  const watcher = async (w: NonNullable<typeof watch>): Promise<"done" | "timeout"> => {
    for (const end = Date.now() + POLL_LIMIT_MS; ; ) {
      await waitInForeground(w.poll ? POLL_MS : null, stop.signal);
      if (stop.signal.aborted) return "timeout";
      const seen = await readWallet(w.key).then((r) => r.wallet, () => null);
      if (stop.signal.aborted) return "timeout";
      if (seen && w.until(seen)) return "done";
      if (w.poll && Date.now() >= end) return "timeout";
    }
  };
  try { return await Promise.race([ui.show(screen, stop.signal), ...(watch ? [watcher(watch)] : [])]); } finally { stop.abort(); }
}

/** Only when the app passed openUrl itself: it opens publik's claim page. There is no default: the module never opens a browser. */
function openPublikLink(ui: GateUI, url: string): void {
  if (!isSafePublikLink(url)) return;
  try { ui.openUrl?.(url); } catch { /* the screen stays, with its note */ }
}

/** The gate (see the top of the file). Resolves once the person is signed in; `choice` is null when USES_AI is false. */
export async function ensureSignedIn(ui: GateUI): Promise<GateResult> {
  let signNote: string | null = null, signPoll = true, refused = 0;
  for (;;) {
    let stored = await load();
    if (!stored) {
      const p = await provision();
      if (!p.ok) { await ask(ui, gateScreen("unreachable", null, null, p.message)); continue; }
      stored = p.stored;
    }
    let r: Awaited<ReturnType<typeof readWallet>>;
    try { r = await readWallet(stored.key); } catch {
      // publik did not answer. A phone that signed in before opens on that sign-in.
      if (stored.claimed) { startTelemetry(); return { key: stored.key, wallet: { claimState: "claimed", claimUrl: null, embedUrl: null, handle: null, plan: { kind: "none", label: null }, balanceMicros: 0, topUpUrl: null }, choice: USES_AI ? stored.choice : null, offline: true }; }
      await ask(ui, gateScreen("unreachable", null));
      continue;
    }
    if (r.status === 401 || r.status === 403) {
      // publik refused the key: forget it and provision again, once; a second refusal in a row waits for Retry.
      await storage.removeItem(INSTALL_KEY).catch(() => undefined);
      if (++refused < 2) continue;
      refused = 0;
      await ask(ui, gateScreen("unreachable", null, null, r.message ?? "publik did not accept the key of this phone."));
      continue;
    }
    refused = 0;
    const w = r.wallet!;
    if (stored.claimed !== (w.claimState === "claimed")) await save((stored = { ...stored, claimed: w.claimState === "claimed" })).catch(() => undefined);
    if (w.claimState !== "claimed") {
      // A UI with signIn (every publik phone app): the sign-in runs inside the app, then the loop reads GET /wallet again.
      // No poll while the view is open. Only an app that passes openUrl and no signIn opens a publik page and checks.
      const browser = !ui.signIn && !!ui.openUrl, claim = w.claimUrl ?? stored.claimUrl;
      const a = await ask(ui, gateScreen("sign_in", w, signNote, undefined, browser), browser ? { key: stored.key, until: (x) => x.claimState === "claimed", poll: signPoll } : undefined);
      const embed = embedUrlFor(w.embedUrl ?? stored.embedUrl, claim);
      if (a === "sign_in" && ui.signIn) {
        signNote = embed ? null : SIGN_IN_NO_LINK;
        if (embed) { try { await ui.signIn(embed); } catch { /* as "closed" */ } } // "done" or "closed": read GET /wallet again
      } else if (a === "sign_in" && browser && claim) { openPublikLink(ui, inAppClaimUrl(claim)); signNote = SIGN_IN_WAITING; signPoll = true; }
      else if (a === "sign_in" && browser) { signNote = SIGN_IN_NO_LINK; signPoll = false; } // only publik's claim page, never the full site
      else if (a === "sign_in") signNote = SIGN_IN_NO_VIEW; // no signIn and no openUrl: never a browser by default
      if (a === "timeout") { signNote = SIGN_IN_TIMEOUT; signPoll = false; }
      continue;
    }
    let choice: Choice | null = USES_AI ? stored.choice : null;
    if (USES_AI && !choice) { choice = "publik"; await setChoice(choice).catch(() => undefined); } // no pay screen at start: publik is the choice; the app offers a plan when publik answers 402
    startTelemetry();
    return { key: stored.key, wallet: w, choice, offline: false };
  }
}

/** The builder's check, for a development build or an end-to-end test (a phone app has no PUBLIK_SELF_TEST switch): log the line it gives. */
export async function selfTest(): Promise<string> {
  try {
    const p = await provision();
    if (!p.ok) return `publik self-test: failed: ${p.message ?? UNREACHABLE}`;
    const r = await readWallet(p.stored.key);
    if (!r.wallet) return `publik self-test: failed: ${r.message ?? `GET /wallet answered ${r.status}`}`;
    return `publik self-test: ok ${APP_SLUG} ${APP_VERSION}`;
  } catch (e) {
    return `publik self-test: failed: ${e instanceof Error ? e.message : String(e)}`;
  }
}

// ---------- usage counting: /skills/telemetry.md sections 3-5 ----------
let timer: ReturnType<typeof setInterval> | null = null, started = false, appState: { remove(): void } | null = null;

/** Off when the person turned it off in the app's settings (setCountUse(false)), or in a test build with EXPO_PUBLIC_DO_NOT_TRACK. */
async function usageOff(): Promise<boolean> {
  const dnt = (process.env.EXPO_PUBLIC_DO_NOT_TRACK ?? "").trim().toLowerCase();
  if (dnt !== "" && dnt !== "0" && dnt !== "false") return true;
  return (await storage.getItem(COUNT_USE_KEY).catch(() => null)) === "0";
}
/** A setting in the app: "Count app use". On unless the person turns it off. */
export async function setCountUse(on: boolean): Promise<void> {
  await storage.setItem(COUNT_USE_KEY, on ? "1" : "0");
  if (!on) pause(); else if (started && !timer) arm();
}
/** MacroSnap addition: the "Count app use" switch in Settings reads its state here. */
export async function countUseOn(): Promise<boolean> { return !(await usageOff()); }
/** One random UUID for this app on this phone (telemetry only). Not saved: it lasts for this run only. */
async function telemetryInstallId(): Promise<string> {
  try {
    const saved = await storage.getItem(TELEMETRY_ID_KEY);
    if (saved && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(saved)) return saved;
    const fresh = newUUID();
    await storage.setItem(TELEMETRY_ID_KEY, fresh);
    return fresh;
  } catch { return newUUID(); }
}
async function sendEvent(event: "app_opened" | "active_session"): Promise<void> {
  const say = (result: unknown) => { if (process.env.EXPO_PUBLIC_PUBLIK_TELEMETRY_DEBUG === "1") console.log(`publik-telemetry: ${event} -> ${result}`); };
  const d = deadline(5_000);
  try {
    if (await usageOff()) return say("off (opt-out)");
    const key = (await load())?.key;
    const res = await fetch(`${ORIGIN}/api/v1/telemetry`, { method: "POST", signal: d.signal,
      headers: { "content-type": "application/json", ...(key ? { authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ v: 1, app: APP_SLUG, install_id: await telemetryInstallId(), event, app_version: APP_VERSION.replace(/^v/i, ""), os: OS }) });
    say(res.status);
  } catch (e) { say(e instanceof Error ? e.name : "error"); } finally { d.clear(); }
}
function arm(): void {
  const s = Number(process.env.EXPO_PUBLIC_PUBLIK_TELEMETRY_INTERVAL_SECONDS); // test builds only
  timer = setInterval(() => void sendEvent("active_session"), (s >= 1 && s <= 86_400 ? s : TELEMETRY_INTERVAL_SECONDS) * 1000);
}
function pause(): void { if (timer) clearInterval(timer); timer = null; }
/** Called by the gate. app_opened now, active_session every 30 minutes while the app is in the foreground; never fails the app. */
export function startTelemetry(): void {
  if (started) return;
  started = true;
  arm();
  appState = AppState.addEventListener("change", (state) => { if (state !== "active") pause(); else if (!timer) arm(); });
  void sendEvent("app_opened");
}
export function stopTelemetry(): void { pause(); appState?.remove(); appState = null; started = false; }

// ---------- publik API calls ----------
/** The key this app uses: the stored choice decides. */
export async function resolveProvider(userKey?: { baseURL: string; apiKey: string } | null): Promise<Provider> {
  const s = await load();
  if (s?.choice === "publik") return { kind: "publik", baseURL: DEFAULT_BASE_URL, apiKey: s.key };
  return userKey?.apiKey ? { kind: "own", ...userKey } : { kind: "needs_own_key" };
}
/** OpenAI-compatible client config: new OpenAI(clientConfig(p)). */
export function clientConfig(p: Extract<Provider, { apiKey: string }>) { return { baseURL: p.baseURL, apiKey: p.apiKey }; }
/** A 402 renders its message plus exactly ONE link: this one. */
export function topUpUrlFrom402(body: unknown): { message: string; url: string | null } {
  const e = (body as { error?: { message?: string; top_up_url?: string } } | null)?.error;
  return { message: e?.message ?? "Not enough publik API balance.", url: e?.top_up_url ?? null };
}
