import Script from 'next/script';
import '../styles/globals.scss';

export default function App({ Component, pageProps }) {
  return (
    <>
      {process.env.STATS_URL && (
        <Script
          data-website-id={process.env.STATS_WEBSITE_ID}
          src={process.env.STATS_URL}
        />
      )}
      <Component {...pageProps} />
    </>
  );
}
