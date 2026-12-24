import MiniSearch from 'minisearch';
import { fetchText } from './data';
import type { Artifact, Index, Plugin } from './types';

export type Hit = { kind: 'plugin' | 'skill' | 'agent'; id: string; title: string; description: string; href: string };
export type Searcher = { search: (q: string) => Hit[]; all: () => Hit[] };

const safeText = (p: string | null) => (p ? fetchText(p).catch(() => '') : Promise.resolve(''));

let cached: Promise<Searcher> | null = null;
export function getSearcher(index: Index): Promise<Searcher> {
  cached ??= build(index);
  return cached;
}

async function build(index: Index): Promise<Searcher> {
  const readmes = await Promise.all(index.plugins.map((p) => safeText(p.readme)));
  const bodies = await Promise.all(index.artifacts.map((a) => safeText(a.body)));
  const docs: (Hit & { name: string; keywords: string; body: string })[] = [
    ...index.plugins.map((p: Plugin, i) => ({
      kind: 'plugin' as const, id: `plugin:${p.name}`, title: p.name, name: p.name, description: p.description,
      keywords: p.keywords.join(' '), body: readmes[i], href: `#/plugin/${p.name}`,
    })),
    ...index.artifacts.map((a: Artifact, i) => ({
      kind: a.kind, id: `artifact:${a.id}`, title: a.id, name: a.name, description: a.description,
      keywords: '', body: bodies[i], href: `#/artifact/${encodeURIComponent(a.id)}`,
    })),
  ];
  const ms = new MiniSearch({
    fields: ['name', 'description', 'keywords', 'body'],
    storeFields: ['kind', 'title', 'description', 'href'],
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { name: 3, keywords: 2, description: 1.5 } },
  });
  ms.addAll(docs);
  const strip = (d: (typeof docs)[number]): Hit => ({ kind: d.kind, id: d.id, title: d.title, description: d.description, href: d.href });
  return {
    search: (q) => ms.search(q).map((r) => ({ kind: r.kind, id: r.id, title: r.title, description: r.description, href: r.href })),
    all: () => docs.map(strip),
  };
}
