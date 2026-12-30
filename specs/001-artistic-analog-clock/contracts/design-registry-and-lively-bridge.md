# Interface Contracts: Design Registry & Lively Bridge

**Feature**: `001-artistic-analog-clock` | **Date**: 2026-12-30

## 1. Design Registry Contract (`src/designs/registry.ts`)

Setiap desain jam wajib didaftarkan ke array terurut `CLOCK_DESIGNS: readonly ClockDesignDefinition[]` dan diekspor bersama helper lookup:

- `CLOCK_DESIGNS`: Sumber kebenaran tunggal urutan desain.
- `getDesignById(id: string): ClockDesignDefinition`: Mengembalikan desain yang cocok atau fallback ke `CLOCK_DESIGNS[0]`.
- `getDesignByIndex(index: number): ClockDesignDefinition`: Mengembalikan desain pada indeks dropdown Lively yang valid atau fallback ke `CLOCK_DESIGNS[0]`.
- **Invarian**:
  - Setiap `id` wajib unik (divalidasi oleh unit test).
  - Setiap komponen desain merender di dalam `<svg viewBox="0 0 1000 1000">` dengan pusat `(500, 500)` dan elemen visual berada pada radius `<= 450`.
  - Saat `showSecondHand === false`, desain wajib menyembunyikan seluruh indikator detik (termasuk titik/busur orbital pada Typographic Horizon).

## 2. Lively Wallpaper Property Bridge (`src/platform/livelyBridge.ts`)

Aplikasi mendaftarkan fungsi global `window.livelyPropertyListener(name: string, val: unknown)` pada saat inisialisasi host.

| Property Name | Input Type (`val`) | Mapping & Clamping |
|---|---|---|
| `designIndex` | `number` (`0..N`) | `getDesignByIndex(Number(val)).id` → memperbarui `designId` (dan `accentColor` ke default desain baru jika belum ada override warna aktif atau sesuai sinkronisasi desain). |
| `clockScale` | `number` (`30..95`) | `clampScale(Number(val))` → memperbarui `clockScale`. |
| `offsetX` | `number` (`-35..35`) | `clampOffset(Number(val))` → memperbarui `offsetX`. |
| `offsetY` | `number` (`-35..35`) | `clampOffset(Number(val))` → memperbarui `offsetY`. |
| `motionMode` | `number` (`0` \| `1`) | `0` → `'tick'`, `1` → `'sweep'`. Nilai di luar `{0, 1}` diabaikan atau fallback ke `'tick'`. |
| `showSecondHand` | `boolean` | `Boolean(val)` → memperbarui `showSecondHand`. |
| `showDate` | `boolean` | `Boolean(val)` → memperbarui `showDate`. |
| `accentColor` | `string` (Hex) | String hex valid (`^#[0-9A-Fa-f]{6}$`) → memperbarui `accentColor`. |
| `bgDim` | `number` (`0..70`) | `clampBgDim(Number(val))` → memperbarui `bgDim`. |

## 3. Host Detection Contract (`src/platform/hostDetection.ts`)

Urutan evaluasi penentuan `HostMode` (`'lively' | 'web'`):
1. Jika flag build `import.meta.env.VITE_HOST_MODE === 'lively'`, kembalikan `'lively'`.
2. Jika parameter query URL `?host=lively` aktif, kembalikan `'lively'`.
3. Jika parameter query URL `?host=web` aktif, kembalikan `'web'`.
4. Default: `'web'`.
