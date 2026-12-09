export function HomePage() {
  return (
    <>
      <p className="docs-p docs-lead">
        Jedno místo pro komponenty, jejich chování a pravidla použití.
      </p>
      <div className="docs-div docs-intro-grid">
        <a className="docs-a docs-card" href="#/komponenty">
          <strong className="docs-strong">Procházet komponenty →</strong>
          <p className="docs-p">Živé ukázky, kód a přesné props.</p>
        </a>
        <a className="docs-a docs-card" href="#/tokeny">
          <strong className="docs-strong">Prozkoumat tokeny →</strong>
          <p className="docs-p">Barvy, typografie a vzhled ze stejného zdroje.</p>
        </a>
      </div>
      <h2 className="docs-h2">Od náhledu k použití</h2>
      <p className="docs-p">
        Vyberte komponentu, upravte její props a zkopírujte odpovídající kód.
        Navigace a katalog se skládají ze společných metadat.
      </p>
    </>
  );
}
