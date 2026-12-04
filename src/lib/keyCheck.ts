import { Platform } from 'react-native';

import { API_VERSION } from './claude';

/**
 * "Check key" for the setup guide: one cheap request per service that proves
 * the key is real before the person moves on, with an answer in plain words.
 *
 * - Gemini and Anthropic: listing models is free and needs a valid key.
 * - Anthropic also needs credit, which only a real request reveals, so after
 *   the free check it asks the cheapest model for a one-token reply (a tiny
 *   fraction of a cent).
 * - USDA: a one-result search.
 */
export type KeyCheck = { ok: true } | { ok: false; message: string; needsCredit?: boolean };

const offline: KeyCheck = { ok: false, message: 'Couldn’t reach the internet. Check your connection and try again.' };

export async function checkGeminiKey(key: string): Promise<KeyCheck> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
      headers: { 'x-goog-api-key': key.trim() },
    });
    if (res.ok) return { ok: true };
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Google didn’t accept that key. Copy it again (the whole thing) and paste it here.' };
    }
    if (res.status === 429) return { ok: true }; // rate limited, but the key itself was accepted
    return { ok: false, message: `Google had a problem (${res.status}). Try again in a minute.` };
  } catch {
    return offline;
  }
}

export async function checkClaudeKey(key: string): Promise<KeyCheck> {
  const headers: Record<string, string> = {
    'x-api-key': key.trim(),
    'anthropic-version': API_VERSION,
    // The web build calls Anthropic straight from the browser.
    ...(Platform.OS === 'web' ? { 'anthropic-dangerous-direct-browser-access': 'true' } : {}),
  };
  try {
    const list = await fetch('https://api.anthropic.com/v1/models?limit=1', { headers });
    if (list.status === 401 || list.status === 403) {
      return { ok: false, message: 'Anthropic didn’t accept that key. Copy it again (it starts with sk-ant-) and paste it here.' };
    }
    if (!list.ok) return { ok: false, message: `Anthropic had a problem (${list.status}). Try again in a minute.` };

    const ping = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-4-5', max_tokens: 1, messages: [{ role: 'user', content: 'Hi' }] }),
    });
    if (ping.ok) return { ok: true };
    const body = (await ping.json().catch(() => null)) as { error?: { message?: string } } | null;
    if (/credit balance/i.test(body?.error?.message ?? '')) {
      return { ok: false, needsCredit: true, message: 'Your key works, but there’s no credit on the account yet. Add some under Billing, then check again.' };
    }
    if (ping.status === 429 || ping.status === 529) return { ok: true }; // busy, but the key and account are fine
    return { ok: false, message: `Anthropic had a problem (${ping.status}). Try again in a minute.` };
  } catch {
    return offline;
  }
}

export async function checkUsdaKey(key: string): Promise<KeyCheck> {
  try {
    const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?query=apple&pageSize=1&api_key=${encodeURIComponent(key.trim())}`);
    if (res.ok) return { ok: true };
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'USDA didn’t accept that key. Copy it again from the page or the email.' };
    }
    if (res.status === 429) return { ok: false, message: 'Too many searches on this key for now. Wait an hour and try again.' };
    return { ok: false, message: `USDA had a problem (${res.status}). Try again in a minute.` };
  } catch {
    return offline;
  }
}
