# Tasks: Atelier Horology — Jam Analog Artistik & Lively Wallpaper

**Input**: Design documents from `specs/001-artistic-analog-clock/`
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/design-registry-and-lively-bridge.md](./contracts/design-registry-and-lively-bridge.md)

**Tests**: Unit test Vitest WAJIB dibuat sesuai Prinsip VI Konstitusi untuk `clockMath.ts`, formatter `DDD DD`, clamping batas nilai, `registry.ts`, dan `livelyBridge.ts`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Dapat dijalankan paralel (file berbeda, tidak ada ketergantungan pada task yang belum selesai)
- **[Story]**: Pemetaan ke User Story di `spec.md` (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- **Fase 1, Fase 2, dan Fase 6**: Infrastruktur bersama / polish (tanpa label `[US#]`)

---

## Fase 1: Setup, Font Lokal & Kontrak Inti

**Purpose**: Inisialisasi proyek React + TypeScript + Vite + Tailwind CSS + Vitest, konfigurasi build offline-first relatif (`./`), bundling font lokal, dan definisi kontrak tipe inti.

- [X] T001 Inisialisasi proyek Vite + React + TypeScript dengan dependensi `tailwindcss`, `vitest`, `@testing-library/react`, `@fontsource/barlow-condensed`, dan `@fontsource/figtree` di `package.json` dan `tsconfig.json`
- [X] T002 Konfigurasi `vite.config.ts` dengan `base: './'` (tanpa referensi path absolut `/assets/...`), dukungan `VITE_HOST_MODE`, serta konfigurasi Vitest di `vitest.config.ts`
- [X] T003 [P] Konfigurasi Tailwind CSS dan impor font geometris lokal (`@fontsource/barlow-condensed` dan `@fontsource/figtree`, tanpa CDN eksternal) serta utilitas `tabular-nums` di `src/index.css`
- [X] T004 [P] Definisikan kontrak tipe inti (`MotionMode`, `HostMode`, `ClockPalette`, `DateSlotSpec`, `ClockDesignProps`, `ClockDesignDefinition` termasuk `dateSlot`, `defaultAccentColor`, `defaultScale`, dan `ClockSettings` untuk `designId`, `clockScale`, `offsetX`, `offsetY`, `motionMode`, `showSecondHand`, `showDate`, `accentColor`, `bgDim`) merujuk `data-model.md` (`ClockDesignDefinition`, `ClockSettings`) di `src/core/types.ts`

**Checkpoint**: Kerangka proyek, build relatif `./`, font lokal, dan kontrak tipe inti siap.

---

## Fase 2: Clock Engine, Registry & Unit Test

**Purpose**: Mesin waktu hemat daya 24/7, kalkulasi sudut & clamping, katalog registry terpusat, dan unit test inti (memenuhi `CHK020` & Prinsip VI Konstitusi).

**⚠️ CRITICAL**: Seluruh desain jam dan UI bergantung pada selesainya fase ini.

- [X] T005 Implementasikan `src/core/clockMath.ts`: perhitungan sudut jarum jam/menit/detik (termasuk rollover 12/24 jam dan mode `tick` vs `sweep`), formatter tanggal ringkas Bahasa Indonesia `DDD DD` kapital (`MIN`–`SAB` + 2 digit), serta fungsi clamping untuk `ClockSettings.clockScale` (`30–95`), `ClockSettings.offsetX` / `ClockSettings.offsetY` (`-35–35` + batas dinamis viewport), dan `ClockSettings.bgDim` (`0–70`) sesuai `data-model.md`
- [X] T006 Implementasikan `src/core/useClockTime.ts`: mode `sweep` berbasis `requestAnimationFrame` dengan FPS cap `30` default di mode Lively dan hingga `60` di mode Web, mode `tick` dijadwalkan selaras awal milidetik detik berikutnya (`1` pembaruan/detik), serta listener `document.visibilitychange` yang menghentikan loop saat `document.hidden === true` dan langsung *resync* ke `Date.now()` saat aktif kembali
- [X] T007 Buat struktur katalog terpusat `CLOCK_DESIGNS`, `getDesignById`, dan `getDesignByIndex` di `src/designs/registry.ts` sesuai kontrak `contracts/design-registry-and-lively-bridge.md`
- [X] T008 [P] Tulis unit test Vitest untuk `clockMath.ts` (sudut jam/menit/detik, rollover 12/24 jam, formatter `DDD DD`, clamp `clockScale`, `offsetX`/`offsetY`, `bgDim`) di `tests/clockMath.test.ts`
- [X] T009 [P] Tulis unit test Vitest untuk validasi keunikan `ClockDesignDefinition.id`, validitas hex `ClockDesignDefinition.defaultAccentColor`, koordinat `ClockDesignDefinition.dateSlot`, serta fallback `getDesignById` / `getDesignByIndex` di `tests/registry.test.ts`

**Checkpoint**: Engine waktu, matematika sudut/clamping, dan unit test dasar berjalan lulus.

---

## Fase 3: Tiga Desain Jam Analog SVG (`US1` & `US4`) 🎯 MVP

**Goal**: Menghadirkan 3 desain jam analog artistik di atas kanvas `<svg viewBox="0 0 1000 1000">` berpusat `(500, 500)` dengan radius aman `<= 450` (`CHK002`), tanpa filter SVG berat default (`feGaussianBlur` / `drop-shadow` berlapis), menghormati `showSecondHand`, `showDate` (`DDD DD` dengan `tabular-nums`), dan `accentColor` (`CHK009`, `CHK010`).

**Independent Test**: Render masing-masing desain pada berbagai ukuran viewport (16:9, 16:10, ultrawide, vertikal), verifikasi perbedaan karakter visual, akurasi sudut jarum, posisi `dateSlot`, serta hilangnya seluruh elemen detik saat `showSecondHand={false}`.

- [X] T010 [P] [US1] Implementasikan token (`#0D131A` latar, `#F1F5F9` primer, `#14B8A6` aksen default, `dateSlot` di `(500, 680)`) di `src/designs/transit-chronometer/tokens.ts` dan komponen SVG `viewBox="0 0 1000 1000"` (minute rail track, baton geometris, jarum jam/menit tegas, jarum detik ujung cakram *lollipop*, tanggal `DDD DD` `tabular-nums`) di `src/designs/transit-chronometer/index.tsx`
- [X] T011 [P] [US1] Implementasikan token (`#070B14` latar, `#CBD5E1` primer, `#D4AF37` aksen default, `dateSlot` di `(500, 660)`) di `src/designs/nocturne-astrolabe/tokens.ts` dan komponen SVG `viewBox="0 0 1000 1000"` (cincin konsentris halus, indeks radial astrolabe, jarum *sword/dauphine* low-glare, tanggal `DDD DD` `tabular-nums`) di `src/designs/nocturne-astrolabe/index.tsx`
- [X] T012 [P] [US1] Implementasikan token (`#111827` latar, `#F8FAFC` primer, `#0EA5E9` aksen default, `dateSlot` di `(665, 500)`) di `src/designs/typographic-horizon/tokens.ts` dan komponen SVG `viewBox="0 0 1000 1000"` (*split-ring arc*, angka kardinal `12–3–6–9` memakai `Barlow Condensed`/`Figtree` `tabular-nums`, penunjuk detik titik/busur orbital yang tersembunyi penuh saat `showSecondHand=false`, jarak aman tanggal dari angka `3`) di `src/designs/typographic-horizon/index.tsx`
- [X] T013 [US1] Daftarkan `transit-chronometer`, `nocturne-astrolabe`, dan `typographic-horizon` secara berurutan ke `CLOCK_DESIGNS` di `src/designs/registry.ts` (sekaligus memverifikasi kesiapan penambahan desain ke-4 untuk `[US4]`)

**Checkpoint**: Ketiga desain jam tampil akurat, tajam, kontras terjaga, dan lulus uji `tests/registry.test.ts`.

---

## Fase 4: Viewport Skala/Posisi & Kontrol Web (`US1` & `US2`)

**Goal**: Menyediakan `ClockViewport` proporsional 1:1 dengan overlay `bgDim`, adaptor preferensi mode Web (`localStorage` + Reset ke Default), serta panel kontrol mengambang `DevControlDrawer` dengan shortcut keyboard (`CHK008`, `CHK015`).

**Independent Test**: Buka aplikasi di browser mode Web, ubah semua 8 opsi kustomisasi, uji shortcut `H` / `Ctrl+Shift+C` dan `Escape`, uji tombol "Reset ke Default", lalu muat ulang halaman untuk memastikan persistensi `localStorage`.

- [X] T014 [US1] Implementasikan `src/components/ClockViewport.tsx`: kontainer persegi `aspect-ratio: 1 / 1` berukuran `calc(min(100vw, 100vh) * (clockScale / 100))` (default `ClockSettings.clockScale = 72`), pergeseran `transform: translate(offsetX%, offsetY%)` dengan batas aman dinamis, dan overlay peredupan hitam semi-transparan `ClockSettings.bgDim` (`0%–70%`, step `1%`, default `0%`) di atas latar kanvas desain
- [X] T015 [US2] Implementasikan `src/platform/settingsAdapter.ts`: pengelolaan state `ClockSettings` sesuai `data-model.md`, persistensi `localStorage` khusus mode Web dengan fallback aman saat JSON korup, serta aksi `resetToDefault` yang mengembalikan warna aksen ke `defaultAccentColor` desain aktif
- [X] T016 [US2] Implementasikan `src/components/DevControlDrawer.tsx`: panel kontrol mengambang mode Web berbahasa Indonesia untuk seluruh 8 opsi kustomisasi, tombol "Reset ke Default", toggle tombol + shortcut `H` / `Ctrl+Shift+C` (mengabaikan `H` saat fokus di `input`/`select`/`textarea`) dan `Escape` untuk menutup, serta bagian simulator cepat `window.livelyPropertyListener`
- [X] T017 [US2] Integrasikan `useClockTime`, `ClockViewport`, `settingsAdapter`, dan `DevControlDrawer` (hanya dirender pada mode Web) di `src/App.tsx` dan `src/main.tsx`

**Checkpoint**: Mode Web Standalone berfungsi penuh sebagai MVP interaktif dengan pratinjau langsung dan persistensi lokal.

---

## Fase 5: Lively Bridge & Packaging `dist-lively/` (`US3` & `US4`)

**Goal**: Mengisolasi mode Lively Wallpaper agar bersih tanpa drawer/konflik `localStorage`, menghubungkan `window.livelyPropertyListener` untuk pembaruan live tanpa reload, dan mengotomatisasi build paket `dist-lively/` yang sinkron dengan `registry.ts` (`CHK018`, `CHK019`).

**Independent Test**: Jalankan `npm run build:lively`, verifikasi isi `dist-lively/` (`index.html`, `./assets/`, `LivelyInfo.json`, `LivelyProperties.json`), lalu uji di browser dengan `?host=lively` dan simulasi Console `window.livelyPropertyListener`.

- [X] T018 [P] [US3] Implementasikan `src/platform/hostDetection.ts` untuk mendeteksi mode `'lively'` via `VITE_HOST_MODE=lively` dan fallback parameter query `?host=lively` (tidak hanya mengandalkan `Arguments`) sesuai `contracts/design-registry-and-lively-bridge.md`
- [X] T019 [US3] Implementasikan `src/platform/livelyBridge.ts`: daftarkan `window.livelyPropertyListener(name, val)` dengan pemetaan indeks angka `designIndex` ke `designId` dari `src/designs/registry.ts`, `motionMode` (`0 -> 'tick'`, `1 -> 'sweep'`), serta clamping nilai sesuai `data-model.md` (`ClockSettings`), dan pastikan mode Lively mengabaikan `localStorage` di `src/platform/settingsAdapter.ts`
- [X] T020 [P] [US3] Tulis unit test Vitest untuk seluruh pemetaan properti dan clamping `window.livelyPropertyListener` di `tests/livelyBridge.test.ts`
- [X] T021 [P] [US3] Siapkan template/generator metadata `LivelyInfo.json` (`Author: "Abid Zhorif"`, `Type: 1`, `FileName: "index.html"`, `IsAbsolutePath: false`) dan struktur dasar `LivelyProperties.json` merujuk `data-model.md` di `scripts/lively-templates.ts`
- [X] T022 [US4] Implementasikan skrip build `scripts/build-lively.mjs` dan tambahkan `"build:lively"` ke `package.json` untuk menjalankan `VITE_HOST_MODE=lively vite build --outDir dist-lively`, menyalin aset Lively, dan menyinkronkan `designIndex.items` otomatis dari `src/designs/registry.ts` (menggunakan impor modul/metadata langsung, bukan regex rapuh)

**Checkpoint**: Paket `dist-lively/` terbangun bersih dengan aset relatif `./` dan daftar desain tersinkronisasi otomatis.

---

## Fase 6: Verifikasi, Optimasi & Dokumentasi

**Purpose**: Audit offline-first & performa lintas rasio layar, penyediaan panduan/slot aset pratinjau Lively, dan dokumentasi operasional Bahasa Indonesia.

- [X] T023 Jalankan `npm test` dan `npm run build:lively`, lalu audit `dist-lively/index.html` dan seluruh bundel untuk memastikan tidak ada path `/assets/...` absolut maupun permintaan CDN eksternal saat diuji pada mode DevTools Offline
- [X] T024 Verifikasi visual & tata letak lintas rasio layar 16:9 (1080p/2K), ultrawide (21:9), dan vertikal (9:16) pada skala `30%`, `72%`, dan `95%` dengan offset `-35%` s.d. `+35%`, serta cek beban CPU mode `tick` vs `sweep` (`30 fps` Lively / `60 fps` Web)
- [X] T025 [P] Sediakan slot/panduan pembuatan `thumbnail.jpg` dan `preview.gif` opsional untuk `dist-lively/` (mis. di `public/lively/` atau dokumentasi) sesuai `quickstart.md`
- [X] T026 [P] Tulis `README.md` berbahasa Indonesia yang ringkas dan jelas berisi fitur utama, cara menjalankan mode Web, cara mengimpor `dist-lively/` ke Lively Wallpaper, serta panduan langkah demi langkah **"Cara Menambah Desain Jam ke-4"**

---

## Dependencies & Execution Order

### Phase Dependencies

- **Fase 1 (Setup)**: Dapat dimulai segera — memblokir semua fase berikutnya.
- **Fase 2 (Engine & Registry)**: Bergantung pada Fase 1 (`src/core/types.ts`) — memblokir Fase 3, 4, dan 5.
- **Fase 3 (3 Desain Jam SVG)**: Bergantung pada Fase 2 (`registry.ts`, `types.ts`); `T010`, `T011`, `T012` berjalan paralel penuh.
- **Fase 4 (Viewport & Kontrol Web)**: Bergantung pada Fase 2 (`useClockTime`, `clockMath`, `registry`) dan Fase 3 (untuk render penuh di `App.tsx`).
- **Fase 5 (Lively Bridge & Packaging)**: Bergantung pada Fase 2 (`registry`, `clockMath`) dan Fase 4 (`settingsAdapter`); `T018`, `T020`, `T021` dapat berjalan paralel.
- **Fase 6 (Verifikasi & Dokumentasi)**: Bergantung pada selesainya Fase 1–5; `T025` dan `T026` dapat berjalan paralel.

### Parallel Example: Fase 3 (Tiga Desain Jam)

```bash
# Kerjakan ketiga folder desain secara paralel setelah Fase 2 selesai:
Task: "T010 [P] [US1] src/designs/transit-chronometer/{tokens.ts,index.tsx}"
Task: "T011 [P] [US1] src/designs/nocturne-astrolabe/{tokens.ts,index.tsx}"
Task: "T012 [P] [US1] src/designs/typographic-horizon/{tokens.ts,index.tsx}"
```

### Implementation Strategy (MVP First)

1. **MVP Inti**: Selesaikan **Fase 1 → Fase 2 → Fase 3 → `T014` (`ClockViewport.tsx`)** untuk memperoleh tampilan 3 jam analog presisi dan proporsional.
2. **Mode Web Lengkap**: Lanjutkan sisa **Fase 4 (`T015`–`T017`)** untuk kontrol interaktif dan persistensi lokal.
3. **Produksi Lively Wallpaper**: Selesaikan **Fase 5 (`T018`–`T022`)** dan **Fase 6 (`T023`–`T026`)** untuk ekspor offline-first `dist-lively/`.
