import { useCallback, useEffect, useState } from 'react';
import { ClockViewport } from './components/ClockViewport';
import { DevControlDrawer } from './components/DevControlDrawer';
import type { ClockSettings, HostMode } from './core/types';
import { useClockTime } from './core/useClockTime';
import { getDesignById } from './designs/registry';
import { detectHostMode } from './platform/hostDetection';
import { registerLivelyBridge } from './platform/livelyBridge';
import {
  loadInitialSettings,
  resetAccentColor,
  resetToDefaults,
  saveWebSettings,
} from './platform/settingsAdapter';

export function App() {
  const [hostMode] = useState<HostMode>(() => detectHostMode());
  const [settings, setSettings] = useState<ClockSettings>(() => loadInitialSettings(hostMode));
  const [simulatedMidnightOffsetMs, setSimulatedMidnightOffsetMs] = useState<number | null>(null);
  const [simMode, setSimMode] = useState<'countdown' | 'pre-anthem' | null>(null);

  const timeState = useClockTime({
    motionMode: settings.motionMode,
    hostMode,
    simulatedMidnightOffsetMs,
  });

  const activeDesign = getDesignById(settings.designId);

  useEffect(() => {
    saveWebSettings(settings, hostMode);
  }, [settings, hostMode]);

  const handleUpdate = useCallback((updater: (prev: ClockSettings) => ClockSettings) => {
    setSettings((prev) => updater(prev));
  }, []);

  useEffect(() => {
    return registerLivelyBridge(handleUpdate);
  }, [handleUpdate]);

  const handleResetAll = useCallback(() => {
    setSettings(resetToDefaults());
  }, []);

  const handleResetAccent = useCallback(() => {
    setSettings((prev) => resetAccentColor(prev));
  }, []);

  const handleToggleMidnightSim = useCallback(() => {
    setSimulatedMidnightOffsetMs((prev) => {
      if (prev !== null && simMode === 'countdown') {
        setSimMode(null);
        return null;
      }
      setSimMode('countdown');
      const targetStart = new Date(2026, 11, 31, 23, 59, 0, 0).getTime();
      return targetStart - Date.now();
    });
  }, [simMode]);

  const handleTogglePreAnthemSim = useCallback(() => {
    setSimulatedMidnightOffsetMs((prev) => {
      if (prev !== null && simMode === 'pre-anthem') {
        setSimMode(null);
        return null;
      }
      setSimMode('pre-anthem');
      const targetStart = new Date(2026, 11, 31, 23, 56, 2, 0).getTime();
      return targetStart - Date.now();
    });
  }, [simMode]);

  if (!activeDesign) {
    return null;
  }

  return (
    <>
      <ClockViewport design={activeDesign} settings={settings} timeState={timeState} />
      {hostMode === 'web' && (
        <DevControlDrawer
          settings={settings}
          onUpdate={handleUpdate}
          onResetAll={handleResetAll}
          onResetAccent={handleResetAccent}
          isSimulatingMidnight={simMode === 'countdown'}
          onToggleMidnightSim={handleToggleMidnightSim}
          isSimulatingPreAnthem={simMode === 'pre-anthem'}
          onTogglePreAnthemSim={handleTogglePreAnthemSim}
        />
      )}
    </>
  );
}

export default App;
