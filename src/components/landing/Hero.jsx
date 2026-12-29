import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DEMO_EXAMPLES, DEMO_INCOME, DEMO_LIMITS } from '../../lib/demo';
import { formatFt } from '../../lib/format';
import { load } from '../../lib/storage';
import Routes, { followProps } from './Routes';
import styles from './landing.module.scss';

export default function Hero() {
  const [hasData, setHasData] = useState(false);
  const [followed, setFollowed] = useState(null);
  useEffect(() => setHasData(Boolean(load())), []);

  return (
    <div className={styles.hero}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>
          Budget
        </Link>
        <nav aria-label="Oldal" className={styles.nav}>
          <a href="#hogyan-mukodik">Hogyan működik</a>
          <a href="#gyik">GYIK</a>
        </nav>
        <Link href="/app" className={styles.open}>
          {hasData ? 'Saját adataim' : 'Megnyitom'}
        </Link>
      </header>

      <div className={styles.intro}>
        <h1>
          Kövesd végig <br />a pénzed.
        </h1>
        <p>Töltsd fel a banki kivonatod, és állíts be havi keretet.</p>
        <div className={styles.actions}>
          <Link href="/app#adatok" className={styles.upload}>
            Kivonat feltöltése
          </Link>
          <Link href="/app?demo" className={styles.demo}>
            Megnézem a demót
          </Link>
        </div>
      </div>

      <section className={styles.map} aria-labelledby="keretek-cim">
        <p className={styles.demoLabel}>Demó adatok</p>
        {['wide', 'middle', 'tall'].map((size) => (
          <Routes key={size} size={size} followed={followed} onFollow={setFollowed} />
        ))}
        <p className={styles.income}>
          <span aria-hidden="true" />
          Bevétel {formatFt(DEMO_INCOME)}
        </p>
        <h2 id="keretek-cim">Havi keretek</h2>
        <ul className={styles.limits}>
          {Object.entries(DEMO_LIMITS).map(([name, amount], index) => (
            <li key={name} {...followProps(index, followed, setFollowed)}>
              <button
                type="button"
                aria-pressed={followed === index}
                onFocus={(event) =>
                  event.currentTarget.matches(':focus-visible') && setFollowed(index)
                }
                onBlur={() => setFollowed(null)}
              >
                <span>{name}</span> <span>{formatFt(amount)}</span>
              </button>
              <span className="sr-only">
                Például:{' '}
                {DEMO_EXAMPLES[name]
                  .map(([partner, cost]) => `${partner} ${formatFt(cost)}`)
                  .join(', ')}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
