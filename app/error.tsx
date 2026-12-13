'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('app error:', error?.message);
  }, [error]);
  return (
    <div className="mx-auto max-w-lg px-6 py-32 text-center">
      <h1 className="text-xl font-extrabold">حدث خطأ غير متوقع</h1>
      <p className="mt-3 text-sm text-muted">أعد المحاولة، وإن تكرر الخطأ حدّث الصفحة أو جرّب متصفحًا آخر.</p>
      <button
        onClick={reset}
        className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white"
      >
        إعادة المحاولة
      </button>
    </div>
  );
}
