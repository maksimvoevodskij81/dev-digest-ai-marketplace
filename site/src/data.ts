import { useEffect, useState } from 'react';
import type { Index, Release, Stats } from './types';

export const MARKETPLACE = 'dev-digest-ai-marketplace';

export async function fetchJson<T>(path: string): Promise<T> {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json() as Promise<T>;
}
export async function fetchText(path: string): Promise<string> {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.text();
}

export type Async<T> = { state: 'loading' } | { state: 'error'; error: string } | { state: 'ok'; data: T };

export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): Async<T> {
  const [s, setS] = useState<Async<T>>({ state: 'loading' });
  useEffect(() => {
    let live = true;
    setS({ state: 'loading' });
    load().then(
      (data) => live && setS({ state: 'ok', data }),
      (e: unknown) => live && setS({ state: 'error', error: e instanceof Error ? e.message : String(e) }),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return s;
}

export const useIndex = () => useAsync(() => fetchJson<Index>('index.json'), []);
export const useReleases = () => useAsync(() => fetchJson<Release[]>('releases.json'), []);
export const useStats = () => useAsync(() => fetchJson<Stats>('stats.json'), []);
