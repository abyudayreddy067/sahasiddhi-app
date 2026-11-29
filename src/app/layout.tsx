import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SahaSiddhi (सहसिद्धि) — Two Friends. One Mission.',
  description: 'Shared life management, habit tracking, and accountability platform for two friends.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light">
      <body className={`${inter.className} bg-[#FAF8F5] text-[#2B2521] antialiased`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
