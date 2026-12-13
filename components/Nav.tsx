'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bookmark, Search, Sparkles, X } from 'lucide-react';
import ReleaseBell from './ReleaseBell';

export default function Nav() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    router.push(`/search/?q=${encodeURIComponent(term)}`);
    setOpen(false);
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? 'bg-ink/95 backdrop-blur' : 'glass'}`}>
      <div className="mx-auto flex h-16 max-w-[1700px] items-center gap-3 px-4 sm:px-8">
        <Link href="/" className="shrink-0 text-xl font-black tracking-tight text-brand">RSM4MOVIES</Link>
        <nav className="mr-2 hidden items-center gap-4 text-sm text-white/75 md:flex">
          <Link href="/" className="hover:text-white">الرئيسية</Link>
          <Link href="/browse/?type=movie" className="hover:text-white">أفلام</Link>
          <Link href="/browse/?type=tv" className="hover:text-white">مسلسلات</Link>
          <Link href="/new/" className="hover:text-white">جديد</Link>
          <Link href="/list/" className="hover:text-white">قائمتي</Link>
          <Link href="/search/" className="hover:text-white">بحث</Link>
        </nav>
        <form onSubmit={submit} className={`mr-auto items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 ${open ? 'flex' : 'hidden sm:flex'}`}>
          <Search size={16} className="text-white/60" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن فيلم أو مسلسل"
            className="w-40 bg-transparent text-sm outline-none placeholder:text-white/40 sm:w-56"
          />
          {q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><X size={14} className="text-white/50" /></button>}
        </form>
        <div className="mr-auto flex items-center gap-2 md:mr-0">
          <Link href="/new/" aria-label="جديد هاد الأسبوع" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 hover:text-white">
            <Sparkles size={16} />
          </Link>
          <Link href="/list/" aria-label="قائمتي" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 hover:text-white">
            <Bookmark size={16} />
          </Link>
          <ReleaseBell />
          <button onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 sm:hidden" aria-label="بحث">
            <Search size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
