import Link from 'next/link';
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ChartPieIcon,
} from '@heroicons/react/24/outline';

const REPO = 'https://github.com/gasparrobi/budget.robi.dev';

const Out = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer noopener"
    className="underline underline-offset-4 hover:decoration-2"
  >
    {children}
  </a>
);

// The second line steps back, as on every heading of the site.
const Title = ({ first, second, className }) => (
  <h2
    className={`text-[clamp(34px,4.6vw,64px)] leading-[1.06] tracking-[-0.025em] ${className}`}
  >
    {first} <span className="block font-extralight opacity-60">{second}</span>
  </h2>
);

const STEPS = [
  [
    ArrowDownTrayIcon,
    'Letöltöd a tranzakcióidat',
    <>
      Az <Out href="https://internetbank.otpbank.hu/">OTP InternetBankban</Out> a
      Számlatörténet menüben van a Tranzakciók letöltése gomb. Most csak az OTP
      kimutatásait ismerjük fel.
    </>,
  ],
  [
    ArrowUpTrayIcon,
    'Feltöltöd az xlsx fájlt',
    'Nem kell regisztrálnod. Később újabb kivonatokat is hozzáadhatsz, az átfedő tranzakciókat egyszer számoljuk.',
  ],
  [
    ChartPieIcon,
    'Beállítod a kereteidet',
    'Kategóriánként megadod a havi határt. Látod, mennyi maradt még, és jelezzük, ha közel jársz hozzá.',
  ],
];

export const Steps = () => (
  <section id="hogyan-mukodik" className="wrap scroll-mt-6 pt-24 lg:pt-36">
    <Title first="A kivonattól" second="a havi keretig" />
    <ol className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-3">
      {STEPS.map(([Icon, name, text]) => (
        <li key={name} className="glass rounded-panel p-6 lg:p-7">
          <span className="disc h-14 w-14" aria-hidden="true">
            <Icon className="h-6 w-6 text-indigo" strokeWidth={1.4} />
          </span>
          <h3 className="mt-8 text-2xl font-light lg:mt-14">{name}</h3>
          <p className="mt-2 leading-relaxed text-ink/80">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);

export const DataPromise = () => (
  <section className="wrap pt-4">
    <div className="grid gap-x-16 gap-y-8 rounded-[40px] bg-black px-6 py-14 text-white sm:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:p-16">
      <Title first="A kivonatod" second="a böngésződben marad." />
      <div className="max-w-[56ch] space-y-4 text-lg font-light leading-relaxed">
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
            className="underline underline-offset-4 hover:decoration-2 focus-visible:outline-white"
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
    className="wrap grid scroll-mt-6 gap-x-16 gap-y-10 pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:pt-36"
  >
    <Title first="Gyakori" second="kérdések" />
    <div className="space-y-3">
      {QUESTIONS.map(([question, answer]) => (
        // The browser's own answer box is animated: it restarts on every opening.
        <details
          key={question}
          className="glass group rounded-panel motion-safe:[&[open]::details-content]:animate-reveal"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-panel py-4 pl-6 pr-4 text-lg [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden="true" className="disc">
              <span className="relative h-4 w-4 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ink after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-ink after:transition-transform after:duration-200 group-open:after:scale-y-0" />
            </span>
          </summary>
          <div className="max-w-[65ch] px-6 pb-6 leading-relaxed text-ink/80">
            {answer}
          </div>
        </details>
      ))}
    </div>
  </section>
);

export const Close = () => (
  <div className="wrap pb-6 pt-24 lg:pt-36">
    <section className="screen flex flex-wrap items-end justify-between gap-x-12 gap-y-8 rounded-[40px] border-2 border-white/60 px-6 py-14 sm:px-10 lg:p-16">
      <Title first="Nézd meg," second="hova megy a pénzed." />
      <Link
        href="/app#adatok"
        className="inline-flex min-h-[60px] items-center rounded-full bg-black px-9 text-lg text-white transition-colors hover:bg-ink/80"
      >
        Kivonat feltöltése
      </Link>
    </section>
    <footer className="flex flex-wrap items-center gap-x-6 gap-y-3 px-2 pt-8">
      <p className="mr-auto text-2xl">Budget</p>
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
  </div>
);
