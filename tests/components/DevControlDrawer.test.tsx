import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { DevControlDrawer } from '../../src/components/DevControlDrawer';
import type { ClockSettings } from '../../src/core/types';
import { getDefaultSettings, resetAccentColor, resetToDefaults } from '../../src/platform/settingsAdapter';

describe('DevControlDrawer & Dual-Host Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    window.history.replaceState({}, '', '/');
  });

  it('toggles with H and Ctrl+Shift+C, closes on Escape, and ignores H inside inputs', async () => {
    const user = userEvent.setup();
    let state: ClockSettings = getDefaultSettings();
    const update = (updater: (prev: ClockSettings) => ClockSettings) => {
      state = updater(state);
    };

    render(
      <DevControlDrawer
        settings={state}
        onUpdate={update}
        onResetAll={() => {
          state = resetToDefaults();
        }}
        onResetAccent={() => {
          state = resetAccentColor(state);
        }}
      />,
    );

    expect(screen.getByLabelText('Panel Kontrol Atelier Horology')).toBeInTheDocument();

    // Pressing H inside <select> must NOT close the drawer
    const designSelect = screen.getByLabelText('Desain Jam');
    designSelect.focus();
    await user.keyboard('h');
    expect(screen.getByLabelText('Panel Kontrol Atelier Horology')).toBeInTheDocument();

    // Blur input and press H -> closes drawer and shows reopen chip
    (document.activeElement as HTMLElement)?.blur();
    await user.keyboard('h');
    expect(screen.queryByLabelText('Panel Kontrol Atelier Horology')).not.toBeInTheDocument();
    expect(screen.getByText(/Atur Jam/i)).toBeInTheDocument();

    // Ctrl+Shift+C reopens drawer
    await user.keyboard('{Control>}{Shift>}C{/Shift}{/Control}');
    expect(screen.getByLabelText('Panel Kontrol Atelier Horology')).toBeInTheDocument();

    // Escape closes drawer
    await user.keyboard('{Escape}');
    expect(screen.queryByLabelText('Panel Kontrol Atelier Horology')).not.toBeInTheDocument();
  });

  it('updates settings via controls and handles reset actions', async () => {
    const user = userEvent.setup();
    render(<App />);

    const designSelect = screen.getByLabelText('Desain Jam') as HTMLSelectElement;
    await user.selectOptions(designSelect, 'typographic-horizon');
    expect(designSelect.value).toBe('typographic-horizon');

    const dateCheckbox = screen.getByLabelText('Tampilkan Tanggal Ringkas') as HTMLInputElement;
    await user.click(dateCheckbox);
    expect(dateCheckbox.checked).toBe(true);

    const resetAllBtn = screen.getByRole('button', { name: 'Reset ke Default' });
    await user.click(resetAllBtn);
    expect((screen.getByLabelText('Desain Jam') as HTMLSelectElement).value).toBe(
      'transit-chronometer',
    );
    expect((screen.getByLabelText('Tampilkan Tanggal Ringkas') as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it('completely hides DevControlDrawer and reopen chip in Lively mode', () => {
    window.history.replaceState({}, '', '/?host=lively');
    render(<App />);

    expect(screen.queryByLabelText('Panel Kontrol Atelier Horology')).not.toBeInTheDocument();
    expect(screen.queryByText(/Atur Jam/i)).not.toBeInTheDocument();
  });
});
