import { useState, useCallback } from 'react';
import type { Charge } from './types';
import { FieldCanvas } from './components/FieldCanvas';
import { ControlPanel } from './components/ControlPanel';

let nextId = 0;

export default function App() {
  const [charges, setCharges] = useState<Charge[]>([]);
  const [pendingCharge, setPendingCharge] = useState(1);

  const handleAddCharge = useCallback(
    (x: number, y: number) => {
      setCharges((prev) => [
        ...prev,
        { id: `c${nextId++}`, x, y, q: pendingCharge },
      ]);
    },
    [pendingCharge]
  );

  const handleRemoveCharge = useCallback((id: string) => {
    setCharges((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleClearAll = useCallback(() => setCharges([]), []);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <FieldCanvas
        charges={charges}
        pendingCharge={pendingCharge}
        onAddCharge={handleAddCharge}
      />
      <ControlPanel
        charges={charges}
        pendingCharge={pendingCharge}
        onPendingChargeChange={setPendingCharge}
        onRemoveCharge={handleRemoveCharge}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
