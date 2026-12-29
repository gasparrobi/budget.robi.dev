import { Head, Html, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="hu">
      <Head>
        <link
          rel="preload"
          href="/fonts/encode-sans-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
