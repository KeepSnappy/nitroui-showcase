import { API_ORIGIN } from './transport';
import type { Params } from './server';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const toQuery = (params: Params) => {
  const pairs = Object.entries(params)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  return pairs.length > 0 ? `?${pairs.join('&')}` : '';
};

const request = async <T,>(method: 'GET' | 'POST', path: string, params: Params, body?: unknown) => {
  const response = await fetch(`${API_ORIGIN}/api${path}${toQuery(params)}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ApiError(response.status, `${method} ${path} failed with ${response.status}`);
  }
  return (await response.json()) as T;
};

export const api = {
  get: <T,>(path: string, params: Params = {}) => request<T>('GET', path, params),
  post: <T,>(path: string, body?: unknown) => request<T>('POST', path, {}, body),
};
