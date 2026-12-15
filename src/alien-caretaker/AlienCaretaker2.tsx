import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Alien } from './Alien';
import { FOODS, TICK_MS, advance, canCare, mood, newPet, parsePet, reaction } from './game';
import type { Action, Pet } from './game';
import { Habitat } from './Habitat';
import { message } from './messages';
import { startSession, update } from './session';
import type { Session } from './session';
import { generateTraits } from './traits';

const STORAGE_KEY = 'alien-caretaker-2';
/** How often the screen catches up with the clock. */
const FRAME_MS = 250;
/** How often the save catches up between actions. */
const SAVE_MS = 30_000;

// The device keeps its own dark palette, whatever the site's theme.
const C = {
  bg: '#0d0d14',
  surface: '#16161f',
  surface2: '#1e1e2a',
  border: 'rgba(255, 255, 255, 0.08)',
  text: '#f0f0f8',
  muted: '#a8a8c0',
  accent: '#a78bfa',
  green: '#34d399',
  yellow: '#fbbf24',
  red: '#f87171',
  pink: '#f472b6',
};

const MONO: CSSProperties = { fontFamily: 'var(--font-mono)' };

const STAGE: CSSProperties = {
  background: C.bg,
  minHeight: '680px',
  padding: '1.5rem 1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const DEVICE: CSSProperties = {
  width: '100%',
  maxWidth: '380px',
  background: C.surface,
  color: C.text,
  borderRadius: '32px',
  border: `1px solid ${C.border}`,
  overflow: 'hidden',
};

const ROW: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between' };

const SMALL_BUTTON: CSSProperties = {
  ...MONO,
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  background: 'none',
  border: `1px solid ${C.border}`,
  borderRadius: '6px',
  padding: '5px 10px',
  color: C.muted,
  cursor: 'pointer',
};

const LABEL: CSSProperties = { ...MONO, fontSize: '12px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' };

const CORNER: CSSProperties = { ...MONO, position: 'absolute', top: '10px', fontSize: '12px', color: C.muted };

/** A pane over the menu's habitat: the pet is seen, blurred, through frosted glass. */
const FROST: CSSProperties = {
  position: 'absolute',
  inset: 0,
  backdropFilter: 'blur(3px)',
  WebkitBackdropFilter: 'blur(3px)',
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
};

const noSubscribe = () => () => { };

export function AlienCaretaker2() {
  // False while prerendering and hydrating, true after: the saved pet can't be known at build time.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return <div style={STAGE}>{inBrowser ? <Device /> : <div style={{ ...DEVICE, height: '640px' }} />}</div>;
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 32);

function readSave(): Pet | null {
  try {
    return parsePet(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null; // Storage blocked: the pet just won't outlive the page.
  }
}

function save(pet: Pet) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pet));
  } catch {
    // Storage blocked or full; nothing to do.
  }
}

/** Boots to the menu; Menu in the game returns here. */
function Device() {
  const [session, setSession] = useState<Session | null>(null);
  return session
    ? <Game key={`${session.pet.seed}-${session.pet.born}`} initial={session} onMenu={() => setSession(null)} />
    : <Boot onStart={setSession} />;
}

/** "3 days", "5 hr", "12 min": how long you've had the pet. */
function together(ms: number) {
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min} min`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} hr`;
  const days = Math.floor(min / (24 * 60));
  return `${days} day${days === 1 ? '' : 's'}`;
}

function Boot({ onStart }: { onStart: (session: Session) => void }) {
  const [now] = useState(Date.now);
  // `before` is kept to tell whether it woke while you were away.
  const [saved] = useState(() => {
    const pet = readSave();
    return pet && { before: pet, pet: advance(pet, now) };
  });
  const [confirming, setConfirming] = useState(false);
  const traits = saved && generateTraits(saved.pet.seed);

  const resume = () => {
    if (!saved || !traits) return;
    const session = startSession(saved.pet, now, Math.random());
    const woke = saved.before.sleeping && !saved.pet.sleeping;
    onStart(woke ? { ...session, message: message('woke', traits.name, Math.random()) } : session);
  };
  const begin = () => onStart(startSession(newPet(randomSeed(), Date.now()), Date.now(), Math.random()));

  return (
    <div style={DEVICE}>
      <Header title="Alien Caretaker" color={traits?.palette.body ?? C.accent} />

      {saved && traits ? (
        <Habitat seed={saved.pet.seed} palette={traits.palette} now={now}>
          <div style={{ display: 'flex' }} className={saved.pet.sleeping ? 'ac2-sway' : undefined}>
            <Alien traits={traits} mood={mood(saved.pet)} />
          </div>
          <div aria-hidden="true" style={FROST} />
        </Habitat>
      ) : (
        <Habitat seed={0} palette={{ body: C.accent, accent: C.pink, spot: C.yellow }} now={now}>
          <span style={{ ...MONO, fontSize: '13px', color: C.muted, position: 'relative' }}>No specimen on file.</span>
        </Habitat>
      )}

      {saved && traits && (
        <div style={{ ...MONO, margin: '0 1rem', padding: '0.75rem 1rem', background: C.surface2, border: `1px solid ${C.border}`, borderRadius: '10px', fontSize: '13px', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 1rem' }}>
          <span style={LABEL}>Name</span><span>{traits.name}</span>
          <span style={LABEL}>Together</span><span>{together(now - saved.pet.born)}</span>
          <span style={LABEL}>Bond</span><span>{Math.floor(saved.pet.bond)}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '1rem 1rem 1.25rem' }}>
        {confirming && traits ? (
          <>
            <div style={{ ...MONO, fontSize: '13px', color: C.muted, textAlign: 'center', padding: '0.4rem 0' }}>
              Release {traits.name} into the cosmos?
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <BigButton label="Cancel" onClick={() => setConfirming(false)} />
              <BigButton label="Release" onClick={begin} color={C.red} />
            </div>
          </>
        ) : (
          <>
            {saved && <BigButton label="▶ Continue" onClick={resume} color={traits?.palette.body} />}
            <BigButton label="New game" onClick={saved ? () => setConfirming(true) : begin} />
          </>
        )}
      </div>
    </div>
  );
}

function Game({ initial, onMenu }: { initial: Session; onMenu: () => void }) {
  const [s, dispatch] = useReducer(update, initial);
  const [feeding, setFeeding] = useState(false);

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now(), roll: Math.random() }), FRAME_MS);
    return () => clearInterval(id);
  }, []);

  // The pet changes every frame, so the save keys off actions and a timer rather than the pet.
  const latest = useRef(s.pet);
  useEffect(() => {
    latest.current = s.pet;
  });
  useEffect(() => save(latest.current), [s.acts]);
  useEffect(() => {
    const id = setInterval(() => save(latest.current), SAVE_MS);
    return () => clearInterval(id);
  }, []);

  const { pet } = s;
  const traits = generateTraits(pet.seed);
  const petMood = mood(pet);
  const careable = canCare(pet, s.now);
  // One tick: when it's full, Feed and Play are back.
  const progress = Math.min((s.now - s.tickAt) / TICK_MS, 1);

  const doAction = (action: Action) => dispatch({ type: 'act', action, now: Date.now(), roll: Math.random() });

  const petClass = pet.sleeping ? 'ac2-sway' : s.motion.kind ? `ac2-${s.motion.kind}` : undefined;

  return (
    <div style={DEVICE}>
      <Header title="Alien Caretaker" color={traits.palette.body}>
        <button
          className="ac2-btn"
          onClick={() => doAction({ type: 'pause' })}
          aria-label={pet.paused ? 'Resume' : 'Pause'}
          style={{ ...SMALL_BUTTON, fontSize: '18px', padding: '3px 8px', lineHeight: 1 }}
        >
          {pet.paused ? '▶️' : '⏸️'}
        </button>
      </Header>

      <Habitat seed={pet.seed} palette={traits.palette} now={s.now}>
        <span style={{ ...CORNER, left: '14px' }}>{traits.name}</span>
        {pet.paused && <span style={{ ...CORNER, right: '14px' }}>PAUSED</span>}
        <div key={pet.sleeping ? 'asleep' : s.motion.count} className={petClass} style={{ display: 'flex' }}>
          <Alien traits={traits} mood={petMood} />
        </div>
        {pet.sleeping && [0, 1, 2].map((i) => (
          <span
            key={i}
            className="ac2-zzz"
            style={{
              ...MONO,
              position: 'absolute',
              top: `${20 + i * 10}px`,
              right: `${60 - i * 12}px`,
              fontSize: `${18 - i * 4}px`,
              color: traits.palette.accent,
              animationDelay: `${i * 0.7}s`,
            }}
          >
            z
          </span>
        ))}
      </Habitat>

      <div style={{ margin: '0 1rem', padding: '0.6rem 1rem', background: C.surface2, border: `1px solid ${C.border}`, borderRadius: '10px' }}>
        <div aria-live="polite" style={{ minHeight: '42px' }}>
          <div key={s.messageId} className="ac2-flash" style={{ fontSize: '15px', fontStyle: 'italic', lineHeight: 1.4 }}>
            {s.message}
          </div>
        </div>
        <div style={{ marginTop: '6px', height: '2px', background: 'rgba(255,255,255,0.07)', borderRadius: '1px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: traits.palette.body }} />
        </div>
      </div>

      <div style={{ padding: '0.875rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Stat label="Hunger" value={pet.hunger} />
        <Stat label="Happy" value={pet.happiness} />
        <Stat label="Bond" value={pet.bond} color={traits.palette.accent} />
      </div>

      {feeding ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '0 1rem 1.25rem' }}>
          {FOODS.map((food) => (
            <ActionButton
              key={food.id}
              icon={food.icon}
              label={food.label}
              badge={pet.tried.includes(food.id) ? reaction(pet.seed, food.id) : undefined}
              disabled={!careable}
              onClick={() => {
                setFeeding(false);
                doAction({ type: 'feed', food: food.id });
              }}
            />
          ))}
          <ActionButton icon="↩" label="Back" disabled={false} onClick={() => setFeeding(false)} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', padding: '0 1rem 1.25rem' }}>
          <ActionButton icon="🍎" label="Feed" disabled={!careable} onClick={() => setFeeding(true)} />
          <ActionButton icon="🎮" label="Play" disabled={!careable} onClick={() => doAction({ type: 'play' })} />
          <ActionButton
            icon={pet.sleeping ? '☀️' : '💤'}
            label={pet.sleeping ? 'Wake' : 'Sleep'}
            disabled={pet.paused}
            onClick={() => doAction({ type: 'sleep' })}
          />
        </div>
      )}

      <div style={{ ...ROW, padding: '0.75rem 1rem 1rem', borderTop: `1px solid ${C.border}` }}>
        <button className="ac2-btn" style={SMALL_BUTTON} onClick={onMenu}>Menu</button>
        <span
          className="ac2-pulse"
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: pet.sleeping ? traits.palette.accent : petMood === 'critical' ? C.red : C.green,
            animationDuration: petMood === 'critical' ? '0.6s' : '2s',
          }}
        />
      </div>
    </div>
  );
}

function Header({ title, color, children }: { title: string; color: string; children?: ReactNode }) {
  return (
    <div style={{ ...ROW, minHeight: '62px', padding: '1rem 1.5rem 0.75rem', borderBottom: `1px solid ${C.border}` }}>
      <span style={{ ...MONO, fontSize: '18px', fontWeight: 700, letterSpacing: '0.05em', color, transition: 'color 0.5s' }}>
        {title}
      </span>
      {children}
    </div>
  );
}

function statColor(value: number) {
  return value > 60 ? C.green : value > 30 ? C.yellow : C.red;
}

function Stat({ label, value, color }: { label: string; value: number; color?: string }) {
  const v = Math.round(value);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{ ...LABEL, width: '58px', flexShrink: 0, fontWeight: 700 }}>{label}</span>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.07)', borderRadius: '3px', overflow: 'hidden' }}
      >
        <div style={{ height: '100%', width: `${v}%`, background: color ?? statColor(v), borderRadius: '3px', transition: 'width 0.5s ease, background 0.5s ease' }} />
      </div>
      <span style={{ ...MONO, fontSize: '12px', color: C.muted, width: '38px', flexShrink: 0, textAlign: 'right' }}>
        {color ? v : `${v}%`}
      </span>
    </div>
  );
}

const BADGES = {
  loves: { mark: '♥', color: C.pink, says: 'loves it' },
  hates: { mark: '✕', color: C.red, says: 'hates it' },
  neutral: { mark: '·', color: C.muted, says: "doesn't mind it" },
};

function ActionButton({ icon, label, badge, disabled, onClick }: {
  icon: ReactNode;
  label: string;
  /** For a food already tried: what the pet thought of it. */
  badge?: keyof typeof BADGES;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="ac2-btn ac2-action"
      disabled={disabled}
      onClick={onClick}
      aria-label={badge ? `${label}, ${BADGES[badge].says}` : undefined}
      style={{
        position: 'relative',
        minHeight: '64px',
        background: C.surface2,
        border: `1px solid ${C.border}`,
        borderRadius: '12px',
        padding: '0.7rem 0.25rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        color: C.text,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      {badge && (
        <span aria-hidden="true" style={{ position: 'absolute', top: '4px', right: '7px', fontSize: '12px', color: BADGES[badge].color }}>
          {BADGES[badge].mark}
        </span>
      )}
      <span style={{ fontSize: '20px', lineHeight: 1 }} aria-hidden="true">{icon}</span>
      <span style={{ fontSize: '12px', fontWeight: 600, color: C.muted, lineHeight: 1.1, textAlign: 'center' }}>{label}</span>
    </button>
  );
}

function BigButton({ label, onClick, color }: { label: string; onClick: () => void; color?: string }) {
  return (
    <button
      className="ac2-btn ac2-action"
      onClick={onClick}
      style={{
        ...MONO,
        minHeight: '52px',
        background: C.surface2,
        border: `1px solid ${color ?? C.border}`,
        borderRadius: '12px',
        color: color ?? C.text,
        fontSize: '14px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}
