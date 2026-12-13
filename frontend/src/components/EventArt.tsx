import { useEffect, useState } from 'react';
import { EventItem } from '../types';
import { hashString, paletteFor, seededRandom } from '../utils/eventDisplay';

type Props = { event: Pick<EventItem, 'code' | 'name' | 'category'>; className?: string };

const PHOTO_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

/**
 * Artwork for an event. If a photo exists at /events/<category>.jpg it is shown under a colour tint;
 * otherwise a generated pattern is drawn. The same code and name always give the same pattern.
 */
export function EventArt({ event, className = '' }: Props) {
  const palette = paletteFor(event.category);
  const seed = hashString(`${event.code}${event.name}`);
  const rand = seededRandom(seed);
  const gradient = `art-${seed}`;
  const category = event.category.trim().toLowerCase();
  const [photo, setPhoto] = useState<string | null>(null);

  // Only use the photo if the file really loads, so a missing file never shows a broken image.
  useEffect(() => {
    if (!PHOTO_CATEGORIES.includes(category)) {
      setPhoto(null);
      return;
    }
    const url = `/events/${category}.jpg`;
    const probe = new Image();
    probe.onload = () => setPhoto(url);
    probe.onerror = () => setPhoto(null);
    probe.src = url;
    return () => {
      probe.onload = null;
      probe.onerror = null;
    };
  }, [category]);

  const bars = Array.from({ length: 22 }, (_, i) => ({ x: 20 + i * 17, h: 30 + rand() * 120 }));
  const dots = Array.from({ length: 60 }, (_, i) => ({
    x: 30 + (i % 12) * 30,
    y: 40 + Math.floor(i / 12) * 34,
    r: rand() > 0.82 ? 6 : 2.5,
  }));
  const rings = Array.from({ length: 6 }, (_, i) => 30 + i * 28);
  const folds = Array.from({ length: 14 }, (_, i) => ({ x: i * 30, w: 14 + rand() * 12 }));
  const cx = 120 + rand() * 160;

  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${event.name} artwork`}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.from} />
          <stop offset="1" stopColor={palette.to} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${gradient})`} />

      {photo ? (
        <g>
          <image href={photo} width="400" height="240" preserveAspectRatio="xMidYMid slice" />
          <rect width="400" height="240" fill={`url(#${gradient})`} opacity="0.32" />
        </g>
      ) : (
        <>
          {category === 'concert' && (
            <g>
              <circle cx={cx} cy="60" r="70" fill={palette.accent} opacity="0.25" />
              {bars.map((b) => (
                <rect key={b.x} x={b.x} y={240 - b.h} width="10" height={b.h} rx="5" fill="#fff" opacity="0.28" />
              ))}
            </g>
          )}
          {category === 'conference' && (
            <g>
              {dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.r > 5 ? palette.accent : '#fff'} opacity={d.r > 5 ? 0.9 : 0.35} />
              ))}
            </g>
          )}
          {category === 'sports' && (
            <g fill="none" stroke="#fff" strokeWidth="3" opacity="0.3">
              {rings.map((r) => (
                <circle key={r} cx={cx} cy="150" r={r * 1.6} />
              ))}
              <circle cx={cx} cy="150" r="14" fill={palette.accent} stroke="none" opacity="0.9" />
            </g>
          )}
          {category === 'theatre' && (
            <g>
              {folds.map((f) => (
                <rect key={f.x} x={f.x} y="0" width={f.w} height="240" fill="#000" opacity="0.2" />
              ))}
              <polygon points={`${cx - 20},0 ${cx + 20},0 ${cx + 90},240 ${cx - 90},240`} fill={palette.accent} opacity="0.22" />
            </g>
          )}
          {!PHOTO_CATEGORIES.includes(category) && (
            <g fill="#fff" opacity="0.18">
              {bars.slice(0, 6).map((b) => (
                <circle key={b.x} cx={b.x * 1.5} cy={b.h + 40} r={b.h / 3} />
              ))}
            </g>
          )}
        </>
      )}
    </svg>
  );
}