import '@/styles/globals.scss';
import '@fortawesome/fontawesome-svg-core/styles.css';

import type { Metadata, Viewport } from 'next';
import { Figtree, Gabarito } from 'next/font/google';

import Nav from '@/components/layout/nav';

const body = Figtree({
  weight: ['400', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});

const heading = Gabarito({
  weight: ['600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-heading',
});

export const metadata: Metadata = {
  title: 'Thread Stash',
  description: 'Your embroidery floss, projects and patterns in one place',
};

export const viewport: Viewport = { viewportFit: 'cover' };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' className={`${body.variable} ${heading.variable}`}>
      <body>
        <Nav />
        <main className='container page'>{children}</main>
      </body>
    </html>
  );
}
