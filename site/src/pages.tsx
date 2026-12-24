import { useEffect, useState } from 'react';
import { CopyButton } from './components/CopyButton';
import { Markdown, MarkdownFile } from './components/Markdown';
import { PluginCard } from './components/PluginCard';
import { Status } from './components/Status';
import { MARKETPLACE, useAsync, useIndex, useReleases, useStats } from './data';
import { getSearcher } from './search';
import type { Index } from './types';

export function Home() {
  const idx = useIndex();
  const stats = useStats();
  return (
    <>
      <h1>{MARKETPLACE}</h1>
      <SearchBox />
      <Status r={stats}>{(s) => <p className="muted">{s.plugins} plugins, {s.skills} skills, {s.agents} agents</p>}</Status>
      <Status r={idx} isEmpty={(d) => d.plugins.length === 0}>
        {(d) => <div className="grid">{d.plugins.map((p) => <PluginCard key={p.name} p={p} />)}</div>}
      </Status>
    </>
  );
}

function SearchBox({ initial = '' }: { initial?: string }) {
  const [q, setQ] = useState(initial);
  return (
    <form className="search" onSubmit={(e) => { e.preventDefault(); location.hash = `#/search?q=${encodeURIComponent(q)}`; }}>
      <input type="search" placeholder="Search plugins, skills, agents" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
      <button className="btn" type="submit">Search</button>
    </form>
  );
}

export function Search({ q }: { q: string }) {
  const idx = useIndex();
  return (
    <>
      <h1>Search</h1>
      <SearchBox key={q} initial={q} />
      <Status r={idx}>{(d) => <Results index={d} q={q} />}</Status>
    </>
  );
}

function Results({ index, q }: { index: Index; q: string }) {
  const r = useAsync(async () => {
    const s = await getSearcher(index);
    return q.trim() ? s.search(q) : s.all();
  }, [index, q]);
  return (
    <Status r={r} isEmpty={(h) => h.length === 0}>
      {(hits) => (
        <ul className="list">
          {hits.map((h) => (
            <li key={h.id}>
              <a href={h.href}><span className="tag">{h.kind}</span> {h.title}</a>
              <p className="muted">{h.description}</p>
            </li>
          ))}
        </ul>
      )}
    </Status>
  );
}

export function PluginPage({ name }: { name: string }) {
  const idx = useIndex();
  return (
    <Status r={idx}>
      {(d) => {
        const p = d.plugins.find((x) => x.name === name);
        if (!p) return <NotFound what={`Plugin "${name}"`} />;
        const install = `/plugin install ${p.name}@${MARKETPLACE}`;
        const compat = p.compatibility && (typeof p.compatibility === 'string' ? p.compatibility : JSON.stringify(p.compatibility));
        return (
          <>
            <h1>{p.name} <span className="tag">v{p.version}</span></h1>
            <p>{p.description}</p>
            <dl className="meta">
              <dt>Owner</dt><dd>{p.owner || '-'}</dd>
              {compat && (<><dt>Compatibility</dt><dd>{compat}</dd></>)}
              <dt>Dependencies</dt>
              <dd>{p.dependencies.length ? p.dependencies.map((x) => <a key={x.name} className="chip" href={`#/plugin/${x.name}`}>{x.name} {x.version}</a>) : 'none'}</dd>
              {p.keywords.length > 0 && (<><dt>Keywords</dt><dd>{p.keywords.join(', ')}</dd></>)}
            </dl>
            <div className="install"><code>{install}</code><CopyButton text={install} label="Copy install" /></div>
            <h2>Components</h2>
            <ul className="list">
              {p.components.map((c) => (
                <li key={`${c.kind}:${c.name}`}>
                  <a href={`#/artifact/${encodeURIComponent(`${p.name}:${c.name}`)}`}><span className="tag">{c.kind}</span> {c.name}</a>
                </li>
              ))}
            </ul>
            {p.readme && (<><h2>README</h2><MarkdownFile path={p.readme} /></>)}
            {p.changelog && (<><h2>Changelog</h2><MarkdownFile path={p.changelog} /></>)}
          </>
        );
      }}
    </Status>
  );
}

export function ArtifactPage({ id }: { id: string }) {
  const idx = useIndex();
  return (
    <Status r={idx}>
      {(d) => {
        const a = d.artifacts.find((x) => x.id === id);
        if (!a) return <NotFound what={`Artifact "${id}"`} />;
        return (
          <>
            <h1>{a.name} <span className="tag">{a.kind}</span></h1>
            <p>{a.description}</p>
            <dl className="meta">
              <dt>Plugin</dt><dd><a href={`#/plugin/${a.plugin}`}>{a.plugin}</a></dd>
              {a.tools && (<><dt>Tools</dt><dd>{a.tools}</dd></>)}
              {a.model && (<><dt>Model</dt><dd>{a.model}</dd></>)}
            </dl>
            <MarkdownFile path={a.body} />
          </>
        );
      }}
    </Status>
  );
}

export function WhatsNew() {
  const r = useReleases();
  return (
    <>
      <h1>What's new</h1>
      <Status r={r} isEmpty={(d) => d.length === 0}>
        {(d) => (
          <ul className="list">
            {d.map((x) => (
              <li key={x.tag}>
                <a href={`#/plugin/${x.plugin}`}>{x.plugin}</a> <span className="tag">v{x.version}</span>
                <span className="muted"> {new Date(x.date).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </Status>
    </>
  );
}

export function GettingStarted() {
  const cmd = '/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace';
  return (
    <>
      <h1>Getting started</h1>
      <p>1. Add the marketplace in Claude Code:</p>
      <div className="install"><code>{cmd}</code><CopyButton text={cmd} /></div>
      <Markdown text={`2. Open a plugin page and press **Copy install**. The command looks like:\n\n\`/plugin install <name>@${MARKETPLACE}\`\n\nDependencies are installed with the plugin.`} />
    </>
  );
}

export function NotFound({ what = 'Page' }: { what?: string }) {
  useEffect(() => { document.title = 'Not found'; }, []);
  return <p className="muted">{what} not found. <a href="#/">Back to the list</a></p>;
}
