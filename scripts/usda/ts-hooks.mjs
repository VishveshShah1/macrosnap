// Node resolve hook so app source (extensionless imports, "@/" alias) runs under --experimental-strip-types.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');

export async function resolve(specifier, context, next) {
  let spec = specifier;
  if (spec.startsWith('@/')) spec = pathToFileURL(path.join(SRC, spec.slice(2))).href;
  if ((spec.startsWith('.') || spec.startsWith('file:')) && context.parentURL) {
    const base = spec.startsWith('file:') ? fileURLToPath(spec) : path.resolve(path.dirname(fileURLToPath(context.parentURL)), spec);
    for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
      const candidate = base + ext;
      if (ext !== '' || /\.(ts|tsx|js|mjs|json)$/.test(candidate)) {
        if (existsSync(candidate)) {
          const url = pathToFileURL(candidate).href;
          return next(url, context);
        }
      }
    }
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.endsWith('.json')) return next(url, { ...context, importAttributes: { type: 'json' } });
  return next(url, context);
}
