import { useEffect, useReducer, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Alien } from './Alien';
import { advance, canCare, mood, newPet, parsePet } from './game';
import type { Action } from './game';
import { message } from './messages';
import { MESSAGE_MS, startSession, update } from './session';
import type { Session } from './session';
import { generateTraits } from './traits';

const STORAGE_KEY = 'alien-caretaker-2';
const TICK_MS = 250;

// The device keeps its own dark palette, whatever the site's theme.
const C = {
  bg: '#0d0d14',
  surface: '#16161f',
  surface2: '#1e1e2a',
  screen: '#0a0a10',
  border: 'rgba(255, 255, 255, 0.08)',
  text: '#f0f0f8',
  muted: '#a8a8c0',
  accent: '#a78bfa',
  green: '#34d399',
  yellow: '#fbbf24',
  red: '#f87171',
};

const MONO: CSSProperties = { fontFamily: 'var(--font-mono)' };

const STAGE: CSSProperties = {
  background: C.bg,
  minHeight: '640px',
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

const noSubscribe = () => () => {};

/** Alien Caretaker 2.0. The pet lives in localStorage, so it's only shown once in the browser. */
export function AlienCaretaker2() {
  // False while prerendering and hydrating, true after: the saved pet can't be known at build time.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return <div style={STAGE}>{inBrowser ? <Device /> : <div style={{ ...DEVICE, height: '600px' }} />}</div>;
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 32);

/** The saved pet, brought up to date, or a new one. */
function load(): Session {
  const now = Date.now();
  let saved = null;
  try {
    saved = parsePet(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage blocked: the pet just won't outlive the page.
  }
  const pet = saved ? advance(saved, now) : newPet(randomSeed(), now);
  const session = startSession(pet, now, Math.random());
  // It finished its sleep while you were away.
  if (saved?.sleeping && !pet.sleeping) {
    return { ...session, message: message('woke', generateTraits(pet.seed).name, Math.random()) };
  }
  return session;
}

function Device() {
  const [s, dispatch] = useReducer(update, undefined, load);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now(), roll: Math.random() }), TICK_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s.pet));
    } catch {
      // Storage blocked or full; nothing to do.
    }
  }, [s.pet]);

  const { pet } = s;
  const traits = generateTraits(pet.seed);
  const petMood = mood(pet);
  const careable = canCare(pet, s.now);
  const progress = Math.min((s.now - s.messageAt) / MESSAGE_MS, 1);

  const doAction = (action: Action) => dispatch({ type: 'act', action, now: Date.now(), roll: Math.random() });
  const adopt = () => {
    setConfirming(false);
    dispatch({ type: 'new', seed: randomSeed(), now: Date.now(), roll: Math.random() });
  };

  const petClass = pet.sleeping ? 'ac2-sway' : s.bounces > 0 ? 'ac2-bounce' : undefined;

  return (
    <div style={DEVICE}>
      <div style={{ ...ROW, padding: '1.25rem 1.5rem 0.75rem', borderBottom: `1px solid ${C.border}` }}>
        <span style={{ ...MONO, fontSize: '18px', fontWeight: 700, letterSpacing: '0.05em', color: C.accent }}>
          Alien Caretaker
        </span>
        <button
          className="ac2-btn"
          onClick={() => doAction('pause')}
          aria-label={pet.paused ? 'Resume' : 'Pause'}
          style={{ ...SMALL_BUTTON, fontSize: '18px', padding: '3px 8px', lineHeight: 1 }}
        >
          {pet.paused ? '▶️' : '⏸️'}
        </button>
      </div>

      <div
        style={{
          position: 'relative',
          height: '220px',
          margin: '1rem',
          background: C.screen,
          border: `1px solid ${C.border}`,
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <span style={{ ...MONO, position: 'absolute', top: '10px', left: '14px', fontSize: '12px', color: C.muted }}>
          {traits.name}
        </span>
        {pet.paused && (
          <span style={{ ...MONO, position: 'absolute', top: '10px', right: '14px', fontSize: '12px', color: C.muted }}>
            PAUSED
          </span>
        )}
        <div key={pet.sleeping ? 'asleep' : s.bounces} className={petClass} style={{ display: 'flex' }}>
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
              color: C.accent,
              animationDelay: `${i * 0.7}s`,
            }}
          >
            z
          </span>
        ))}
      </div>

      <div
        aria-live="polite"
        style={{
          margin: '0 1rem',
          padding: '0.6rem 1rem',
          minHeight: '42px',
          background: C.surface2,
          border: `1px solid ${C.border}`,
          borderRadius: '10px',
        }}
      >
        <div key={s.messageAt} className="ac2-flash" style={{ fontSize: '15px', fontStyle: 'italic', lineHeight: 1.4 }}>
          {s.message}
        </div>
        <div style={{ marginTop: '6px', height: '2px', background: 'rgba(255,255,255,0.07)', borderRadius: '1px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: C.accent }} />
        </div>
      </div>

      <div style={{ padding: '0.875rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Stat label="Hunger" value={pet.hunger} />
        <Stat label="Happy" value={pet.happiness} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', padding: '0 1rem 1.25rem' }}>
        <ActionButton icon="🍎" label="Feed" disabled={!careable} onClick={() => doAction('feed')} />
        <ActionButton icon="🎮" label="Play" disabled={!careable} onClick={() => doAction('play')} />
        <ActionButton
          icon={pet.sleeping ? '☀️' : '💤'}
          label={pet.sleeping ? 'Wake' : 'Sleep'}
          disabled={pet.paused}
          onClick={() => doAction('sleep')}
        />
      </div>

      <div style={{ ...ROW, gap: '8px', padding: '0.75rem 1rem 1rem', borderTop: `1px solid ${C.border}` }}>
        {confirming ? (
          <>
            <span style={{ ...MONO, fontSize: '12px', color: C.muted }}>Release into the cosmos?</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="ac2-btn" style={SMALL_BUTTON} onClick={() => setConfirming(false)}>Cancel</button>
              <button className="ac2-btn" style={{ ...SMALL_BUTTON, borderColor: C.red, color: C.red }} onClick={adopt}>Yes</button>
            </div>
          </>
        ) : (
          <>
            <button className="ac2-btn ac2-release" style={SMALL_BUTTON} onClick={() => setConfirming(true)}>New pet</button>
            <StatusDot color={pet.sleeping ? C.accent : petMood === 'critical' ? C.red : C.green} urgent={petMood === 'critical'} />
          </>
        )}
      </div>
    </div>
  );
}

function statColor(value: number) {
  return value > 60 ? C.green : value > 30 ? C.yellow : C.red;
}

function Stat({ label, value }: { label: string; value: number }) {
  const v = Math.round(value);
  const text: CSSProperties = { ...MONO, fontSize: '12px', color: C.muted, flexShrink: 0 };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{ ...text, width: '58px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.07)', borderRadius: '3px', overflow: 'hidden' }}
      >
        <div style={{ height: '100%', width: `${v}%`, background: statColor(v), borderRadius: '3px', transition: 'width 0.5s ease, background 0.5s ease' }} />
      </div>
      <span style={{ ...text, width: '38px', textAlign: 'right' }}>{v}%</span>
    </div>
  );
}

function ActionButton({ icon, label, disabled, onClick }: { icon: ReactNode; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      className="ac2-btn ac2-action"
      disabled={disabled}
      onClick={onClick}
      style={{
        background: C.surface2,
        border: `1px solid ${C.border}`,
        borderRadius: '12px',
        padding: '0.7rem 0.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        color: C.text,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <span style={{ fontSize: '20px', lineHeight: 1 }} aria-hidden="true">{icon}</span>
      <span style={{ fontSize: '13px', fontWeight: 600, color: C.muted }}>{label}</span>
    </button>
  );
}

function StatusDot({ color, urgent }: { color: string; urgent: boolean }) {
  return (
    <span
      className="ac2-pulse"
      style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, animationDuration: urgent ? '0.6s' : '2s' }}
    />
  );
}
