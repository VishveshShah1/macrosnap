import type { AnalysisResult } from './types';
import { analyseWithClaude } from './claude';
import { analyseWithGemini } from './gemini';
import { MissingApiKeyError, VisionApiError, type AnalyseArgs } from './visionPrompt';

export type Provider = 'anthropic' | 'google';

export interface VisionModelSpec {
  id: string;
  provider: Provider;
  label: string;
  /** Approximate USD per scan. Zero means a genuinely free tier. */
  costPerScan: number;
  note: string;
}

/**
 * Both providers are first-class. Anthropic is the default because the only
 * peer-reviewed head-to-head on food-photo calorie estimation put Claude well
 * ahead of Gemini, but Gemini's free tier makes it the right pick for anyone
 * who does not want to fund an API balance.
 */
export const VISION_MODELS: VisionModelSpec[] = [
  {
    id: 'claude-sonnet-5',
    provider: 'anthropic',
    label: 'Claude Sonnet 5',
    costPerScan: 0.006,
    note: 'Balanced. The default.',
  },
  {
    id: 'claude-opus-5',
    provider: 'anthropic',
    label: 'Claude Opus 5',
    costPerScan: 0.012,
    note: 'Most accurate, slower.',
  },
  {
    id: 'claude-haiku-4-5',
    provider: 'anthropic',
    label: 'Claude Haiku 4.5',
    costPerScan: 0.002,
    note: 'Cheapest Claude. Good value for daily logging.',
  },
  {
    id: 'gemini-3.8-flash',
    provider: 'google',
    label: 'Gemini 3.8 Flash',
    costPerScan: 0,
    note: 'Free tier, no card needed. Rate limited, and Google may train on free-tier inputs.',
  },
];

export const DEFAULT_MODEL_ID = 'claude-sonnet-5';

/**
 * Retired model ids a saved setting may still hold. Without this an unknown id
 * falls back to the default — a Claude model — which silently switches a
 * Gemini user to a provider they have no key for.
 */
const RETIRED_MODELS: Record<string, string> = {
  'gemini-3.7-flash': 'gemini-3.8-flash',
};

export function getModelSpec(id: string): VisionModelSpec {
  const current = RETIRED_MODELS[id] ?? id;
  return VISION_MODELS.find((m) => m.id === current) ?? VISION_MODELS[0];
}

export const PROVIDER_LABEL: Record<Provider, string> = {
  anthropic: 'Anthropic',
  google: 'Google Gemini',
};

/** Routes to whichever provider owns the selected model. */
export async function analysePhoto(args: AnalyseArgs & { provider: Provider }): Promise<AnalysisResult> {
  return args.provider === 'google' ? analyseWithGemini(args) : analyseWithClaude(args);
}

/** Turns an API failure into something worth showing a user. */
export function describeApiError(error: unknown): string {
  if (error instanceof MissingApiKeyError) return error.message;
  if (error instanceof VisionApiError) {
    switch (error.status) {
      case 0:
        return error.message;
      case 401:
      case 403:
        return 'That API key was rejected. Check it in Settings.';
      case 429:
        return 'Rate limited. Wait a moment and scan again — free tiers cap requests per minute.';
      case 529:
        return 'The API is overloaded right now. Try again shortly.';
      default:
        return error.status >= 500
          ? `The AI service is busy right now (${error.status}), even after retrying. Try again in a minute.`
          : error.message;
    }
  }
  return error instanceof Error ? error.message : 'Something went wrong analysing this photo.';
}

export { MissingApiKeyError, VisionApiError };
