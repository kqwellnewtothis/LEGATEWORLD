import { useCallback, useMemo, useRef, useState } from 'react';
import { HudOverlay } from './components/HudOverlay';
import { WorldCanvas, type WorldCanvasHandle } from './components/WorldCanvas';
import type { ZoneDef, ZoneId } from './world/types';

export function App() {
  const canvasRef = useRef<WorldCanvasHandle | null>(null);
  const [currentZone, setCurrentZone] = useState<ZoneDef | null>(null);
  const [isOverview, setIsOverview] = useState(false);
  const [isPanned, setIsPanned] = useState(false);

  const isHostMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('host') === 'true';
  }, []);

  const handleToggleOverview = useCallback(() => {
    canvasRef.current?.setOverview(!isOverview);
  }, [isOverview]);

  const handleRecenter = useCallback(() => {
    canvasRef.current?.recenter();
  }, []);

  const handleJumpToZone = useCallback((zoneId: ZoneId) => {
    canvasRef.current?.jumpToZone(zoneId);
  }, []);

  return (
    <main className="app-shell">
      <WorldCanvas
        ref={canvasRef}
        isHostMode={isHostMode}
        onZoneChange={setCurrentZone}
        onOverviewChange={setIsOverview}
        onPannedChange={setIsPanned}
      />
      <HudOverlay
        currentZone={currentZone}
        isOverview={isOverview}
        isPanned={isPanned}
        isHostMode={isHostMode}
        onToggleOverview={handleToggleOverview}
        onRecenter={handleRecenter}
        onJumpToZone={handleJumpToZone}
      />
    </main>
  );
}

export default App;
