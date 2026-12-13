import type { Metadata } from 'next';
import { Tajawal } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import BootOK from '@/components/BootOK';

const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '700', '800'], variable: '--font-tajawal', display: 'swap' });

export const metadata: Metadata = {
  title: 'RSM4MOVIES — أفلام ومسلسلات',
  description: 'كتالوج أفلام ومسلسلات بأسلوب نتفليكس: تقييمات، تفاصيل، وإعلانات.',
};

const bootScript = [
  '(function(){',
  '  window.__RSM_MOUNTED = false;',
  '  function show(msg){',
  '    if (window.__RSM_MOUNTED) return;',
  '    var el = document.getElementById("rsm-boot-error");',
  '    if (!el) return;',
  '    if (msg) { var m = document.getElementById("rsm-boot-msg"); if (m) m.textContent = msg; }',
  '    el.style.display = "grid";',
  '  }',
  '  window.addEventListener("error", function(){',
  '    setTimeout(function(){ show("تعذّر تشغيل الموقع على هذا المتصفح. جرّب تحديثه أو فتح الصفحة في متصفح آخر."); }, 600);',
  '  });',
  '  setTimeout(function(){ show("يستغرق التحميل وقتًا أطول من المعتاد. تحقّق من اتصالك بالإنترنت ثم أعد المحاولة."); }, 15000);',
  '})();',
].join('\n');

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <head>
        {/* critical styles: the page must never be an unstyled white screen */}
        <style
          dangerouslySetInnerHTML={{
            __html:
              'html,body{background:#0B0B0F;color:#fff;margin:0;min-height:100%;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}',
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-screen bg-ink font-sans text-white">
        <div
          id="rsm-boot-error"
          style={{ display: 'none', position: 'fixed', inset: 0, zIndex: 9999, placeItems: 'center', background: '#0B0B0F', color: '#fff', padding: '24px', textAlign: 'center' }}
        >
          <div style={{ maxWidth: '360px' }}>
            <h1 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>تعذّر تحميل الموقع</h1>
            <p id="rsm-boot-msg" style={{ fontSize: '14px', color: 'rgba(255,255,255,.72)', marginTop: '12px', lineHeight: 1.7 }}>
              تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.
            </p>
            <a
              href="."
              style={{ display: 'inline-block', marginTop: '18px', padding: '10px 22px', borderRadius: '999px', background: '#E50914', color: '#fff', fontWeight: 700, textDecoration: 'none' }}
            >
              إعادة المحاولة
            </a>
          </div>
        </div>
        <noscript>
          <div style={{ background: '#0B0B0F', color: '#fff', padding: '32px 20px', textAlign: 'center', fontSize: '15px', lineHeight: 1.8 }}>
            <strong>هذا الموقع يحتاج JavaScript.</strong>
            <br />
            فعّل JavaScript في متصفحك ثم أعد تحميل الصفحة.
          </div>
        </noscript>
        <BootOK />
        <Nav />
        <main>{children}</main>
        <footer className="mt-16 border-t border-white/5 px-4 py-10 text-center">
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block opacity-40 transition hover:opacity-70"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/tmdb-logo.svg`} alt="TMDB" className="h-3.5 w-auto" />
          </a>
          <p className="mx-auto mt-3 max-w-md text-[10px] leading-5 text-white/30">
            This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
          </p>
        </footer>
      </body>
    </html>
  );
}
