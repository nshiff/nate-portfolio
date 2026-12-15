import type { Mood } from './game';
import type { Traits } from './traits';

// Every part is drawn in a 100×100 viewBox, back to front: antennae, limbs, body, markings, face.

const PUPIL = '#0d0d14';
const ROUND = { strokeLinecap: 'round' } as const;

/** `hex` mixed 40% toward white, for the inner body highlight. */
function lighten(hex: string) {
  const mix = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16);
    return Math.min(255, Math.round(c + (255 - c) * 0.4));
  };
  return `rgb(${mix(1)},${mix(3)},${mix(5)})`;
}

function Body({ shape, fill, inner }: { shape: Traits['bodyShape']; fill: string; inner: boolean }) {
  switch (shape) {
    case 'hex':
      return <polygon points={inner ? '50,26 64,34 64,66 50,74 36,66 36,34' : '50,18 72,31 72,69 50,82 28,69 28,31'} fill={fill} />;
    case 'circle':
      return <circle cx="50" cy="50" r={inner ? 19 : 28} fill={fill} />;
    case 'square':
      return inner
        ? <rect x="30" y="30" width="40" height="40" rx="7" fill={fill} />
        : <rect x="22" y="22" width="56" height="56" rx="10" fill={fill} />;
    case 'diamond':
      return <polygon points={inner ? '50,27 72,50 50,73 28,50' : '50,18 78,50 50,82 22,50'} fill={fill} />;
  }
}

function Antennae({ style, color, tip }: { style: Traits['antennaStyle']; color: string; tip: string }) {
  const stroke = { stroke: color, strokeWidth: 2.5, ...ROUND };
  switch (style) {
    case 'none':
      return null;
    case 'dual':
      return (
        <>
          <line x1="38" y1="21" x2="28" y2="6" {...stroke} />
          <circle cx="27" cy="4" r="4" fill={tip} />
          <line x1="62" y1="21" x2="72" y2="6" {...stroke} />
          <circle cx="73" cy="4" r="4" fill={tip} />
        </>
      );
    case 'single':
      return (
        <>
          <line x1="50" y1="18" x2="50" y2="4" {...stroke} />
          <circle cx="50" cy="2" r="4" fill={tip} />
        </>
      );
    case 'droopy':
      return (
        <>
          <path d="M38,21 Q24,10 20,20" fill="none" {...stroke} />
          <circle cx="19" cy="21" r="3.5" fill={tip} />
          <path d="M62,21 Q76,10 80,20" fill="none" {...stroke} />
          <circle cx="81" cy="21" r="3.5" fill={tip} />
        </>
      );
  }
}

function Limbs({ config, color }: { config: Traits['limbConfig']; color: string }) {
  if (config === 'blob') return null;
  const stroke = { fill: 'none', stroke: color, strokeWidth: 4, ...ROUND };
  return (
    <>
      <path d="M28,48 Q18,44 14,52" {...stroke} />
      <circle cx="12" cy="53" r="5" fill={color} />
      <path d="M72,48 Q82,44 86,52" {...stroke} />
      <circle cx="88" cy="53" r="5" fill={color} />
      {config === 'full' && (
        <>
          <path d="M41,82 Q38,90 34,93" {...stroke} />
          <ellipse cx="33" cy="95" rx="6" ry="3" fill={color} />
          <path d="M59,82 Q62,90 66,93" {...stroke} />
          <ellipse cx="67" cy="95" rx="6" ry="3" fill={color} />
        </>
      )}
    </>
  );
}

function Markings({ pattern, color }: { pattern: Traits['spotPattern']; color: string }) {
  switch (pattern) {
    case 'none':
      return null;
    case 'dots':
      return (
        <>
          <circle cx="50" cy="55" r="3" fill={color} opacity="0.6" />
          <circle cx="43" cy="62" r="2" fill={color} opacity="0.45" />
          <circle cx="57" cy="62" r="2" fill={color} opacity="0.45" />
        </>
      );
    case 'stripe':
      return (
        <>
          <line x1="38" y1="50" x2="62" y2="50" stroke={color} strokeWidth="2.5" opacity="0.5" {...ROUND} />
          <line x1="40" y1="56" x2="60" y2="56" stroke={color} strokeWidth="2" opacity="0.35" {...ROUND} />
        </>
      );
  }
}

/** One eye at x = `cx`. The shape is the pet's own; low moods squash it. */
function Eye({ style, cx, sad }: { style: Traits['eyeStyle']; cx: number; sad: boolean }) {
  switch (style) {
    case 'round':
      return (
        <>
          <ellipse cx={cx} cy="46" rx="6" ry={sad ? 5 : 7} fill={PUPIL} />
          <circle cx={cx} cy={sad ? 44 : 43} r="2.5" fill="white" />
        </>
      );
    case 'dot':
      return (
        <>
          <circle cx={cx} cy="46" r={sad ? 4 : 5} fill={PUPIL} />
          <circle cx={cx + 1} cy="44" r="1.5" fill="white" />
        </>
      );
    case 'oval':
      return (
        <>
          <ellipse cx={cx} cy="46" rx="7" ry={sad ? 4 : 5} fill={PUPIL} />
          <circle cx={cx - 2} cy={sad ? 45 : 44} r="2" fill="white" />
        </>
      );
    case 'slit':
      return <ellipse cx={cx} cy="46" rx="6" ry={sad ? 2 : 4} fill={PUPIL} />;
  }
}

function Face({ eyes, mood }: { eyes: Traits['eyeStyle']; mood: Mood }) {
  if (mood === 'sleeping') {
    return (
      <>
        <line x1="37" y1="46" x2="43" y2="46" stroke="#fff" strokeWidth="2" {...ROUND} />
        <line x1="57" y1="46" x2="63" y2="46" stroke="#fff" strokeWidth="2" {...ROUND} />
        <line x1="44" y1="59" x2="56" y2="59" stroke="#ffffff60" strokeWidth="1.5" {...ROUND} />
      </>
    );
  }
  const sad = mood === 'sad' || mood === 'critical';
  return (
    <>
      {/* Idle life: the eyes blink, and now and then glance left and right. */}
      <g className="ac2-blink">
        <g className="ac2-glance">
          <Eye style={eyes} cx={40} sad={sad} />
          <Eye style={eyes} cx={60} sad={sad} />
        </g>
      </g>
      {mood === 'happy' ? (
        <path d="M43,57 Q50,65 57,57" fill="none" stroke="#ffffff90" strokeWidth="2" {...ROUND} />
      ) : sad ? (
        <path d="M43,63 Q50,56 57,63" fill="none" stroke="#ffffff70" strokeWidth="2" {...ROUND} />
      ) : (
        <line x1="44" y1="59" x2="56" y2="59" stroke="#ffffff60" strokeWidth="1.5" {...ROUND} />
      )}
    </>
  );
}

export function Alien({ traits, mood }: { traits: Traits; mood: Mood }) {
  const { palette } = traits;
  return (
    <svg viewBox="0 0 100 100" width="150" height="150" role="img" aria-label={`${traits.name}, ${mood}`} style={{ overflow: 'visible' }}>
      {/* Breathing: slow while asleep */}
      <g className={mood === 'sleeping' ? 'ac2-breathe ac2-breathe-slow' : 'ac2-breathe'}>
        <Antennae style={traits.antennaStyle} color={palette.body} tip={palette.accent} />
        <Limbs config={traits.limbConfig} color={palette.body} />
        <Body shape={traits.bodyShape} fill={palette.body} inner={false} />
        <Body shape={traits.bodyShape} fill={lighten(palette.body)} inner />
        <Markings pattern={traits.spotPattern} color={palette.spot} />
        <Face eyes={traits.eyeStyle} mood={mood} />
      </g>
    </svg>
  );
}
