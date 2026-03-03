import type { Charge } from '../types';

interface Props {
  charges: Charge[];
  pendingCharge: number;
  onPendingChargeChange: (q: number) => void;
  onRemoveCharge: (id: string) => void;
  onClearAll: () => void;
}

const panel: React.CSSProperties = {
  width: 270,
  minWidth: 270,
  background: '#0d0d20',
  borderLeft: '1px solid rgba(255,255,255,0.08)',
  display: 'flex',
  flexDirection: 'column',
  padding: '18px 14px',
  gap: 20,
  overflowY: 'auto',
  color: 'white',
  fontFamily: "'Segoe UI', system-ui, sans-serif",
  fontSize: 13,
};

const sectionLabel: React.CSSProperties = {
  margin: '0 0 10px 0',
  fontSize: 11,
  color: 'rgba(255,255,255,0.45)',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  fontWeight: 600,
};

export function ControlPanel({
  charges,
  pendingCharge,
  onPendingChargeChange,
  onRemoveCharge,
  onClearAll,
}: Props) {
  const magnitude = Math.abs(pendingCharge);
  const isPositive = pendingCharge > 0;

  const setMagnitude = (mag: number) =>
    onPendingChargeChange(isPositive ? mag : -mag);

  const setSign = (positive: boolean) =>
    onPendingChargeChange(positive ? magnitude : -magnitude);

  return (
    <div style={panel}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 15, color: '#99bbff', fontWeight: 700, letterSpacing: '0.02em' }}>
          ⚡ Electric Lines of Force
        </h1>
        <p style={{ margin: '6px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: 12, lineHeight: 1.5 }}>
          Click the canvas to place a charge. Field lines are computed in real time.
        </p>
      </div>

      {/* New charge configurator */}
      <div>
        <p style={sectionLabel}>New Charge</p>

        {/* Sign toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <button
            onClick={() => setSign(true)}
            style={{
              flex: 1,
              padding: '9px 0',
              background: isPositive ? 'rgba(255,68,85,0.85)' : 'transparent',
              border: `1.5px solid ${isPositive ? '#ff4455' : 'rgba(255,68,85,0.4)'}`,
              color: isPositive ? 'white' : 'rgba(255,68,85,0.6)',
              borderRadius: 7,
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 20,
              transition: 'all 0.15s',
            }}
            title="Positive charge"
          >
            +
          </button>
          <button
            onClick={() => setSign(false)}
            style={{
              flex: 1,
              padding: '9px 0',
              background: !isPositive ? 'rgba(68,136,255,0.85)' : 'transparent',
              border: `1.5px solid ${!isPositive ? '#4488ff' : 'rgba(68,136,255,0.4)'}`,
              color: !isPositive ? 'white' : 'rgba(68,136,255,0.6)',
              borderRadius: 7,
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 20,
              transition: 'all 0.15s',
            }}
            title="Negative charge"
          >
            −
          </button>
        </div>

        {/* Magnitude */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ color: 'rgba(255,255,255,0.6)' }}>Magnitude</span>
          <span style={{ color: isPositive ? '#ff7788' : '#6699ff', fontWeight: 600 }}>
            {magnitude}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={magnitude}
          onChange={(e) => setMagnitude(parseInt(e.target.value, 10))}
          style={{ width: '100%', accentColor: isPositive ? '#ff4455' : '#4488ff' }}
        />
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 3,
          color: 'rgba(255,255,255,0.25)',
          fontSize: 11,
        }}>
          {[1, 2, 3, 4, 5].map((v) => <span key={v}>{v}</span>)}
        </div>

        {/* Preview badge */}
        <div style={{
          marginTop: 12,
          padding: '7px 10px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <div style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            background: isPositive ? '#ff4455' : '#4488ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 14,
            flexShrink: 0,
            border: '1.5px solid rgba(255,255,255,0.5)',
          }}>
            {isPositive ? '+' : '−'}
          </div>
          <span style={{ color: 'rgba(255,255,255,0.5)' }}>
            Will place&nbsp;
            <strong style={{ color: 'white' }}>q = {isPositive ? '+' : ''}{pendingCharge}</strong>
          </span>
        </div>
      </div>

      {/* Charge list */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <p style={{ ...sectionLabel, margin: 0 }}>
            Charges&nbsp;
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>({charges.length})</span>
          </p>
          {charges.length > 0 && (
            <button
              onClick={onClearAll}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,80,80,0.4)',
                color: 'rgba(255,100,100,0.7)',
                borderRadius: 4,
                padding: '2px 9px',
                cursor: 'pointer',
                fontSize: 11,
              }}
            >
              Clear all
            </button>
          )}
        </div>

        {charges.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', margin: '28px 0', fontSize: 12 }}>
            No charges placed yet
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {charges.map((charge, idx) => {
              const pos = charge.q > 0;
              const col = pos ? '#ff4455' : '#4488ff';
              return (
                <div
                  key={charge.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    background: 'rgba(255,255,255,0.04)',
                    borderRadius: 7,
                    padding: '7px 9px',
                    borderLeft: `3px solid ${col}`,
                  }}
                >
                  <div style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: col,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 14,
                    flexShrink: 0,
                  }}>
                    {pos ? '+' : '−'}
                  </div>
                  <div style={{ flex: 1, lineHeight: 1.5 }}>
                    <div style={{ color: 'rgba(255,255,255,0.85)' }}>
                      #{idx + 1} &nbsp; q = {charge.q > 0 ? '+' : ''}{charge.q}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>
                      ({Math.round(charge.x)}, {Math.round(charge.y)}) px
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveCharge(charge.id)}
                    title="Remove"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255,100,100,0.6)',
                      cursor: 'pointer',
                      fontSize: 18,
                      lineHeight: 1,
                      padding: '0 3px',
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
