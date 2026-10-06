import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-0W56M0GXWS';
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || '';
const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://8d-premiumaudio.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Premium Audio | Studio 3D Psychoacoustic Spatial Audio Engine',
  description:
    'Transform standard audio into ultra-immersive 8D psychoacoustic spatial masters with real-time HRTF panning, 40 acoustic presets, sub-bass beat detection, and studio 320kbps HD export.',
  keywords: [
    '8D Audio',
    '8D Audio Converter',
    '3D Spatial Audio',
    'HRTF Audio Engine',
    'Psychoacoustic Converter',
    'Beat Reactive Audio',
    'Binaural Sound',
    'Audio Spatializer',
    'Free 8D Music Maker',
    '320kbps 8D MP3',
    'Lossless 8D WAV',
  ],
  authors: [{ name: 'codewithdevesh', url: 'https://github.com/codewithdevesh7' }],
  creator: 'codewithdevesh',
  publisher: 'codewithdevesh',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: GSC_VERIFICATION || '8d-premium-audio-gsc-verification',
  },
  openGraph: {
    title: '8D Premium Audio - Studio Grade 3D Spatial Engine',
    description:
      'Experience studio-grade 8D audio processing with 40 psychoacoustic and beat-reactive presets, real-time 3D cranial canvas, and lossless export.',
    url: SITE_URL,
    siteName: '8D Premium Audio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '8D Premium Audio Engine',
    description:
      'Transform stereo music into 360° 8D psychoacoustic spatial masterworks directly in your browser.',
    creator: '@codewithdevesh',
  },
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=3', sizes: 'any' },
      { url: '/icon.svg?v=3', type: 'image/svg+xml' },
      { url: '/icon.png?v=3', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico?v=3'],
    apple: [{ url: '/apple-touch-icon.png?v=3', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#030103',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// JSON-LD Structured Data Schema for Search Engines
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: '8D Premium Audio Spatial Engine',
  url: SITE_URL,
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'All',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  description:
    'Browser-based 8D psychoacoustic spatial audio conversion engine with HRTF binaural processing, 40 presets, and studio HD export.',
  featureList: [
    'Real-time HRTF 3D spatial panner',
    '40 psychoacoustic and beat-reactive presets',
    'Interactive 3D cranial coordinate canvas',
    'Digital headroom limiter for zero clipping',
    '320kbps MP3 and Lossless WAV export',
  ],
  author: {
    '@type': 'Person',
    name: 'codewithdevesh',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Favicon & Touch Icons */}
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="icon" href="/icon.svg?v=3" type="image/svg+xml" />
        <link rel="icon" href="/icon.png?v=3" type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" sizes="180x180" />

        {/* Structured Data for Google Rich Snippets */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Monetization Ad Network Script (Zone: 11969358) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(s){s.dataset.zone='11969358',s.src='https://al5sm.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))`,
          }}
        />

        {/* Google AdSense Script Integration */}
        {ADSENSE_CLIENT_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}

        {/* Google Analytics 4 (GA4) */}
        {GA_ID && (
          <>
            <Script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
