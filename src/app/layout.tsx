import '@/styles/globals.scss';
import '@fortawesome/fontawesome-svg-core/styles.css';

import type { Metadata } from 'next';
import { Fredoka, Nunito } from 'next/font/google';

import Nav from '@/components/layout/nav';
import BootstrapClient from '@/lib/bootstrap-client';

const nunito = Nunito({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});

const fredoka = Fredoka({
  weight: ['500', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fredoka',
});

export const metadata: Metadata = {
  title: 'Thread Stash',
  description: 'Control your stash of embroidery floss',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' className={`${nunito.variable} ${fredoka.variable}`}>
      <body>
        <Nav />
        {children}
        <BootstrapClient />
      </body>
    </html>
  );
}
