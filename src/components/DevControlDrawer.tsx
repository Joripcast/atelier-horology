import { useEffect, useState } from 'react';
import {
  MAX_BG_DIM,
  MAX_CLOCK_SCALE,
  MAX_OFFSET,
  MIN_BG_DIM,
  MIN_CLOCK_SCALE,
  MIN_OFFSET,
} from '../core/clockMath';
import type { ClockSettings, MotionMode } from '../core/types';
import { CLOCK_DESIGNS, getDesignById } from '../designs/registry';

export interface DevControlDrawerProps {
  settings: ClockSettings;
  onUpdate: (updater: (prev: ClockSettings) => ClockSettings) => void;
  onResetAll: () => void;
  onResetAccent: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  return (
    tagName === 'INPUT' ||
    tagName === 'SELECT' ||
    tagName === 'TEXTAREA' ||
    target.isContentEditable
  );
}

/**
 * Web-mode floating control drawer (automatically hidden in Lively Wallpaper mode).
 * Supports H / Ctrl+Shift+C to toggle and Escape to close.
 */
export function DevControlDrawer({
  settings,
  onUpdate,
  onResetAll,
  onResetAccent,
}: DevControlDrawerProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [simExpanded, setSimExpanded] = useState(false);

  const activeDesign = getDesignById(settings.designId);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        return;
      }

      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'c') {
        event.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'h'
      ) {
        if (isEditableElement(event.target)) {
          return;
        }
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleDesignChange = (nextDesignId: string) => {
    const prevDefaultAccent = activeDesign?.defaultAccentColor;
    const nextDesign = getDesignById(nextDesignId);
    onUpdate((prev) => {
      const shouldSyncAccent =
        !prevDefaultAccent ||
        prev.accentColor.toLowerCase() === prevDefaultAccent.toLowerCase();
      return {
        ...prev,
        designId: nextDesign?.id ?? nextDesignId,
        accentColor:
          shouldSyncAccent && nextDesign ? nextDesign.defaultAccentColor : prev.accentColor,
      };
    });
  };

  const simulateLivelyProperty = (name: string, val: unknown) => {
    const listener = (
      window as unknown as { livelyPropertyListener?: (n: string, v: unknown) => void }
    ).livelyPropertyListener;
    if (typeof listener === 'function') {
      listener(name, val);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-30 rounded-full border border-slate-700/70 bg-slate-900/75 px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition hover:border-slate-500 hover:text-white"
        title="Buka panel kontrol (H atau Ctrl+Shift+C)"
      >
        Atur Jam · H
      </button>
    );
  }

  return (
    <aside
      aria-label="Panel Kontrol Atelier Horology"
      className="fixed top-4 right-4 z-30 w-80 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-slate-700/60 bg-slate-950/85 p-4 text-slate-100 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-slate-100">
            Atelier Horology
          </h1>
          <p className="text-[11px] text-slate-400">
            Pratinjau Web · Tekan <kbd className="rounded bg-slate-800 px-1 text-slate-300">H</kbd> sembunyi
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-lg border border-slate-800 px-2 py-1 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-100"
          aria-label="Sembunyikan panel kontrol"
        >
          Tutup
        </button>
      </div>

      <div className="space-y-3.5 text-xs">
        {/* Pilihan Desain */}
        <div>
          <label htmlFor="design-select" className="mb-1 block font-medium text-slate-300">
            Desain Jam
          </label>
          <select
            id="design-select"
            value={settings.designId}
            onChange={(e) => handleDesignChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-500"
          >
            {CLOCK_DESIGNS.map((design) => (
              <option key={design.id} value={design.id}>
                {design.name}
              </option>
            ))}
          </select>
          {activeDesign && (
            <p className="mt-1 text-[11px] leading-snug text-slate-400">
              {activeDesign.description}
            </p>
          )}
        </div>

        {/* Ukuran Jam */}
        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="scale-slider" className="font-medium text-slate-300">
              Ukuran Jam
            </label>
            <span className="tabular-nums text-slate-400">{settings.clockScale}%</span>
          </div>
          <input
            id="scale-slider"
            type="range"
            min={MIN_CLOCK_SCALE}
            max={MAX_CLOCK_SCALE}
            step={1}
            value={settings.clockScale}
            onChange={(e) =>
              onUpdate((prev) => ({ ...prev, clockScale: Number(e.target.value) }))
            }
            className="w-full accent-sky-400"
          />
        </div>

        {/* Posisi Horizontal & Vertikal */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="mb-1 flex justify-between">
              <label htmlFor="offset-x" className="font-medium text-slate-300">
                Posisi X
              </label>
              <span className="tabular-nums text-slate-400">{settings.offsetX}%</span>
            </div>
            <input
              id="offset-x"
              type="range"
              min={MIN_OFFSET}
              max={MAX_OFFSET}
              step={1}
              value={settings.offsetX}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, offsetX: Number(e.target.value) }))
              }
              className="w-full accent-sky-400"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between">
              <label htmlFor="offset-y" className="font-medium text-slate-300">
                Posisi Y
              </label>
              <span className="tabular-nums text-slate-400">{settings.offsetY}%</span>
            </div>
            <input
              id="offset-y"
              type="range"
              min={MIN_OFFSET}
              max={MAX_OFFSET}
              step={1}
              value={settings.offsetY}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, offsetY: Number(e.target.value) }))
              }
              className="w-full accent-sky-400"
            />
          </div>
        </div>

        {/* Mode Gerak Detik */}
        <div>
          <span className="mb-1 block font-medium text-slate-300">Gerakan Jarum Detik</span>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-900 p-1 border border-slate-800">
            {(
              [
                { value: 'tick', label: 'Detak (Tick)' },
                { value: 'sweep', label: 'Halus (Sweep)' },
              ] as { value: MotionMode; label: string }[]
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdate((prev) => ({ ...prev, motionMode: option.value }))}
                className={`rounded-md py-1 text-xs font-medium transition ${
                  settings.motionMode === option.value
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2 border-t border-slate-800/80 pt-2.5">
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-slate-300">Tampilkan Jarum Detik</span>
            <input
              type="checkbox"
              checked={settings.showSecondHand}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, showSecondHand: e.target.checked }))
              }
              className="h-4 w-4 accent-sky-400"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-slate-300">Tampilkan Tanggal Ringkas</span>
            <input
              type="checkbox"
              checked={settings.showDate}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, showDate: e.target.checked }))
              }
              className="h-4 w-4 accent-sky-400"
            />
          </label>
        </div>

        {/* Warna Aksen */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
          <label htmlFor="accent-color" className="font-medium text-slate-300">
            Warna Aksen
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="accent-color"
              type="color"
              value={settings.accentColor}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, accentColor: e.target.value.toUpperCase() }))
              }
              className="h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent"
            />
            <span className="tabular-nums text-[11px] text-slate-400">
              {settings.accentColor}
            </span>
            <button
              type="button"
              onClick={onResetAccent}
              className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300 transition hover:border-slate-500 hover:text-white"
              title="Kembalikan warna aksen default desain aktif"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Peredupan Latar */}
        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="bg-dim" className="font-medium text-slate-300">
              Peredupan Latar
            </label>
            <span className="tabular-nums text-slate-400">{settings.bgDim}%</span>
          </div>
          <input
            id="bg-dim"
            type="range"
            min={MIN_BG_DIM}
            max={MAX_BG_DIM}
            step={1}
            value={settings.bgDim}
            onChange={(e) =>
              onUpdate((prev) => ({ ...prev, bgDim: Number(e.target.value) }))
            }
            className="w-full accent-sky-400"
          />
        </div>

        {/* Reset Semua */}
        <div className="border-t border-slate-800 pt-2.5">
          <button
            type="button"
            onClick={onResetAll}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Reset ke Default
          </button>
        </div>

        {/* Simulator Lively */}
        <div className="border-t border-slate-800/80 pt-2">
          <button
            type="button"
            onClick={() => setSimExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between text-[11px] font-medium text-slate-400 hover:text-slate-200"
          >
            <span>Simulator Lively Bridge</span>
            <span>{simExpanded ? '−' : '+'}</span>
          </button>
          {simExpanded && (
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => simulateLivelyProperty('designIndex', 0)}
                className="rounded border border-slate-800 bg-slate-900/80 px-2 py-1 text-[10px] text-slate-300 hover:border-slate-600"
              >
                Lively: Transit
              </button>
              <button
                type="button"
                onClick={() => simulateLivelyProperty('designIndex', 1)}
                className="rounded border border-slate-800 bg-slate-900/80 px-2 py-1 text-[10px] text-slate-300 hover:border-slate-600"
              >
                Lively: Nocturne
              </button>
              <button
                type="button"
                onClick={() => simulateLivelyProperty('designIndex', 2)}
                className="rounded border border-slate-800 bg-slate-900/80 px-2 py-1 text-[10px] text-slate-300 hover:border-slate-600"
              >
                Lively: Horizon
              </button>
              <button
                type="button"
                onClick={() => simulateLivelyProperty('bgDim', 40)}
                className="rounded border border-slate-800 bg-slate-900/80 px-2 py-1 text-[10px] text-slate-300 hover:border-slate-600"
              >
                Lively: Dim 40%
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
