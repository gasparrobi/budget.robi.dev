import Link from 'next/link';
import { useEffect, useState } from 'react';
import { load } from '../../lib/storage';
import Previews from './Previews';

export default function Hero() {
  const [hasData, setHasData] = useState(false);
  useEffect(() => setHasData(Boolean(load())), []);

  return (
    <div className="wrap">
      <header className="flex items-center gap-8 pt-6">
        <Link href="/" className="mr-auto rounded text-[28px] leading-none">
          Budget
        </Link>
        <nav aria-label="Oldal" className="hidden gap-8 sm:flex">
          <a href="#hogyan-mukodik" className="py-2 underline-offset-4 hover:underline">
            Hogyan működik
          </a>
          <a href="#gyik" className="py-2 underline-offset-4 hover:underline">
            GYIK
          </a>
        </nav>
        <Link
          href="/app"
          className="inline-flex min-h-[48px] items-center rounded-full bg-white/60 px-6 transition-colors hover:bg-white"
        >
          {hasData ? 'Saját adataim' : 'Megnyitom'}
        </Link>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7 pb-12 pt-14 lg:pb-14 lg:pt-20">
        <h1 className="text-[clamp(46px,7.2vw,104px)] leading-[1.02] tracking-[-0.03em]">
          Kövesd végig
          <span className="block font-extralight text-ink/60">a pénzed.</span>
        </h1>
        <div className="max-w-[430px] lg:pb-3">
          <p className="text-xl font-light leading-snug [text-wrap:balance]">
            Töltsd fel a banki kivonatod, és állíts be havi keretet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/app#adatok"
              className="inline-flex min-h-[56px] items-center rounded-full bg-black px-7 text-lg text-white transition-colors hover:bg-ink/80"
            >
              Kivonat feltöltése
            </Link>
            <Link
              href="/app?demo"
              className="inline-flex min-h-[56px] items-center rounded-full bg-white/60 px-7 text-lg transition-colors hover:bg-white"
            >
              Megnézem a demót
            </Link>
          </div>
        </div>
      </div>

      <Previews />
    </div>
  );
}
