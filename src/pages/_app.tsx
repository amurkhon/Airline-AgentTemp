import '@fontsource-variable/onest';
import '@fontsource-variable/martian-mono';
import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>QanotSharq Airlines — AI Assistant</title>
        <meta name="description" content="AI-powered customer service for QanotSharq Airlines. Search flights, check bookings, and get help in multiple languages." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#e8ebef" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        {/* Raise v when the icons change: browsers cache them for a long time */}
        <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
        <link rel="icon" href="/icon.svg?v=2" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
