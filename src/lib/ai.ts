import { abortError, claudeChat, claudeStructured, type ChatRequest, type StructuredRequest } from './claude';
import { geminiChat, geminiStructured } from './gemini';
import { getKeyForProvider, getVisionModelId } from './settings';
import { getModelSpec, type VisionModelSpec } from './vision';

/**
 * Provider-agnostic AI calls for everything beyond the photo scan: describing a
 * meal, reading labels and menus, importing recipes, suggestions and the coach.
 * Uses whichever model is selected in Settings, with that provider's key.
 */
export interface AiConfig {
  spec: VisionModelSpec;
  apiKey: string;
}

export async function aiConfig(): Promise<AiConfig> {
  const spec = getModelSpec(await getVisionModelId());
  return { spec, apiKey: await getKeyForProvider(spec.provider) };
}

/**
 * One structured answer from the selected model. The whole request goes to the provider
 * as is, so `effort`, `signal` and `quick` (voice turns) reach claude.ts and gemini.ts.
 */
export async function structured(req: StructuredRequest): Promise<unknown> {
  // Cancelled before it started (the person spoke again): don't even read the key.
  if (req.signal?.aborted) throw abortError();
  const { spec, apiKey } = await aiConfig();
  return spec.provider === 'google'
    ? geminiStructured(apiKey, spec.id, req)
    : claudeStructured(apiKey, spec.id, req);
}

/** A plain-text answer (the coach). `signal` cancels it the way it cancels structured(). */
export async function chat(req: ChatRequest): Promise<string> {
  if (req.signal?.aborted) throw abortError();
  const { spec, apiKey } = await aiConfig();
  return spec.provider === 'google' ? geminiChat(apiKey, spec.id, req) : claudeChat(apiKey, spec.id, req);
}

export type { AiPart, ChatRequest, StructuredRequest } from './claude';
export { abortError, isAbortError } from './claude';
