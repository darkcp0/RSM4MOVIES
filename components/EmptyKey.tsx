import { KeyRound } from 'lucide-react';

export default function EmptyKey() {
  return (
    <div className="mx-auto max-w-xl px-6 py-28 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand/15 text-brand">
        <KeyRound size={26} />
      </div>
      <h1 className="mt-6 text-2xl font-extrabold">الموقع جاهز، وينتظر مفتاح TMDB</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        لا توجد بيانات معروضة لأن مفتاح TMDB غير مضبوط بعد. أضف المفتاح في مكان واحد فقط:
        <span className="mx-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-white/80">lib/config.ts</span>
        أو عبر متغيّر البيئة
        <span className="mx-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-white/80">NEXT_PUBLIC_TMDB_KEY</span>
        ثم أعد البناء. لن يعرض الموقع أي بيانات مُختلقة قبل ذلك.
      </p>
    </div>
  );
}
