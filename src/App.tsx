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

  const timeState = useClockTime({
    motionMode: settings.motionMode,
    hostMode,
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
        />
      )}
    </>
  );
}

export default App;
