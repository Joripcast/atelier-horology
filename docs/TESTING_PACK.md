# Testing Pack & Panduan QA — Atelier Horology

Dokumen ini memetakan seluruh pengujian otomatis dan checklist QA manual untuk memverifikasi kepatuhan terhadap `.specify/memory/constitution.md`, `specs/001-artistic-analog-clock/spec.md`, serta seluruh keputusan `CHK002`, `CHK008`, `CHK009`, `CHK010`, `CHK015`, `CHK018`, `CHK019`, dan `CHK020`.

## 1. Matriks Cakupan Uji Otomatis

| Lapisan | File Uji | Cakupan & Keputusan (`CHK*`) |
|---|---|---|
| Unit & Kontrak | `tests/unit/clockMath.test.ts` | Sudut jarum (00:00, 03:15:30, 12:00, 18:30, 23:59:59, rollover 12/24h), format `DDD DD` 7 hari, clamp `clockScale` (`30–95`), `offsetX`/`offsetY` (`-35–35` & dinamis), `bgDim` (`0–70`) (`CHK008`, `CHK010`). |
| Unit & Kontrak | `tests/unit/registry.test.ts` | Keunikan ID, sinkronisasi `catalog.json`, seluruh field `ClockDesignDefinition`, warna default `CHK009` (`#14B8A6`, `#D4AF37`, `#0EA5E9`). |
| Unit & Kontrak | `tests/unit/settingsAdapter.test.ts` | Mode Web `localStorage`, fallback JSON korup, `resetToDefaults()`, `resetAccentColor()`, isolasi total di mode Lively. |
| Unit & Kontrak | `tests/unit/livelyBridge.test.ts` | Pemetaan 9 properti `window.livelyPropertyListener`, clamping ekstrem, indeks out-of-range, validasi hex, cleanup StrictMode. |
| Unit & Kontrak | `tests/unit/hostDetection.test.ts` | Deteksi `VITE_HOST_MODE=lively`, `?host=lively`, default `'web'`. |
| Timer & Performa | `tests/unit/useClockTime.test.ts` | `tick` 1/detik selaras awal detik, `sweep` FPS cap (`30` Lively / `60` Web), `visibilitychange` berhenti saat `hidden` & *resync* ke `Date.now()`, cleanup timer (`CHK020`). |
| Komponen & SVG | `tests/components/designs.test.tsx` | `viewBox="0 0 1000 1000"`, radius aman `<= 450` (`CHK002`), tanpa `feGaussianBlur`/`filter`, `showSecondHand=false` menyembunyikan detik/orbital, `showDate` `tabular-nums` di `dateSlot` (`CHK010`), override `accentColor` (`CHK009`). |
| Komponen & SVG | `tests/components/ClockViewport.test.tsx` | `aspect-ratio: 1 / 1`, skala `30%`/`72%`/`95%`, `translate(offsetX%, offsetY%)`, overlay `bgDim` di belakang jarum (`CHK008`). |
| Komponen & UI | `tests/components/DevControlDrawer.test.tsx` | Shortcut `H`, `Ctrl+Shift+C`, `Escape`, abaikan `H` di input/select/textarea (`CHK015`), isolasi penuh di mode Lively. |
| Audit Build | `scripts/verify-lively-pack.mjs` | Keberadaan `index.html`, `LivelyInfo.json`, `LivelyProperties.json`, sinkronisasi `designIndex.items`, path relatif `./` tanpa `/assets/`, tanpa CDN eksternal, keberadaan font lokal (`CHK018`, `CHK019`). |
| E2E Playwright | `tests/e2e/lively-smoke.spec.ts` | Offline penuh (`setOffline(true)`), `document.fonts` loaded, `livelyPropertyListener` live, anti-clipping di 4 resolusi, deteksi tabrakan teks tanggal vs angka `3` pada `typographic-horizon`, screenshot review di `tests/e2e-artifacts/`. |
| E2E Playwright | `tests/e2e/web-drawer.spec.ts` | Shortcut `H` / `Ctrl+Shift+C` / `Escape`, `localStorage` reload, dan `Reset ke Default`. |

## 2. Perintah Eksekusi

```powershell
# Jalankan seluruh Testing Pack (Vitest + Build Web + Build Lively + Audit Paket)
npm run test:pack

# Jalankan Playwright E2E & Visual Smoke Tests (terpisah dari test:pack)
npm run test:e2e
```

## 3. Checklist QA Manual

- [ ] **Offline DevTools**: Buka `dist-lively/index.html` lewat server lokal, aktifkan **Offline** di DevTools Network, muat ulang halaman → `0` request gagal dan font `Barlow Condensed` / `Figtree` tampil utuh.
- [ ] **Simulasi Console `livelyPropertyListener`**: Uji `window.livelyPropertyListener('designIndex', 0..2)`, `clockScale`, `motionMode`, `showDate`, `accentColor`, dan `bgDim` langsung dari DevTools Console.
- [ ] **5 Rasio Layar**: Verifikasi skala `30%`, `72%`, dan `95%` tanpa distorsi atau potongan tepi pada:
  - `1920x1080` (16:9 Full HD)
  - `2560x1440` (16:9 2K)
  - `2560x1080` (21:9 Ultrawide)
  - `1280x800` (16:10)
  - `1080x1920` (9:16 Vertikal)
- [ ] **Jarak Tanggal `typographic-horizon`**: Aktifkan `showDate` pada `typographic-horizon` dan pastikan `DDD DD` di `(665, 500)` memiliki jarak bersih dari angka `3`.
- [ ] **Impor & Customize di Lively Wallpaper**: Impor `dist-lively/index.html` ke Lively Wallpaper, pastikan panel kontrol web tidak muncul, dan ubah seluruh 9 properti di panel Customize Lively.
- [ ] **Observasi Beban CPU/GPU**: Bandingkan Task Manager saat wallpaper berjalan dalam mode `Tick` vs `Sweep` (`30 fps`), serta saat layar tertutup jendela penuh (`document.hidden === true`).
