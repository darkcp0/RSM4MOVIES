import type { Metadata } from 'next';
import { Tajawal } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';

const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '700', '800'], variable: '--font-tajawal', display: 'swap' });

export const metadata: Metadata = {
  title: 'RSM4MOVIES — أفلام ومسلسلات',
  description: 'كتالوج أفلام ومسلسلات بأسلوب نتفليكس: تقييمات، تفاصيل، وإعلانات.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body className="min-h-screen bg-ink font-sans text-white">
        <Nav />
        <main>{children}</main>
        <footer className="mt-16 border-t border-white/5 px-4 py-10 text-center text-xs text-muted">
          <p>بيانات الأفلام والمسلسلات والتقييمات والإعلانات من The Movie Database (TMDB).</p>
          <p className="mt-2 opacity-60">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </footer>
      </body>
    </html>
  );
}
