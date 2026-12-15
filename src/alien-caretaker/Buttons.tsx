import type { ReactNode } from 'react';
import { C, MONO } from './styles';

const BADGES = {
  loves: { mark: '♥', color: C.pink, says: 'loves it' },
  hates: { mark: '✕', color: C.red, says: 'hates it' },
  neutral: { mark: '·', color: C.muted, says: "doesn't mind it" },
};

export function ActionButton({ icon, label, badge, disabled, onClick }: {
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

export function BigButton({ label, onClick, color }: { label: string; onClick: () => void; color?: string }) {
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
