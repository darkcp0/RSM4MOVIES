'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { videoWatchUrl, type Video } from '@/lib/tmdb';

type Status = 'loading' | 'playing' | 'slow' | 'blocked';

interface YTPlayer {
  playVideo: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadYouTubeApi(): Promise<NonNullable<Window['YT']>> {
  return new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YT_UNAVAILABLE'));
    };
    if (!document.getElementById('yt-iframe-api')) {
      const s = document.createElement('script');
      s.id = 'yt-iframe-api';
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => reject(new Error('YT_API_LOAD_FAILED'));
      document.head.appendChild(s);
    }
  });
}

export default function TrailerModal({ video, title, onClose }: { video: Video; title: string; onClose: () => void }) {
  const holder = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const isYouTube = video.site === 'YouTube';
  const isVimeo = video.site === 'Vimeo';
  const watchUrl = videoWatchUrl(video);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    if (!isYouTube) {
      if (!isVimeo) setStatus('blocked');
      return;
    }
    let dead = false;
    let player: YTPlayer | null = null;
    // only state 1 means it really plays; buffering alone can sit behind a bot check forever
    const slow = setTimeout(() => setStatus((s) => (s === 'loading' ? 'slow' : s)), 15000);
    loadYouTubeApi()
      .then((YT) => {
        if (dead || !holder.current) return;
        player = new YT.Player(holder.current, {
          videoId: video.key,
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, origin: window.location.origin },
          events: {
            onReady: (e: { target: YTPlayer }) => e.target.playVideo(),
            onStateChange: (e: { data: number }) => {
              if (e.data === 1) {
                clearTimeout(slow);
                setStatus('playing');
              }
            },
            onError: () => {
              clearTimeout(slow);
              setStatus('blocked');
            },
          },
        });
      })
      .catch(() => setStatus('blocked'));
    return () => {
      dead = true;
      clearTimeout(slow);
      try {
        player?.destroy();
      } catch {
        /* player already gone */
      }
    };
  }, [video.key, isYouTube, isVimeo]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
          <span className="truncate font-bold text-white/90">
            {title} — {video.name}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] font-bold text-white/80 hover:border-white/50 hover:text-white sm:inline-flex"
            >
              فتح في يوتيوب <ExternalLink size={12} />
            </a>
            <button onClick={onClose} aria-label="إغلاق" className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black ring-1 ring-white/10">
          {status === 'blocked' ? (
            <div className="grid h-full w-full place-items-center bg-[#0b0b0f] px-6 text-center">
              <div>
                <p className="text-sm font-bold text-white/85">هذا الإعلان لا يمكن تشغيله داخل الموقع</p>
                <p className="mt-2 text-xs text-white/50">المقطع يمنع التضمين أو غير متاح في منطقتك.</p>
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-extrabold text-white"
                >
                  شاهد الإعلان على يوتيوب <ExternalLink size={15} />
                </a>
              </div>
            </div>
          ) : isVimeo ? (
            <iframe
              src={`https://player.vimeo.com/video/${video.key}?autoplay=1`}
              title={video.name}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <div ref={holder} className="h-full w-full" />
          )}
        </div>

        {status === 'slow' && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2">
            <span className="text-[11px] text-white/60">لم يبدأ التشغيل؟ المقطع قد يمنع التضمين على هذا الجهاز.</span>
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[11px] font-extrabold text-white"
            >
              شاهد الإعلان على يوتيوب <ExternalLink size={12} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
