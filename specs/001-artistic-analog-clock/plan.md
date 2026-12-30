# Implementation Plan: Atelier Horology — Jam Analog Artistik & Lively Wallpaper

**Branch**: `001-artistic-analog-clock` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

Membangun aplikasi web jam analog artistik **Atelier Horology** dengan arsitektur modular berbasis **Design Registry** (`Transit Chronometer`, `Nocturne Astrolabe`, `Typographic Horizon`), mesin waktu presisi hemat daya (`Tick` 1 detik & `Sweep` terkontrol dengan `document.visibilitychange`), kanvas vektor SVG `viewBox="0 0 1000 1000"`, kontrol pratinjau mode Web (`DevControlDrawer`), serta paket ekspor statis offline-first untuk Lively Wallpaper (`dist-lively/`) yang tersinkronisasi otomatis dengan katalog desain.

## Technical Context

**Language/Version**: TypeScript 5.x + React 18/19 (ESM)
**Primary Dependencies**: Vite, Tailwind CSS, `@fontsource/barlow-condensed`, `@fontsource/figtree`
**Storage**: `localStorage` browser (khusus mode Web); mode Lively Wallpaper murni membaca properti dari `LivelyProperties.json` / `window.livelyPropertyListener`
**Testing**: Vitest (unit test untuk `clockMath.ts`, formatter `DDD DD`, clamping batas, `livelyBridge.ts`, dan validasi `registry.ts`)
**Target Platform**: Browser Web modern (mode pratinjau) & Lively Wallpaper Windows / WebView2 (mode produksi desktop offline)
**Project Type**: Single-page static web application & Lively Wallpaper package
**Performance Goals**: `Tick` = 1 pembaruan/detik selaras awal detik; `Sweep` = `requestAnimationFrame` dibatasi `30 fps` default di Lively (`60 fps` maksimal di Web); loop berhenti saat `document.hidden === true` dan *resync* `Date.now()` saat aktif kembali; respons perubahan properti < 100 ms
**Constraints**: Offline-first tanpa CDN eksternal; path aset relatif (`./`, `base: './'`); tanpa filter SVG berat (`feGaussianBlur` / `drop-shadow` berlapis) sebagai default; seluruh label UI & dokumentasi operasional dalam Bahasa Indonesia
**Scale/Scope**: 3 desain jam awal dengan arsitektur registry terbuka untuk desain ke-4+, 9 properti konfigurasi inti (`ClockSettings`), dukungan rasio layar 16:9, 16:10, ultrawide, hingga vertikal

## Constitution Check

*GATE: Evaluasi kepatuhan terhadap `.specify/memory/constitution.md` v1.0.0.*

| Prinsip Konstitusi | Status | Implementasi dalam Rencana |
|---|---|---|
| **I. Disiplin Desain Grafis, Tipografi & Signage** | PASS | Seluruh desain memakai `<svg viewBox="0 0 1000 1000">`, pusat `(500, 500)`, radius aman `<= 450`, font lokal `Barlow Condensed` & `Figtree` dengan `tabular-nums`, palet gelap low-glare, kontras WCAG AA/AAA. |
| **II. Ekstensibilitas via Design Registry** | PASS | Kontrak `ClockDesignDefinition` di `src/core/types.ts` dan katalog terpusat `src/designs/registry.ts` menjadi satu-satunya sumber untuk UI Web dan generator `LivelyProperties.json`. |
| **III. Offline-First & Portabilitas Ekspor** | PASS | `base: './'` di `vite.config.ts`, font lokal `@fontsource/*`, tanpa CDN eksternal, dan paket `dist-lively/` lengkap dengan `LivelyInfo.json` (`IsAbsolutePath: false`). |
| **IV. Efisiensi Wallpaper 24/7** | PASS | Mode `tick` selaras awal detik, mode `sweep` FPS-capped (`30 fps` Lively / `60 fps` Web), pause otomatis saat `document.hidden === true`, dan tanpa `feGaussianBlur`/`drop-shadow` berlapis default. |
| **V. Dual-Host Bersih & Isolasi Kontrol** | PASS | Deteksi host via `VITE_HOST_MODE=lively` + fallback `?host=lively`; `DevControlDrawer` tersembunyi otomatis di mode Lively dan `localStorage` diisolasi hanya untuk mode Web. |
| **VI. Kualitas & Bahasa** | PASS | Unit test Vitest untuk `clockMath.ts`, formatter `DDD DD`, clamping, bridge Lively, dan keunikan ID registry; UI/dokumen operasional berbahasa Indonesia, kode/tipe berbahasa Inggris. |

## Project Structure

### Documentation (this feature)

```text
specs/001-artistic-analog-clock/
├── plan.md              # Dokumen rencana arsitektur ini
├── research.md          # Keputusan teknis & alternatif (Phase 0)
├── data-model.md        # Skema ClockSettings, ClockDesignDefinition, & manifest Lively (Phase 1)
├── quickstart.md        # Panduan dev, uji offline, simulasi Console, & tambah desain ke-4 (Phase 1)
└── contracts/
    └── design-registry-and-lively-bridge.md
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── types.ts                 # ClockDesignDefinition, ClockDesignProps, ClockPalette, DateSlotSpec
│   ├── clockMath.ts             # Sudut jarum, formatter DDD DD (ID), clamp scale/offset/bgDim
│   └── useClockTime.ts          # Engine waktu tick/sweep + FPS cap + visibilitychange resync
├── designs/
│   ├── registry.ts              # Katalog terpusat CLOCK_DESIGNS & helper lookup
│   ├── transit-chronometer/
│   │   ├── index.tsx
│   │   └── tokens.ts
│   ├── nocturne-astrolabe/
│   │   ├── index.tsx
│   │   └── tokens.ts
│   └── typographic-horizon/
│       ├── index.tsx
│       └── tokens.ts
├── components/
│   ├── ClockViewport.tsx        # Kontainer 1:1 proporsional, translate(offsetX%, offsetY%), overlay bgDim
│   └── DevControlDrawer.tsx     # Panel kontrol mengambang mode Web + simulator Lively
├── platform/
│   ├── hostDetection.ts         # Deteksi mode 'web' vs 'lively' (VITE_HOST_MODE + ?host= override)
│   ├── settingsAdapter.ts       # ClockSettings state, localStorage (Web only), Reset ke Default
│   └── livelyBridge.ts          # window.livelyPropertyListener(name, val) + pemetaan indeks
├── App.tsx
├── main.tsx
└── index.css                    # Import @fontsource lokal & Tailwind

scripts/
└── build-lively.mjs             # Generator dist-lively/ + sinkronisasi LivelyProperties.json dari registry

tests/
├── clockMath.test.ts            # Unit test sudut jarum, rollover 12/24h, formatter DDD DD, clamping
├── registry.test.ts             # Unit test keunikan ID, kelengkapan metadata, & validasi dateSlot
└── livelyBridge.test.ts         # Unit test pemetaan dropdown index, motionMode, & clamping bridge
```

**Structure Decision**: Aplikasi frontend tunggal berbasis Vite + React + TypeScript dengan pemisahan tegas antara `core` (mesin waktu & matematika), `designs` (katalog modular), `components` (viewport & drawer), dan `platform` (adapter dual-host & bridge Lively).

## Spesifikasi Vektor SVG, Ketebalan Stroke & Kontras

Seluruh desain memakai `<svg viewBox="0 0 1000 1000">`, titik pusat `(500, 500)`, radius elemen visual maksimal `<= 450` (margin aman `>= 50` unit), dan `font-variant-numeric: tabular-nums` pada teks angka/tanggal.

| Desain | Latar | Primer | Aksen Default | Rasio Kontras Primer / Aksen | Stroke & Geometri Kunci | Slot Tanggal (`DDD DD`) |
|---|---|---|---|---|---|---|
| **Transit Chronometer** | `#0D131A` | `#F1F5F9` | `#14B8A6` | `~16.9:1` / `~7.6:1` | Ring lintasan menit `r=430` (`strokeWidth=2`), tick menit `1.5px`, baton jam `10px–12px`, jarum jam `14px`, menit `9px`, detik *lollipop* `3px` + counterweight `r=14` | `(500, 680)` |
| **Nocturne Astrolabe** | `#070B14` | `#CBD5E1` | `#D4AF37` | `~13.4:1` / `~9.3:1` | Cincin konsentris tipis `r=435, 360, 220` (`strokeWidth=1.25–1.5`), indeks radial astrolabe `2px–3px`, jarum *sword/dauphine* poligonal low-glare, detik tipis `2px` | `(500, 660)` |
| **Typographic Horizon** | `#111827` | `#F8FAFC` | `#0EA5E9` | `~17.2:1` / `~6.6:1` | *Split-ring arc* `r=405` (`strokeWidth=4`), angka kardinal `12–3–6–9` (`Barlow Condensed`, `fontSize=84` pada `r≈340`), indikator detik titik/busur orbital di `r=435` (disembunyikan penuh saat `showSecondHand=false`) | `(665, 500)` — berjarak aman dari angka `3` (`x≈810–840`) |

## Rencana Pengujian Unit (Vitest)

1. **`tests/clockMath.test.ts`**:
   - Sudut jarum jam pada `00:00:00`, `03:00:00`, `12:00:00`, `15:30:00`, dan rollover `23:59:59 -> 00:00:00`.
   - Sudut jarum menit (dengan progresi detik) dan jarum detik untuk mode `tick` (diskret 6°/detik) vs `sweep` (kontinu dengan milidetik).
   - Formatter tanggal ringkas Bahasa Indonesia `DDD DD` kapital (`MIN`, `SEN`, `SEL`, `RAB`, `KAM`, `JUM`, `SAB` + 2 digit tanggal).
   - Clamping `clockScale` (`30–95`), `offsetX`/`offsetY` (`-35–35` + batas dinamis), dan `bgDim` (`0–70`).
2. **`tests/registry.test.ts`**:
   - Memastikan `CLOCK_DESIGNS` tidak kosong, seluruh `id` unik, `defaultAccentColor` berupa hex valid, `dateSlot` berada dalam radius aman kanvas, dan `getDesignById` / `getDesignByIndex` melakukan fallback aman.
3. **`tests/livelyBridge.test.ts`**:
   - Menguji pemetaan seluruh 9 properti `window.livelyPropertyListener(name, val)`, konsistensi indeks `designIndex` terhadap `CLOCK_DESIGNS`, pemetaan `motionMode` (`0 -> 'tick'`, `1 -> 'sweep'`), dan clamping nilai di luar batas.

## Complexity Tracking

> Tidak ada pelanggaran terhadap `.specify/memory/constitution.md`; seluruh arsitektur mengikuti prinsip kesederhanaan, modularitas, dan efisiensi.
