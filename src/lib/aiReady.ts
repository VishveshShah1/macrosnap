import { getKeyForProvider, getVisionModelId } from './settings';
import { getModelSpec } from './vision';

/** True when the AI the photo scanner is set to use has a key saved. */
export async function aiKeyReady(): Promise<boolean> {
  const spec = getModelSpec(await getVisionModelId());
  return !!(await getKeyForProvider(spec.provider));
}
