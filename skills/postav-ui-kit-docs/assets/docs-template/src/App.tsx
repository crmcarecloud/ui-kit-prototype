import { useEffect, useLayoutEffect, useState } from 'react';
import { sharedPropById } from './lib/props';
import { catalog, categories } from './lib/registry';
import { ComponentDetailPage } from './pages/ComponentDetail';
import { ComponentsPage } from './pages/Components';
import { GuidePage, guideEntries } from './pages/Guide';
import { HomePage } from './pages/Home';
import { PlaygroundPage } from './pages/Playground';
import { PropsPage } from './pages/Props';
import { SkinningPage } from './pages/Skinning';
import { TokensPage } from './pages/Tokens';

const pages = [
  { slug: '', title: 'Úvod' },
  { slug: 'komponenty', title: 'Komponenty' },
  { slug: 'props', title: 'Společné props' },
  { slug: 'tokeny', title: 'Tokeny' },
  { slug: 'skinovani', title: 'Skinování' },
  { slug: 'hriste', title: 'Hřiště' },
];

const routeNow = () => window.location.hash.replace(/^#\/?/, '');

/** Hledání bez ohledu na velikost písmen a diakritiku. */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function App() {
  const [route, setRoute] = useState(routeNow);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const [accent, setAccent] = useState('blue');

  useEffect(() => {
    const onHash = () => {
      setRoute(routeNow());
      setMenu(false);
      setQuery('');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.accent = accent;
  }, [dark, accent]);

  const entries = catalog.components.filter((entry) =>
    normalize(`${entry.name} ${entry.description} ${entry.category}`).includes(
      normalize(query),
    ),
  );

  // Trasy: stránky, `komponenty/<slug>`, `guide/<slug>`, `props/<id>`.
  const selected = catalog.components.find(
    (entry) => `komponenty/${entry.slug}` === route,
  );
  const guide = guideEntries.find((entry) => `guide/${entry.slug}` === route);
  const sharedProp = route.startsWith('props/')
    ? sharedPropById(route.slice('props/'.length))
    : undefined;
  const page = pages.find((entry) => entry.slug === (sharedProp ? 'props' : route));
  const found = Boolean(selected || guide || page);

  const title = selected?.name ?? guide?.title ?? page?.title ?? 'Stránka nenalezena';
  useEffect(() => {
    document.title = `${title} · ${catalog.name}`;
  }, [title]);

  const link = (slug: string, text: string) => (
    <a
      key={slug}
      href={`#/${slug}`}
      aria-current={(page?.slug ?? route) === slug ? 'page' : undefined}
      onClick={() => setMenu(false)}
      className="docs-a"
    >
      {text}
    </a>
  );

  return (
    <>
      <a
        className="docs-a docs-skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Přejít na obsah
      </a>

      <header className="docs-header">
        <button
          className="docs-button docs-mobile-toggle"
          aria-label="Navigace"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          ☰
        </button>
        <a className="docs-a docs-brand" href="#/">
          {catalog.name}
          <span className="docs-span">Dokumentace</span>
        </a>
        <label className="docs-label docs-search">
          <span className="docs-span docs-sr-only">Hledat komponentu</span>
          <input
            data-testid="search"
            type="search"
            placeholder="Hledat v knihovně…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="docs-input"
          />
          {query && (
            <div className="docs-div docs-search-results" data-testid="search-results">
              {entries.length ? (
                entries.map((entry) => (
                  <a
                    key={entry.slug}
                    href={`#/komponenty/${entry.slug}`}
                    onClick={() => setQuery('')}
                    className="docs-a"
                  >
                    {entry.name}
                    <small className="docs-small">{entry.category}</small>
                  </a>
                ))
              ) : (
                <p className="docs-p">Žádná komponenta nenalezena.</p>
              )}
            </div>
          )}
        </label>
        <button
          data-testid="theme-toggle"
          onClick={() => setDark(!dark)}
          aria-label={dark ? 'Světlý režim' : 'Tmavý režim'}
          className="docs-button"
        >
          {dark ? '☀ Světlý' : '☾ Tmavý'}
        </button>
      </header>

      <div className="docs-div docs-layout">
        <aside className={`docs-aside ${menu ? 'docs-open' : ''}`}>
          <nav aria-label="Dokumentace" className="docs-nav">
            {pages.map((entry) => link(entry.slug, entry.title))}
            <h2 className="docs-h2">Průvodce</h2>
            {guideEntries.map((entry) => link(`guide/${entry.slug}`, entry.title))}
            {categories.map((category) => (
              <section key={category} className="docs-section">
                <h2 className="docs-h2">{category}</h2>
                {catalog.components
                  .filter((entry) => entry.category === category)
                  .map((entry) => link(`komponenty/${entry.slug}`, entry.name))}
              </section>
            ))}
          </nav>
        </aside>

        <main id="main-content" tabIndex={-1} className="docs-main">
          <div className="docs-div docs-content">
            <p className="docs-p docs-eyebrow">
              {selected?.category ?? 'Design systém'}
            </p>
            <h1 className="docs-h1">{title}</h1>
            {catalog.sample && (
              <p className="docs-p docs-sample-note">
                Ukázkový adaptér · Před předáním napojte skutečný UI kit projektu.
              </p>
            )}

            {route === '' && <HomePage />}
            {route === 'komponenty' && <ComponentsPage entries={entries} />}
            {selected && <ComponentDetailPage entry={selected} />}
            {page?.slug === 'props' && <PropsPage focus={sharedProp?.id} />}
            {route === 'tokeny' && <TokensPage revision={`${dark}-${accent}`} />}
            {guide && <GuidePage text={guide.text} />}
            {route === 'skinovani' && (
              <SkinningPage
                accent={accent}
                onAccentChange={setAccent}
                onReset={() => {
                  setAccent('blue');
                  setDark(false);
                }}
              />
            )}
            {route === 'hriste' && <PlaygroundPage />}

            {!found && (
              <p className="docs-p">
                Odkaz neexistuje.{' '}
                <a href="#/komponenty" className="docs-a">
                  Otevřít katalog
                </a>
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
