import type { Plugin } from '../types';

export function PluginCard({ p }: { p: Plugin }) {
  const skills = p.components.filter((c) => c.kind === 'skill').length;
  const agents = p.components.length - skills;
  return (
    <a className="card" href={`#/plugin/${p.name}`}>
      <h3>{p.name} <span className="tag">v{p.version}</span></h3>
      <p>{p.description}</p>
      <p className="muted small">{skills} skills, {agents} agents{p.dependencies.length ? `, ${p.dependencies.length} dependencies` : ''}</p>
    </a>
  );
}
