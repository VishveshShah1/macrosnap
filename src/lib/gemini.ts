import type { AnalysisResult } from './types';
import {
  MissingApiKeyError,
  SYSTEM_PROMPT,
  buildNutritionSchema,
  VisionApiError,
  normaliseResult,
  userPrompt,
  type AnalyseArgs,
} from './visionPrompt';
import { abortError, isAbortError, type AiPart, type ChatRequest, type StructuredRequest } from './claude';

/**
 * Google Gemini via the Interactions API.
 *
 * Kept deliberately parallel to the Claude client: same prompt, same output
 * schema, same normalised return type, so the two are interchangeable behind
 * `analysePhoto()` and the guard layer treats their output identically.
 */
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';

/**
 * Some schema validators reject `additionalProperties`. It buys us nothing here
 * because `normaliseResult` coerces the payload anyway, so it is stripped.
 */
function stripUnsupported(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(stripUnsupported);
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (key === 'additionalProperties') continue;
      out[key] = stripUnsupported(value);
    }
    return out;
  }
  return node;
}

interface InteractionStep {
  type?: string;
  content?: { type?: string; text?: string }[];
}

interface InteractionResponse {
  status?: string;
  steps?: InteractionStep[];
  output_text?: string;
  error?: { message?: string };
}

/** Pulls the model's text out of the step list, ignoring thought steps. */
function extractText(body: InteractionResponse): string | null {
  if (typeof body.output_text === 'string' && body.output_text.trim()) {
    return body.output_text;
  }
  const steps = body.steps ?? [];
  // Prefer an explicit model_output step, but fall back to any text content so a
  // shape change in the API degrades to "still works" rather than "silently empty".
  const ordered = [
    ...steps.filter((s) => s.type === 'model_output'),
    ...steps.filter((s) => s.type !== 'model_output'),
  ];
  for (const step of ordered) {
    for (const block of step.content ?? []) {
      if (block?.type === 'text' && typeof block.text === 'string' && block.text.trim()) {
        return block.text;
      }
    }
  }
  return null;
}

/**
 * Free-tier Gemini regularly answers 503 ("model overloaded") at busy times.
 * Each model gets a couple of quick retries, then the next free model is
 * tried, so one congested model does not fail the scan. 429 (the user's own
 * rate limit) and key errors are not retried: another attempt cannot fix them.
 */
const FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
const RETRY_DELAYS_MS = [1200, 3000];

/** Waits between retries; a cancelled request stops waiting at once (the loop then throws). Without a signal, a plain wait. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort);
  });
}

function isTransient(error: unknown): boolean {
  return error instanceof VisionApiError && [500, 502, 503, 504].includes(error.status);
}

/**
 * Tries the chosen model, then the other free models, retrying overloads on each.
 * `quick` (voice turns) makes exactly one attempt on the chosen model: the worst case
 * otherwise is 9 requests and 12.6 s of sleeps, far past what a spoken reply can wait.
 */
async function withFallbacks<T>(
  modelId: string,
  run: (modelId: string) => Promise<T>,
  opts: { quick?: boolean; signal?: AbortSignal } = {},
): Promise<T> {
  if (opts.quick) return run(modelId);
  const models = [modelId, ...FALLBACK_MODELS.filter((m) => m !== modelId)];
  let lastError: unknown = null;
  for (const id of models) {
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      // A cancelled request must not keep retrying after the caller has given up on it.
      if (opts.signal?.aborted) throw abortError();
      try {
        return await run(id);
      } catch (e) {
        lastError = e;
        // 404: this model id is gone for this key; move straight to the next one.
        if (e instanceof VisionApiError && e.status === 404) break;
        if (!isTransient(e)) throw e;
        if (attempt < RETRY_DELAYS_MS.length) await sleep(RETRY_DELAYS_MS[attempt], opts.signal);
      }
    }
  }
  throw lastError;
}

async function interact(apiKey: string, body: unknown, signal?: AbortSignal): Promise<string> {
  if (signal?.aborted) throw abortError();
  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    // A cancelled turn is not a network problem: say so, or it reads as "offline".
    if (signal?.aborted || isAbortError(e)) throw abortError();
    throw new VisionApiError(0, 'Could not reach the Gemini API. Check your connection.');
  }
  const raw = (await response.json().catch(() => null)) as InteractionResponse | null;
  // Cancelled while the body was arriving: the half-read body is not "unparseable".
  if (signal?.aborted) throw abortError();
  if (!response.ok) {
    throw new VisionApiError(response.status, raw?.error?.message ?? `Request failed with status ${response.status}.`);
  }
  if (!raw) throw new VisionApiError(response.status, 'Gemini returned a response that could not be parsed.');
  if (raw.status === 'failed') throw new VisionApiError(200, raw.error?.message ?? 'Gemini could not complete this request.');
  const text = extractText(raw);
  if (!text) throw new VisionApiError(200, 'Gemini returned an empty answer.');
  return text;
}

function toInput(system: string, parts: AiPart[]) {
  return [
    // The Interactions API takes a flat input list; the system prompt leads so
    // it frames everything that follows.
    { type: 'text', text: system },
    ...parts.map((p) =>
      p.type === 'text' ? { type: 'text', text: p.text } : { type: 'image', data: p.base64, mime_type: p.mediaType },
    ),
  ];
}

export async function geminiStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown> {
  if (!apiKey) throw new MissingApiKeyError('Google Gemini');
  return withFallbacks(
    modelId,
    async (id) => {
      const text = await interact(
        apiKey,
        {
          model: id,
          input: toInput(req.system, req.parts),
          response_format: { type: 'text', mime_type: 'application/json', schema: stripUnsupported(req.schema) },
        },
        req.signal,
      );
      try {
        return JSON.parse(text) as unknown;
      } catch {
        throw new VisionApiError(200, 'Gemini returned malformed JSON.');
      }
    },
    { quick: req.quick, signal: req.signal },
  );
}

/**
 * Plain-text conversation. The history is flattened into one prompt, which every
 * model in the fallback chain accepts the same way. `req.signal` cancels the request
 * and the rest of the chain (the coach screen passes none, so it is unchanged).
 */
export async function geminiChat(apiKey: string, modelId: string, req: ChatRequest): Promise<string> {
  if (!apiKey) throw new MissingApiKeyError('Google Gemini');
  const transcript = req.messages.map((m) => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.text}`).join('\n\n');
  return withFallbacks(
    modelId,
    (id) => interact(apiKey, { model: id, input: toInput(req.system, [{ type: 'text', text: `${transcript}\n\nCoach:` }]) }, req.signal),
    { signal: req.signal },
  );
}

export async function analyseWithGemini(args: AnalyseArgs): Promise<AnalysisResult> {
  const parsed = await geminiStructured(args.apiKey, args.modelId, {
    system: SYSTEM_PROMPT,
    parts: [
      { type: 'image', base64: args.base64Image, mediaType: args.mediaType },
      { type: 'text', text: userPrompt(args.hint) },
    ],
    schema: buildNutritionSchema(),
    toolName: 'log_meal',
    toolDescription: 'Record the nutrition breakdown of every food component visible in the photograph.',
  });
  return normaliseResult(parsed);
}
