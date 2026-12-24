export type Component = { kind: 'skill' | 'agent'; name: string };
export type Dependency = { name: string; version: string };
export type Plugin = {
  name: string; version: string; description: string; owner: string;
  dependencies: Dependency[]; keywords: string[]; compatibility: string | Record<string, unknown> | null;
  components: Component[]; readme: string | null; changelog: string | null;
};
export type Artifact = {
  id: string; kind: 'skill' | 'agent'; plugin: string; name: string;
  description: string; tools: string; model: string; body: string;
};
export type Index = { marketplace: string; plugins: Plugin[]; artifacts: Artifact[] };
export type Release = { plugin: string; version: string; tag: string; date: string };
export type Stats = { plugins: number; skills: number; agents: number; artifacts: number; releases: number };
