import Head from 'next/head';
import DemoYear from '../components/landing/DemoYear';
import Hero from '../components/landing/Hero';
import { Close, DataPromise, Questions, Steps } from '../components/landing/Sections';

const TITLE = 'Budget: kövesd végig a pénzed';
const DESCRIPTION =
  'Töltsd fel az OTP-s tranzakcióidat, nézd meg, mire költesz, és állíts be havi keretet. Az adataid a böngésződben maradnak.';
const URL = 'https://budget.robi.dev';
const IMAGE = `${URL}/og-image.jpg`;

export default function Home() {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="hu_HU" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={IMAGE} />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        <Hero />
        <Steps />
        <DemoYear />
        <DataPromise />
        <Questions />
      </main>
      <Close />
    </>
  );
}
