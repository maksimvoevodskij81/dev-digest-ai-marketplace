import type { ReactNode } from 'react';
import type { Async } from '../data';

export function Status<T>({ r, children, isEmpty }: { r: Async<T>; children: (d: T) => ReactNode; isEmpty?: (d: T) => boolean }) {
  if (r.state === 'loading') return <p className="muted">Loading...</p>;
  if (r.state === 'error') return <p className="error" role="alert">Could not load data: {r.error}</p>;
  if (isEmpty?.(r.data)) return <p className="muted">Nothing here yet.</p>;
  return <>{children(r.data)}</>;
}
