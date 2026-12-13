'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { hasKey } from '@/lib/config';
import { tmdb, type Media } from '@/lib/tmdb';

const OPT_IN = 'rsm4movies:bell:v1';
const SEEN = 'rsm4movies:bell-seen:v1';

type State = 'unsupported' | 'default' | 'granted' | 'denied';

export default function ReleaseBell() {
  const [state, setState] = useState<State>('default');
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);

  const check = useCallback(async () => {
    if (!hasKey()) return;
    try {
      const today = new Date();
      const from = new Date(today.getTime() - 7 * 86400000);
      const gte = from.toISOString().slice(0, 10);
      const lte = today.toISOString().slice(0, 10);
      const [movies, tv] = await Promise.all([
        tmdb<{ results: Media[] }>('/discover/movie', { sort_by: 'popularity.desc', 'primary_release_date.gte': gte, 'primary_release_date.lte': lte, 'vote_count.gte': 20 }),
        tmdb<{ results: Media[] }>('/discover/tv', { sort_by: 'popularity.desc', 'first_air_date.gte': gte, 'first_air_date.lte': lte, 'vote_count.gte': 20 }),
      ]);
      const fresh = [...(movies.results ?? []), ...(tv.results ?? [])].slice(0, 8);
      const seen: number[] = JSON.parse(localStorage.getItem(SEEN) || '[]');
      const unseen = fresh.filter((m) => !seen.includes(m.id));
      if (unseen.length === 0) return;
      localStorage.setItem(SEEN, JSON.stringify(fresh.map((m) => m.id)));
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const first = unseen[0].title || unseen[0].name || '';
      new Notification('جديد هاد الأسبوع على RSM4MOVIES', {
        body: unseen.length === 1 ? `${first} تصدّر هاد الأسبوع` : `${unseen.length} أعمال جديدة، منها ${first}`,
        tag: 'rsm-new-week',
      });
    } catch {
      /* the bell is a nice-to-have, never break the page for it */
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setState('unsupported');
      return;
    }
    setState(Notification.permission as State);
    const opted = localStorage.getItem(OPT_IN) === '1';
    setOn(opted && Notification.permission === 'granted');
    if (opted && Notification.permission === 'granted') check();
  }, [check]);

  useEffect(() => {
    if (!on) return;
    const id = setInterval(check, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, [on, check]);

  const enable = async () => {
    if (!('Notification' in window)) return;
    const res = await Notification.requestPermission();
    setState(res as State);
    if (res === 'granted') {
      localStorage.setItem(OPT_IN, '1');
      setOn(true);
      await check();
      setOpen(false);
    }
  };

  const disable = () => {
    localStorage.removeItem(OPT_IN);
    setOn(false);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="تنبيهات الإصدارات الجديدة"
        className={`grid h-9 w-9 place-items-center rounded-full border transition ${
          on ? 'border-brand bg-brand/20 text-brand' : 'border-white/15 text-white/70 hover:text-white'
        }`}
      >
        {state === 'denied' || state === 'unsupported' ? <BellOff size={16} /> : <Bell size={16} />}
      </button>

      {open && (
        <div className="absolute left-0 top-11 z-50 w-72 rounded-lg border border-white/15 bg-[#141419] p-4 text-right text-xs shadow-2xl">
          <p className="font-extrabold text-white">تنبيهات جديد هاد الأسبوع</p>
          <p className="mt-2 leading-6 text-white/60">
            التنبيه كيوصل غير ملي يكون الموقع مفتوح فالمتصفح. ما كاينش تنبيه فالخلفية ولا ملي يكون الموقع مسدود، حيت التنبيهات الحقيقية كتحتاج سيرفر ما عندناش.
          </p>
          {state === 'unsupported' && <p className="mt-3 text-[11px] text-brand">هاد المتصفح ما كيدعمش التنبيهات.</p>}
          {state === 'denied' && <p className="mt-3 text-[11px] text-brand">التنبيهات ممنوعة من إعدادات المتصفح.</p>}
          {on ? (
            <button onClick={disable} className="mt-3 w-full rounded-full border border-white/20 px-4 py-2 font-bold text-white/80 hover:border-white/50">
              وقّف التنبيهات
            </button>
          ) : (
            state !== 'unsupported' && state !== 'denied' && (
              <button onClick={enable} className="mt-3 w-full rounded-full bg-brand px-4 py-2 font-extrabold text-white">
                فعّل التنبيهات
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
