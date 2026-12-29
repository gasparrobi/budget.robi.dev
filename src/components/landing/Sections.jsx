import Link from 'next/link';
import { ROUTES } from '../../lib/colors';
import styles from './landing.module.scss';

const REPO = 'https://github.com/gasparrobi/budget.robi.dev';

const Out = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer noopener"
    className="font-semibold text-action underline underline-offset-4 hover:text-action-dark"
  >
    {children}
  </a>
);

export const Steps = () => (
  <section
    id="hogyan-mukodik"
    className="overflow-hidden scroll-mt-6 pb-4 pt-16 lg:pt-24"
  >
    <div className={styles.section}>
      <h2 className={styles.title}>A kivonattól a havi keretig</h2>
      <ol className={`${styles.steps} mt-12`}>
        <li>
          <h3 className="text-xl font-bold">Letöltöd a tranzakcióidat</h3>
          <p className="mt-2 max-w-[40ch]">
            Az <Out href="https://internetbank.otpbank.hu/">OTP InternetBankban</Out> a
            Számlatörténet menüben van a Tranzakciók letöltése gomb. Most csak az OTP
            kimutatásait ismerjük fel.
          </p>
        </li>
        <li>
          <h3 className="text-xl font-bold">Feltöltöd az xlsx fájlt</h3>
          <p className="mt-2 max-w-[40ch]">
            Nem kell regisztrálnod. Később újabb kivonatokat is hozzáadhatsz, az átfedő
            tranzakciókat egyszer számoljuk.
          </p>
        </li>
        <li>
          <h3 className="text-xl font-bold">Beállítod a kereteidet</h3>
          <p className="mt-2 max-w-[40ch]">
            Kategóriánként megadod a havi határt. A vonal mutatja, mennyi maradt még, és
            jelzi, ha közel jársz hozzá.
          </p>
        </li>
      </ol>
    </div>
  </section>
);

export const DataPromise = () => (
  <section className="bg-route-yellow py-20 lg:py-28">
    <div
      className={`${styles.section} grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end`}
    >
      <h2 className={styles.title}>A kivonatod a böngésződben marad.</h2>
      <div className="max-w-[56ch] space-y-4 text-lg">
        <p>
          A fájlt a saját géped dolgozza fel, a tranzakcióid nem kerülnek szerverre. Az
          adatokat bármikor törölheted az Adatok oldalon.
        </p>
        <p>
          Ezt ellenőrizheted is: a{' '}
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold underline underline-offset-4 hover:decoration-2"
          >
            forráskód nyilvános a GitHubon
          </a>
          .
        </p>
      </div>
    </div>
  </section>
);

const QUESTIONS = [
  [
    'Mi ez, és miért készült?',
    <p key="a">
      Személyes projekt. Eredetileg arra készült, hogy év végén át lehessen nézni az
      elmúlt egy év pénzügyeit. Ma már havi kereteket és megtakarítási célokat is
      beállíthatsz benne.
    </p>,
  ],
  [
    'Melyik bankokkal működik?',
    <p key="a">Jelenleg csak az OTP Bank xlsx formátumú kimutatásával.</p>,
  ],
  [
    'Biztonságban vannak az adataim?',
    <p key="a">
      A tranzakcióid ebben a böngészőben tárolódnak, és nem kerülnek szerverre. Aki
      használja a gépeden ezt a böngészőprofilt, láthatja őket, ezért közös gépen töröld
      az adatokat, ha végeztél.
    </p>,
  ],
  [
    'Hogyan töltöm le az OTP-s tranzakcióimat?',
    <p key="a">
      Lépj be az <Out href="https://internetbank.otpbank.hu/">OTP InternetBankba</Out>,
      nyisd meg a Számlatörténet menüpontot, majd kattints a Tranzakciók letöltése gombra.
      A dátumok megadása után letöltheted az xlsx fájlt.
    </p>,
  ],
  [
    'Miért van rossz kategóriában néhány tranzakció?',
    <p key="a">
      A kategóriákat a banki fájlból vesszük át, és az OTP nem mindig sorolja be jól a
      tételeket. A Tranzakciók oldalon átteheted őket máshová, akár egy partner összes
      tételét egyszerre.
    </p>,
  ],
  [
    'Hitelkártyám van. Mire figyeljek?',
    <p key="a">
      A hitelkártya törlesztése a bevételek és a kiadások között is megjelenhet, és ez
      eltorzítja az összegeket. A Tranzakciók oldalon a Kihagyás gombbal kiveheted ezeket
      a számításból.
    </p>,
  ],
];

export const Questions = () => (
  <section
    id="gyik"
    className={`${styles.section} grid scroll-mt-6 gap-x-16 gap-y-10 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:py-28`}
  >
    <h2 className={styles.title}>Gyakori kérdések</h2>
    <div className="divide-y-2 divide-ink border-y-2 border-ink">
      {QUESTIONS.map(([question, answer]) => (
        // The browser's own answer box is animated: it restarts on every opening.
        <details
          key={question}
          className="group motion-safe:[&[open]::details-content]:animate-reveal"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
            {question}
            <span
              aria-hidden="true"
              className="relative h-8 w-8 shrink-0 rounded-full border-[3px] border-ink bg-white before:absolute before:inset-x-[6px] before:top-1/2 before:h-[3px] before:-translate-y-1/2 before:bg-ink after:absolute after:inset-y-[6px] after:left-1/2 after:w-[3px] after:-translate-x-1/2 after:bg-ink after:transition-transform after:duration-200 group-open:after:scale-y-0"
            />
          </summary>
          <div className="max-w-[65ch] pb-6 leading-relaxed">{answer}</div>
        </details>
      ))}
    </div>
  </section>
);

export const Close = () => (
  <>
    <section className="pt-4">
      <div className={styles.bundle} aria-hidden="true">
        {[...ROUTES].reverse().map((color) => (
          <span key={color} style={{ background: color }} />
        ))}
      </div>
      <div
        className={`${styles.section} flex flex-wrap items-center justify-between gap-x-12 gap-y-8 py-16 lg:py-24`}
      >
        <h2 className={styles.title}>Nézd meg, hova megy a pénzed.</h2>
        <Link
          href="/app#adatok"
          className="inline-flex min-h-[60px] items-center rounded-lg bg-action px-8 text-lg font-semibold text-white transition-colors hover:bg-action-dark"
        >
          Kivonat feltöltése
        </Link>
      </div>
    </section>
    <footer
      className={`${styles.section} flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line py-8 text-sm font-semibold`}
    >
      <p className="mr-auto text-xl font-bold">Budget</p>
      {[
        ['GitHub', REPO],
        ['Twitter', 'https://twitter.com/gasparrobi'],
        ['Buy me a coffee', 'https://www.buymeacoffee.com/robertgaspar'],
      ].map(([name, href]) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="py-2 underline-offset-4 hover:underline"
        >
          {name}
        </a>
      ))}
    </footer>
  </>
);
