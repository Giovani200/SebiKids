import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SebiGuide from '@/components/SebiGuide';
import Notification from '@/components/Notification';
import LanguageProvider from '@/components/LanguageProvider';
import { SerwistProvider } from '@serwist/turbopack/react';
import { cookies } from 'next/headers';
import { LANGUAGE_COOKIE, resolveLanguage } from '@/i18n/languages';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sebi - Jeux éducatifs pour enfants',
  description: 'Plateforme de jeux éducatifs pour enfants',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const language = resolveLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value);

  return (
    <html lang={language}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Sebi - Jeux éducatifs pour enfants" />
        <link rel="apple-touch-icon" href="/images/apple-icon.png" />
      </head>
      <body className="min-h-screen bg-[#fdf2dd]">
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === 'development'}>
          <LanguageProvider language={language}>
            <Nav />
            {children}
            <SebiGuide />
            <Footer />
            <Notification />
          </LanguageProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}