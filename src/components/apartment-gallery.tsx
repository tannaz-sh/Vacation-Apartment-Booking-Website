'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Apartment } from '@/lib/domain';

type Props = { images: NonNullable<Apartment['gallery']>; title: string; compact?: boolean };

export function ApartmentGallery({ images, title, compact = false }: Props) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const current = index < count ? index : 0;
  const photo = images[current];

  useEffect(() => {
    if (!playing || count < 2) return;
    const stop = () => { if (document.hidden) setPlaying(false); };
    const timer = window.setInterval(() => setIndex(i => (i + 1) % count), 6000);
    document.addEventListener('visibilitychange', stop);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [count, playing]);

  useEffect(() => {
    const row = strip.current;
    const button = row?.children[current];
    if (!row || !(button instanceof HTMLElement)) return;
    if (button.offsetLeft < row.scrollLeft) row.scrollLeft = button.offsetLeft;
    else if (button.offsetLeft + button.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = button.offsetLeft + button.offsetWidth - row.clientWidth;
    }
  }, [current]);

  if (!photo) return null;
  const select = (i: number) => {
    setPlaying(false);
    setIndex((i + count) % count);
  };
  return <section className={'photo-viewer' + (compact ? ' compact' : '')} aria-label={'Fotos von ' + title}
    aria-roledescription={count > 1 ? 'Bildergalerie' : undefined}
    onKeyDown={event => {
      if (count < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
      const next = event.key === 'ArrowLeft' ? current - 1 : event.key === 'ArrowRight' ? current + 1
        : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : null;
      if (next === null) return;
      event.preventDefault();
      select(next);
      if (strip.current?.contains(event.target as Node)) {
        const thumb = strip.current.children[(next + count) % count];
        if (thumb instanceof HTMLElement) thumb.focus({ preventScroll: true });
      }
    }}>
    <figure>
      <div className="photo-stage"
        onTouchStart={e => {
          const t = e.touches[0];
          start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={e => {
          const from = start.current;
          start.current = null;
          if (!from || e.touches.length || count < 2) return;
          const dx = e.changedTouches[0].clientX - from.x;
          const dy = e.changedTouches[0].clientY - from.y;
          if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.5) select(current + (dx < 0 ? 1 : -1));
        }}>
        <Image key={photo.url} src={compact ? photo.thumbnail ?? photo.url : photo.url} alt={photo.alt} width={1200} height={800}
          draggable={false} unoptimized className="photo-main"/>
        {count > 1 && <>
          <button type="button" className="photo-arrow prev" aria-label="Vorheriges Foto"
            onClick={() => select(current - 1)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button type="button" className="photo-arrow next" aria-label="Nächstes Foto"
            onClick={() => select(current + 1)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
          <span className="photo-position" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
            <span className="sr-only">{photo.alt} · Foto </span>{current + 1} / {count}
          </span>
          {!compact && <button type="button" className="photo-play" onClick={() => setPlaying(p => !p)}>
            <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>{playing ? 'Pause' : 'Diashow'}
          </button>}
        </>}
      </div>
      {(photo.caption || photo.credit) && <figcaption>{[photo.caption, photo.credit].filter(Boolean).join(' · ')}</figcaption>}
    </figure>
    {!compact && count > 1 && <div className="photo-strip" ref={strip}>
      {images.map((image, i) => <button key={image.url + '-' + i} type="button" aria-current={current === i ? 'true' : undefined}
        aria-label={`Foto ${i + 1} anzeigen, ${image.alt}`} onClick={() => select(i)}>
        <Image src={image.thumbnail ?? image.url} alt="" width={100} height={70} unoptimized/>
      </button>)}
    </div>}
  </section>;
}
