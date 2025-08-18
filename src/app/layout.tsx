import '@/styles/globals.scss';

import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';

import BootstrapClient from '@/lib/bootstrap-client';

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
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
    <html lang='en' className={roboto.variable}>
      <body>
        <div className='container'>{children}</div>
        <BootstrapClient />
      </body>
    </html>
  );
}
