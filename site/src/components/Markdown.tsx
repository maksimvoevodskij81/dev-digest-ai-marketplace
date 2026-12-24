import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { fetchText, useAsync } from '../data';
import { Status } from './Status';

// Markdown is ALWAYS sanitized before it is injected.
export const renderMarkdown = (md: string) => DOMPurify.sanitize(marked.parse(md, { async: false }) as string);

export function Markdown({ text }: { text: string }) {
  return <div className="md" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />;
}

export function MarkdownFile({ path }: { path: string }) {
  const r = useAsync(() => fetchText(path), [path]);
  return <Status r={r}>{(t) => <Markdown text={t} />}</Status>;
}
