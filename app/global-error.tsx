'use client';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ background: '#0B0B0F', color: '#fff', margin: 0, fontFamily: 'system-ui, Tahoma, sans-serif' }}>
        <div style={{ maxWidth: '420px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 800 }}>تعذّر تحميل الموقع</h1>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,.72)', marginTop: '12px', lineHeight: 1.7 }}>
            حدث خطأ أثناء تشغيل الصفحة. أعد المحاولة، وإن تكرر الخطأ حدّث الصفحة.
          </p>
          <button
            onClick={reset}
            style={{ marginTop: '20px', padding: '10px 22px', borderRadius: '999px', background: '#E50914', color: '#fff', fontWeight: 700, border: 0 }}
          >
            إعادة المحاولة
          </button>
        </div>
      </body>
    </html>
  );
}
