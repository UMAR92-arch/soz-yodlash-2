import { Shuffle } from 'lucide-react';
import type { TranslationSet } from '../utils/i18n';

interface SwapControlProps {
  value: number;
  onChange: (nextValue: number) => void;
  t: TranslationSet;
  compact?: boolean;
}

const PRESETS = [0, 25, 50, 75, 100];

export default function SwapControl({ value, onChange, t, compact = false }: SwapControlProps) {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

  const description =
    value === 0
      ? t.swapDescZero
      : value === 100
      ? t.swapDescFull
      : t.swapDescCustom(value);

  return (
    <div
      className="glass-panel"
      style={{
        padding: compact ? '12px 16px' : '16px 20px',
        border: '1px solid rgba(0, 240, 255, 0.18)',
        background: 'rgba(0, 240, 255, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-hud)',
            fontSize: compact ? '0.78rem' : '0.85rem',
            color: 'var(--neon-cyan)',
            fontWeight: 'bold',
          }}
        >
          <Shuffle size={15} />
          <span>{t.swapTitle}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <input
            type="number"
            min={0}
            max={100}
            value={value}
            onChange={(e) => {
              const num = Number(e.target.value);
              onChange(Number.isNaN(num) ? 0 : clamp(num));
            }}
            aria-label={t.swapTitle}
            className="glass-input"
            style={{
              width: '68px',
              padding: '4px 8px',
              fontSize: '0.9rem',
              textAlign: 'center',
              color: value === 0 ? 'var(--text-secondary)' : 'var(--neon-cyan)',
              fontWeight: 'bold',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.9rem',
              color: 'var(--neon-cyan)',
              fontWeight: 'bold',
            }}
          >
            %
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          style={{
            flex: 1,
            minWidth: '160px',
            accentColor: 'var(--neon-cyan)',
            cursor: 'pointer',
          }}
        />

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {PRESETS.map((preset) => {
            const active = value === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                style={{
                  padding: '4px 9px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  border: active
                    ? '1px solid var(--neon-cyan)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                  background: active
                    ? 'rgba(0, 240, 255, 0.16)'
                    : 'rgba(0, 0, 0, 0.35)',
                  color: active ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                  fontWeight: active ? 'bold' : 'normal',
                  transition: 'all 0.2s ease',
                }}
              >
                {preset}%
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ color: value === 100 ? 'var(--neon-success)' : value === 0 ? 'var(--text-secondary)' : '#d6e6ff' }}>
          {description}
        </span>
        {!compact && <span style={{ opacity: 0.75 }}>{t.swapHint}</span>}
      </div>
    </div>
  );
}
