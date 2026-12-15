import type { ReactNode } from 'react';
import { hash } from './hash';
import type { Palette } from './traits';

const STARS = 28;

/** Night by the visitor's own clock: 8 pm to 6 am. */
function isNight(now: number) {
  const hour = new Date(now).getHours();
  return hour >= 20 || hour < 6;
}

/**
 * The pet's tank: a starfield lit in its own colors, where the stars come out at night.
 * Star positions follow the seed, so each alien has its own sky.
 */
export function Habitat({ seed, palette, now, children }: { seed: number; palette: Palette; now: number; children: ReactNode }) {
  const night = isNight(now);
  const background = night
    ? `radial-gradient(ellipse at 50% 120%, ${palette.body}40 0%, transparent 60%),
       radial-gradient(ellipse at 15% 0%, ${palette.accent}1f 0%, transparent 45%), #05060c`
    : `radial-gradient(ellipse at 50% 120%, ${palette.body}66 0%, transparent 70%),
       radial-gradient(ellipse at 85% 0%, ${palette.spot}26 0%, transparent 50%),
       linear-gradient(180deg, #131a35 0%, #1e2748 100%)`;

  return (
    <div
      style={{
        position: 'relative',
        height: '220px',
        margin: '1rem',
        background,
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transition: 'background 1s',
      }}
    >
      {Array.from({ length: STARS }, (_, i) => {
        const size = 1 + Math.floor(hash(seed, i, 3) * 2);
        return (
          <span
            key={i}
            className="ac2-twinkle"
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${hash(seed, i, 1) * 100}%`,
              top: `${hash(seed, i, 2) * 85}%`,
              width: `${size}px`,
              height: `${size}px`,
              borderRadius: '50%',
              background: i % 5 === 0 ? palette.accent : '#ffffff',
              // By day only a few faint stars show.
              opacity: night ? 0.85 : i % 4 === 0 ? 0.3 : 0,
              animationDelay: `${hash(seed, i, 4) * -4}s`,
              transition: 'opacity 1s',
            }}
          />
        );
      })}
      {children}
    </div>
  );
}
