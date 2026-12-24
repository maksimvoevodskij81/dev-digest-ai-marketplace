import { useEffect, useState } from 'react';
import { ArtifactPage, GettingStarted, Home, NotFound, PluginPage, Search, WhatsNew } from './pages';

function useHash() {
  const [h, setH] = useState(location.hash || '#/');
  useEffect(() => {
    const on = () => { setH(location.hash || '#/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return h;
}

export default function App() {
  const hash = useHash();
  const [path, query = ''] = hash.slice(1).split('?');
  const seg = path.split('/').filter(Boolean);
  const arg = seg[1] ? decodeURIComponent(seg[1]) : '';
  let page;
  if (seg.length === 0) page = <Home />;
  else if (seg[0] === 'search') page = <Search q={new URLSearchParams(query).get('q') ?? ''} />;
  else if (seg[0] === 'plugin' && arg) page = <PluginPage name={arg} />;
  else if (seg[0] === 'artifact' && arg) page = <ArtifactPage id={arg} />;
  else if (seg[0] === 'whats-new') page = <WhatsNew />;
  else if (seg[0] === 'getting-started') page = <GettingStarted />;
  else page = <NotFound />;
  return (
    <>
      <header>
        <a className="brand" href="#/">dev-digest marketplace</a>
        <nav>
          <a href="#/search">Search</a>
          <a href="#/whats-new">What's new</a>
          <a href="#/getting-started">Getting started</a>
        </nav>
      </header>
      <main>{page}</main>
    </>
  );
}
