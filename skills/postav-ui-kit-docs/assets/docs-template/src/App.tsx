import { useEffect, useLayoutEffect, useState } from 'react';
import { catalog, demoCode, initialValues, renderDemo, type Entry, type Values } from './registry';
const guides = import.meta.glob('../guide/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const guideEntries = Object.entries(guides).map(([path, text]) => ({ slug: path.split('/').pop()!.replace(/\.md$/, ''), text, title: text.match(/^#\s+(.+)/m)?.[1] ?? path }));
const pages = [{ slug: '', title: 'Úvod' }, { slug: 'komponenty', title: 'Komponenty' }, { slug: 'tokeny', title: 'Tokeny' }, { slug: 'skinovani', title: 'Skinování' }, { slug: 'hriste', title: 'Hřiště' }];
function routeNow() { return window.location.hash.replace(/^#\/?/, ''); }
function Code({ value }: {
    value: string;
}) {
    const [notice, setNotice] = useState('');
    async function copy() { try {
        await navigator.clipboard.writeText(value);
        setNotice('Zkopírováno');
    }
    catch {
        setNotice('Kopírování není dostupné. Označte kód a zkopírujte jej ručně.');
    } }
    return <div className="docs-div docs-code-panel"><button onClick={copy} className="docs-button">Kopírovat</button><pre className="docs-pre"><code className="docs-code">{value}</code></pre><span role="status" className="docs-span">{notice}</span></div>;
}
export function Controls({ entry, values, change }: { entry: Entry; values: Values; change: (v: Values) => void }) {
    return <div className="docs-div docs-controls">{entry.props.map(prop => {
        const present = Object.hasOwn(values, prop.name);
        const optional = !prop.required;
        const set = (value: string | boolean) => change({ ...values, [prop.name]: value });
        return <div className="docs-div docs-prop-control" key={prop.name}>
            {optional && <label className="docs-label docs-optional-toggle"><input className="docs-input" type="checkbox" data-testid={`enable-${prop.name}`} checked={present} onChange={event => {
                if (event.target.checked) set(prop.initial ?? prop.default ?? prop.options?.[0] ?? (prop.type === 'boolean' ? false : ''));
                else { const next = { ...values }; delete next[prop.name]; change(next); }
            }} />Předat {prop.name}</label>}
            <label className={`docs-label ${prop.type === 'boolean' ? 'docs-checkbox-label' : ''}`}><span className="docs-span">{prop.name}</span>{prop.type === 'boolean' ? <input className="docs-input" data-testid={`prop-${prop.name}`} type="checkbox" disabled={!present} checked={Boolean(values[prop.name])} onChange={event => set(event.target.checked)} /> : prop.options ? <select className="docs-select" data-testid={`prop-${prop.name}`} disabled={!present} value={String(values[prop.name] ?? '')} onChange={event => set(event.target.value)}>{!present && <option value="">Nepředáno</option>}{prop.options.map(value => <option className="docs-option" key={value}>{value}</option>)}</select> : <input className="docs-input" data-testid={`prop-${prop.name}`} disabled={optional && !present} placeholder={!present ? 'Nepředáno' : undefined} value={String(values[prop.name] ?? '')} onChange={event => set(event.target.value)} />}</label>
        </div>;
    })}</div>;
}
function Api({ entry }: {
    entry: Entry;
}) {
    return <><div className="docs-div docs-table-scroll"><table className="docs-table"><thead className="docs-thead"><tr className="docs-tr"><th className="docs-th">Prop</th><th className="docs-th">Typ / hodnoty</th><th className="docs-th">Výchozí</th><th className="docs-th">Popis</th></tr></thead><tbody className="docs-tbody">{entry.props.map(p => <tr key={p.name} className="docs-tr"><td className="docs-td"><code className="docs-code">{p.name}</code>{p.required && <small className="docs-small"> povinné</small>}</td><td className="docs-td"><code className="docs-code">{p.options?.join(' | ') ?? p.type}</code></td><td className="docs-td"><code className="docs-code">{p.default === null ? '—' : String(p.default)}</code></td><td className="docs-td">{p.description}</td></tr>)}</tbody></table></div><h3 className="docs-h3">Stavy</h3><p className="docs-p">{entry.states.join(' · ')}</p><h3 className="docs-h3">Události a nativní props</h3><p className="docs-p">{entry.events}</p></>;
}
function Demo({ entry, playground = false }: {
    entry: Entry;
    playground?: boolean;
}) {
    const [values, setValues] = useState(() => initialValues(entry));
    const [tab, setTab] = useState('Náhled');
    return <><div className="docs-div docs-tabs" aria-label="Zobrazení komponenty">{['Náhled', 'Kód', 'Použití', 'API'].map(name => <button data-testid={`tab-${name}`} className={"docs-button " + (tab === name ? 'docs-active' : '')} key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}</div>{tab === 'Náhled' && <><Controls entry={entry} values={values} change={setValues}/><div className="docs-div docs-demo" data-testid="live-demo">{renderDemo(entry, values)}</div><button className="docs-button docs-text-button" onClick={() => setValues(initialValues(entry))}>Obnovit props</button>{playground && <Code value={demoCode(entry, values)}/>}</>}{tab === 'Kód' && <Code value={demoCode(entry, values)}/>}{tab === 'Použití' && <><p className="docs-p">{entry.usage}</p><Code value={demoCode(entry, initialValues(entry))}/></>}{tab === 'API' && <Api entry={entry}/>}</>;
}
function TokenPage({ revision }: {
    revision: string;
}) {
    const [values, setValues] = useState<Record<string, string>>({});
    useEffect(() => { const computed = getComputedStyle(document.documentElement); setValues(Object.fromEntries(catalog.tokens.map(t => [t.name, computed.getPropertyValue(t.name).trim()]))); }, [revision]);
    return <><p className="docs-p">Hodnoty pocházejí z aktivního CSS tématu, nikoli z kopie palety v dokumentaci.</p><div className="docs-div docs-token-grid">{catalog.tokens.map(token => <div className="docs-div docs-token" key={token.name}>{token.type === 'color' ? <div className="docs-div docs-swatch" style={{ background: `var(${token.name})` }}/> : <div className="docs-div docs-token-preview" style={{ borderRadius: token.type === 'radius' ? `var(${token.name})` : undefined, boxShadow: token.type === 'shadow' ? `var(${token.name})` : undefined, fontFamily: token.type === 'font' ? `var(${token.name})` : undefined }}>{token.type === 'font' ? 'Aa · Abeceda' : token.label}</div>}<strong className="docs-strong">{token.label}</strong><code className="docs-code">{token.name}</code><small data-testid={`token-${token.name.slice(2)}`} className="docs-small">{values[token.name]}</small></div>)}</div></>;
}
// Bez raw HTML: malý renderer bezpečně zobrazí nadpisy, seznamy, odstavce a code fences.
function Markdown({ text }: {
    text: string;
}) {
    const blocks = text.split(/(```[\s\S]*?```)/g);
    return <div className="docs-div docs-markdown">{blocks.map((block, b) => block.startsWith('```') ? <Code key={b} value={block.replace(/^```[^\n]*\n?/, '').replace(/```$/, '').trim()}/> : block.split(/\n\s*\n/).filter(Boolean).map((paragraph, i) => { const heading = paragraph.match(/^(#{1,3})\s+(.+)$/); if (heading) {
        const id = `section-${b}-${i}`;
        return heading[1].length === 1 ? <h2 key={id} id={id} className="docs-h2">{heading[2]}</h2> : <h3 key={id} id={id} className="docs-h3">{heading[2]}</h3>;
    } if (paragraph.split('\n').every(line => line.startsWith('- ')))
        return <ul key={`${b}-${i}`} className="docs-ul">{paragraph.split('\n').map((line, n) => <li key={n} className="docs-li">{line.slice(2)}</li>)}</ul>; return <p key={`${b}-${i}`} className="docs-p">{paragraph}</p>; }))}</div>;
}
export function App() {
    const [route, setRoute] = useState(routeNow);
    const [query, setQuery] = useState('');
    const [menu, setMenu] = useState(false);
    const [dark, setDark] = useState(false);
    const [accent, setAccent] = useState('blue');
    useEffect(() => { const onHash = () => { setRoute(routeNow()); setMenu(false); setQuery(''); window.scrollTo(0, 0); }; window.addEventListener('hashchange', onHash); return () => window.removeEventListener('hashchange', onHash); }, []);
    useLayoutEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.documentElement.dataset.accent = accent; }, [dark, accent]);
    const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const entries = catalog.components.filter(e => normalize(`${e.name} ${e.description} ${e.category}`).includes(normalize(query)));
    const selected = catalog.components.find(e => `komponenty/${e.slug}` === route);
    const guide = guideEntries.find(g => `guide/${g.slug}` === route);
    const title = selected?.name ?? guide?.title ?? pages.find(p => p.slug === route)?.title ?? 'Stránka nenalezena';
    useEffect(() => { document.title = `${title} · ${catalog.name}`; }, [title]);
    const link = (slug: string, text: string) => <a key={slug} href={`#/${slug}`} aria-current={route === slug ? 'page' : undefined} onClick={() => setMenu(false)} className="docs-a">{text}</a>;
    return <><a className="docs-a docs-skip-link" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>Přejít na obsah</a><header className="docs-header"><button className="docs-button docs-mobile-toggle" aria-label="Navigace" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button><a className="docs-a docs-brand" href="#/">{catalog.name}<span className="docs-span">Dokumentace</span></a><label className="docs-label docs-search"><span className="docs-span docs-sr-only">Hledat komponentu</span><input data-testid="docs-search" type="docs-search" placeholder="Hledat v knihovně…" value={query} onChange={e => setQuery(e.target.value)} className="docs-input"/>{query && <div className="docs-div docs-search-results">{entries.length ? entries.map(e => <a key={e.slug} href={`#/komponenty/${e.slug}`} onClick={() => setQuery('')} className="docs-a">{e.name}<small className="docs-small">{e.category}</small></a>) : <p className="docs-p">Žádná komponenta nenalezena.</p>}</div>}</label><button data-testid="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Světlý režim' : 'Tmavý režim'} className="docs-button">{dark ? '☀ Světlý' : '☾ Tmavý'}</button></header><div className="docs-div docs-layout"><aside className={"docs-aside " + (menu ? 'docs-open' : '')}><nav aria-label="Dokumentace" className="docs-nav">{pages.map(p => link(p.slug, p.title))}<h2 className="docs-h2">Průvodce</h2>{guideEntries.map(g => link(`guide/${g.slug}`, g.title))}{Array.from(new Set(catalog.components.map(e => e.category))).map(category => <section key={category} className="docs-section"><h2 className="docs-h2">{category}</h2>{catalog.components.filter(e => e.category === category).map(e => link(`komponenty/${e.slug}`, e.name))}</section>)}</nav></aside><main id="main-content" tabIndex={-1} className="docs-main"><div className="docs-div docs-content"><p className="docs-p docs-eyebrow">{selected?.category ?? 'Design systém'}</p><h1 className="docs-h1">{title}</h1>{catalog.sample && <p className="docs-p docs-sample-note">Ukázkový adaptér · Před předáním napojte skutečný UI kit projektu.</p>}{route === '' && <><p className="docs-p docs-lead">Jedno místo pro komponenty, jejich chování a pravidla použití.</p><div className="docs-div docs-intro-grid"><a className="docs-a docs-card" href="#/komponenty"><strong className="docs-strong">Procházet komponenty →</strong><p className="docs-p">Živé ukázky, kód a přesné API.</p></a><a className="docs-a docs-card" href="#/tokeny"><strong className="docs-strong">Prozkoumat tokeny →</strong><p className="docs-p">Barvy, typografie a vzhled ze stejného zdroje.</p></a></div><h2 className="docs-h2">Od náhledu k použití</h2><p className="docs-p">Vyberte komponentu, upravte její props a zkopírujte odpovídající kód. Navigace a katalog se skládají ze společných metadat.</p></>}{route === 'komponenty' && <><p className="docs-p docs-lead">{catalog.components.length} komponent · živé ukázky a dokumentace</p>{Array.from(new Set(entries.map(e => e.category))).map(category => <section key={category} className="docs-section"><h2 className="docs-h2">{category}</h2><div className="docs-div docs-component-grid">{entries.filter(e => e.category === category).map(e => <a className="docs-a docs-card" href={`#/komponenty/${e.slug}`} key={e.slug}><strong className="docs-strong">{e.name} →</strong><p className="docs-p">{e.description}</p></a>)}</div></section>)}</>}{selected && <><p className="docs-p docs-lead">{selected.description}</p><Demo key={selected.slug} entry={selected}/><p className="docs-p docs-source">Zdroj: <code className="docs-code">{selected.source}</code></p></>}{route === 'tokeny' && <TokenPage revision={`${dark}-${accent}`}/>}{guide && <Markdown text={guide.text}/>}{route === 'hriste' && <><p className="docs-p docs-lead">Změňte props. Ukázka i kód vycházejí ze stejných hodnot.</p>{catalog.components.map(e => <section className="docs-section docs-playground-section" key={e.slug}><h2 className="docs-h2">{e.name}</h2><Demo entry={e} playground/></section>)}</>}{route === 'skinovani' && <><p className="docs-p docs-lead">Vzhled mění tokeny. API komponent zůstává stejné.</p><label className="docs-label docs-skin-control">Experimentální akcent<select data-testid="accent-select" value={accent} onChange={e => setAccent(e.target.value)} className="docs-select"><option value="blue" className="docs-option">Modrá</option><option value="green" className="docs-option">Zelená</option><option value="purple" className="docs-option">Fialová</option></select></label><button onClick={() => { setAccent('blue'); setDark(false); }} className="docs-button">Obnovit vzhled</button><div className="docs-div docs-demo">{renderDemo(catalog.components[0], initialValues(catalog.components[0]))}</div><p className="docs-p">Změna je dočasná a nepřepisuje soubor tématu. Skutečný projekt zde nabídne své podporované skiny. Přepínač světlého a tmavého vzhledu je globální, zahrnuje i portály.</p><Code value={'/* src/theme.css — jeden zdroj tématu */\n:root { --primary: #315fe9; }\n:root[data-theme="dark"] { --background: #141821; }'}/></>}{!selected && !guide && !pages.some(p => p.slug === route) && <p className="docs-p">Odkaz neexistuje. <a href="#/komponenty" className="docs-a">Otevřít katalog</a></p>}</div></main></div></>;
}
