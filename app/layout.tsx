import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Ethics Decision Simulator',
  description: 'Make decisions in realistic corporate dilemmas and see outcomes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-white dark:bg-neutral-950 text-black dark:text-white`}
      >
        <div className='max-w-5xl mx-auto'>
          {/* header */}
          {/* @ts-expect-error Server/Client boundary handled in component */}
          <div className='sticky top-0 z-10 bg-white/80 dark:bg-neutral-950/80 backdrop-blur'>
            {/* import deferred in page to avoid TS err here */}
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}
