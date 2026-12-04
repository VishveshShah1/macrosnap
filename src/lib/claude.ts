import { Platform } from 'react-native';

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

/**
 * Anthropic Messages API.
 *
 * The official @anthropic-ai/sdk cannot run here: its credential chain and file
 * store import `node:fs`, and it ships no react-native entry point, so Metro
 * fails to bundle it. React Native has a spec-compliant fetch, so we call the
 * HTTP API directly. The request shape mirrors what the SDK would send.
 */
const API_URL = 'https://api.anthropic.com/v1/messages';
export const API_VERSION = '2023-06-01';

interface ContentBlock {
  type: string;
  name?: string;
  input?: unknown;
  text?: string;
}

interface MessagesResponse {
  content?: ContentBlock[];
  stop_reason?: string;
  error?: { message?: string };
}

/** One piece of a request: text, or an image as base64. */
export type AiPart =
  | { type: 'text'; text: string }
  | { type: 'image'; base64: string; mediaType: 'image/jpeg' | 'image/png' };

export interface StructuredRequest {
  system: string;
  parts: AiPart[];
  /** JSON Schema for the answer; enforced with forced strict tool use. */
  schema: Record<string, unknown>;
  toolName: string;
  toolDescription: string;
  maxTokens?: number;
  /**
   * Reasoning effort (Claude only; Gemini ignores it). Defaults to medium, which every scan
   * and feature uses. Voice turns pass 'low' because a spoken reply has to come back fast.
   */
  effort?: 'low' | 'medium' | 'high';
  /**
   * Cancels the request (the voice assistant aborts a turn on a timeout, on "stop" or when the
   * person speaks again). A cancelled call rejects with an error named 'AbortError' (see
   * isAbortError), never with the "could not reach" error, so it is not mistaken for being offline.
   */
  signal?: AbortSignal;
  /**
   * One attempt only: Gemini skips its retry sleeps and the fallback models (a voice reply that
   * arrives 12 s late is worse than a quick "try again"). Claude never retries, so it ignores this.
   */
  quick?: boolean;
}

/** What a cancelled request rejects with: the same name fetch uses, so one check covers both. */
export function abortError(): Error {
  const error = new Error('The request was cancelled.');
  error.name = 'AbortError';
  return error;
}

/** True for a cancelled request (ours or fetch's own), whatever object the platform rejected with. */
export function isAbortError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';
}

export interface ChatRequest {
  system: string;
  messages: { role: 'user' | 'assistant'; text: string }[];
  maxTokens?: number;
  /**
   * Cancels the request, as StructuredRequest.signal does (the voice assistant's ask_coach passes its turn's signal).
   * A cancelled call rejects with an error named 'AbortError', never with the "could not reach" error.
   */
  signal?: AbortSignal;
}

async function post(apiKey: string, body: unknown, signal?: AbortSignal): Promise<MessagesResponse> {
  if (signal?.aborted) throw abortError();
  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': API_VERSION,
        // The web build calls the API straight from the browser with the user's
        // own key, which Anthropic only allows (CORS) with this explicit opt-in.
        ...(Platform.OS === 'web' ? { 'anthropic-dangerous-direct-browser-access': 'true' } : {}),
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    // A cancelled turn is not a network problem: say so, or it reads as "offline".
    if (signal?.aborted || isAbortError(e)) throw abortError();
    throw new VisionApiError(0, 'Could not reach the Anthropic API. Check your connection.');
  }

  const raw = (await response.json().catch(() => null)) as MessagesResponse | null;
  // Cancelled while the body was arriving: the half-read body is not "unparseable".
  if (signal?.aborted) throw abortError();
  if (!response.ok) {
    throw new VisionApiError(response.status, raw?.error?.message ?? `Request failed with status ${response.status}.`);
  }
  if (!raw) throw new VisionApiError(response.status, 'The API returned a response that could not be parsed.');
  if (raw.stop_reason === 'refusal') throw new VisionApiError(200, 'The model declined this request.');
  return raw;
}

function toContent(parts: AiPart[]) {
  return parts.map((p) =>
    p.type === 'text'
      ? { type: 'text', text: p.text }
      : { type: 'image', source: { type: 'base64', media_type: p.mediaType, data: p.base64 } },
  );
}

/** Structured answer via forced strict tool use; returns the tool input (parsed JSON). */
export async function claudeStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown> {
  if (!apiKey) throw new MissingApiKeyError('Anthropic');
  const raw = await post(apiKey, {
    model: modelId,
    max_tokens: req.maxTokens ?? 4096,
    system: req.system,
    // Medium effort keeps requests responsive without giving up the reasoning
    // that drives most of the accuracy.
    output_config: { effort: req.effort ?? 'medium' },
    tools: [{ name: req.toolName, description: req.toolDescription, strict: true, input_schema: req.schema }],
    // Forcing the tool is what guarantees structured output instead of prose.
    tool_choice: { type: 'tool', name: req.toolName },
    messages: [{ role: 'user', content: toContent(req.parts) }],
  }, req.signal);
  const toolUse = raw.content?.find((block) => block.type === 'tool_use');
  if (!toolUse?.input) throw new VisionApiError(200, 'The model returned no structured answer.');
  // Tool inputs arrive as parsed JSON. Escaping varies between models, so never
  // string-match the serialized form.
  return toolUse.input;
}

/** Plain-text conversation (the AI coach). */
export async function claudeChat(apiKey: string, modelId: string, req: ChatRequest): Promise<string> {
  if (!apiKey) throw new MissingApiKeyError('Anthropic');
  const raw = await post(
    apiKey,
    {
      model: modelId,
      max_tokens: req.maxTokens ?? 1500,
      system: req.system,
      output_config: { effort: 'low' },
      messages: req.messages.map((m) => ({ role: m.role, content: m.text })),
    },
    req.signal,
  );
  const text = (raw.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('').trim();
  if (!text) throw new VisionApiError(200, 'The model returned an empty reply.');
  return text;
}

export async function analyseWithClaude(args: AnalyseArgs): Promise<AnalysisResult> {
  const { apiKey, base64Image, mediaType, modelId, hint } = args;
  const input = await claudeStructured(apiKey, modelId, {
    system: SYSTEM_PROMPT,
    parts: [
      { type: 'image', base64: base64Image, mediaType },
      { type: 'text', text: userPrompt(hint) },
    ],
    schema: buildNutritionSchema(),
    toolName: 'log_meal',
    toolDescription: 'Record the nutrition breakdown of every food component visible in the photograph.',
  });
  return normaliseResult(input);
}
