import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '8D Premium Audio | 3D Psychoacoustic Spatial Audio Engine',
  description:
    'Transform stereo audio into ultra-immersive 8D psychoacoustic spatial master with real-time HRTF panning, 40 presets, beat detection, and studio HD export.',
  keywords: [
    '8D Audio',
    '3D Audio',
    'Spatial Audio',
    'HRTF',
    'Psychoacoustic',
    'Beat Reactive',
    '8D Music Converter',
    'Binaural Audio',
  ],
  authors: [{ name: 'codewithdevesh' }],
  creator: 'codewithdevesh',
  openGraph: {
    title: '8D Premium Audio - Studio Grade Spatial Engine',
    description:
      'Transform any audio into high definition 8D spatial audio with 40 psychoacoustic and beat-reactive presets.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#030103',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
