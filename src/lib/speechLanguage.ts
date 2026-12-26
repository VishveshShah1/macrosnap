import { kv } from './kv';
import { useLanguage, type SpeechLanguage } from './recognition';

const key = 'macrosnap.speechLanguage';
let revision = 0;
export async function loadSpeechLanguage() {
  const rev = revision;
  const saved = await kv.get(key).catch(() => null);
  if (rev === revision && saved) useLanguage(saved);
}
export async function saveSpeechLanguage(next: SpeechLanguage) {
  ++revision;
  await kv.set(key, next);
  if (await kv.get(key) !== next) throw new Error('Could not save language');
  useLanguage(next);
}
