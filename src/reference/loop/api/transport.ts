import { mulberry32 } from '../../rng';
import { backendConfig } from './config';
import { logRequest } from './log';
import { HttpError, handle, type Params } from './server';

export const API_ORIGIN = 'https://loop.mock';
const API_PREFIX = `${API_ORIGIN}/api`;

type Fetch = typeof fetch;

let seq = 0;
let draws: (() => number) | null = null;
let installed = false;

// Latency jitter and injected errors come from one seeded stream, consumed in request order, so
// equal seeds give equal schedules.
const nextDraw = () => {
  if (draws === null) {
    draws = mulberry32((backendConfig.seed * 7919 + backendConfig.runIndex * 104729 + 17) >>> 0);
  }
  return draws();
};

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

// React Native's URL polyfill has no pathname/searchParams, so the URL is split by hand.
const parseUrl = (url: string) => {
  const [path, query = ''] = url.slice(API_PREFIX.length).split('?');
  const params: Params = {};
  for (const pair of query.split('&')) {
    if (pair !== '') {
      const [key, value = ''] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value);
    }
  }
  return { path, params };
};

const jsonResponse = (status: number, text: string) =>
  ({ status, ok: status >= 200 && status < 300, json: async () => JSON.parse(text), text: async () => text }) as Response;

const serve = async (url: string, init: RequestInit | undefined) => {
  const id = ++seq;
  const started = performance.now();
  const method = (init?.method ?? 'GET').toUpperCase() as 'GET' | 'POST';
  const { path, params } = parseUrl(url);
  const jitter = backendConfig.jitterMs > 0 ? Math.round(nextDraw() * backendConfig.jitterMs) : 0;
  const fails = backendConfig.failRate > 0 && nextDraw() < backendConfig.failRate;
  await delay(backendConfig.latencyMs + jitter);

  let status = 200;
  let text: string;
  try {
    if (fails) {
      throw new HttpError(503, 'Service unavailable');
    }
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    text = handle(method, path, params, body);
  } catch (error) {
    status = error instanceof HttpError ? error.status : 500;
    text = JSON.stringify({ error: error instanceof Error ? error.message : String(error) });
  }
  logRequest({
    seq: id,
    method,
    path,
    cursor: params.cursor ?? null,
    ms: Math.round(performance.now() - started),
    status,
  });
  return jsonResponse(status, text);
};

/**
 * Serves `https://loop.mock/api/*` in process, behind the global fetch, so the app's data layer is
 * an ordinary fetch client and anything that observes fetch
 * sees every call. Other hosts go to the previous fetch untouched.
 */
export const installMockBackend = () => {
  if (installed) {
    return;
  }
  installed = true;
  const previous: Fetch = globalThis.fetch;
  const mockFetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith(API_PREFIX)) {
      return serve(url, init);
    }
    return previous(input, init);
  };
  Object.defineProperty(globalThis, 'fetch', {
    value: mockFetch,
    writable: true,
    configurable: true,
    enumerable: true,
  });
};
