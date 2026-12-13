'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/Card';
import { getList, onListChange, type ListItem } from '@/lib/list';
import type { Media } from '@/lib/tmdb';

export default function ListPage() {
  const [items, setItems] = useState<ListItem[] | null>(null);

  useEffect(() => {
    const sync = () => setItems(getList());
    sync();
    return onListChange(sync);
  }, []);

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-16 pt-24 sm:px-8">
      <h1 className="text-2xl font-black sm:text-3xl">قائمتي</h1>
      <p className="mt-2 text-xs text-muted">محفوظة في هذا المتصفح فقط. لا حساب ولا تسجيل دخول.</p>

      {items === null ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[2/3] rounded-md" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-sm text-white/70">قائمتي خاوية.</p>
          <p className="mt-2 text-xs text-muted">دوس على + فوق أي بطاقة، ولا من صفحة العمل، باش تزيدو هنا.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-brand px-5 py-2 text-sm font-bold text-white">
            تصفّح الأفلام
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-4 text-[11px] text-white/40">{items.length.toLocaleString('ar')} عمل محفوظ</p>
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
            {items.map((it) => (
              <div key={`${it.media_type}-${it.id}`} className="w-full [&>div]:w-full">
                <Card
                  item={
                    {
                      id: it.id,
                      media_type: it.media_type,
                      title: it.title,
                      poster_path: it.poster_path,
                      vote_average: it.vote_average,
                      release_date: it.year,
                    } as Media
                  }
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
