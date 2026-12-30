# Research & Technical Decisions: Atelier Horology

**Feature**: `001-artistic-analog-clock` | **Date**: 2026-12-30

## 1. Offline-First Build & Asset Bundling

- **Decision**: Menggunakan **Vite** dengan `base: './'` dan **React + TypeScript + Tailwind CSS**, serta membundel font geometris lokal melalui **`@fontsource/barlow-condensed`** dan **`@fontsource/figtree`**.
- **Rationale**:
  - `base: './'` memastikan seluruh referensi `<script>`, `<link>`, dan aset font/SVG di `index.html` menggunakan jalur relatif sehingga aplikasi berjalan identik dari server lokal, folder file statis, maupun arsip `.zip` Lively Wallpaper tanpa memerlukan root domain.
  - `@fontsource/*` mengemas file `.woff2` langsung ke dalam output build (`./assets/`), menghilangkan ketergantungan pada Google Fonts/CDN eksternal saat perangkat offline di Lively Wallpaper.
  - Tailwind CSS di-tree-shake saat build untuk menjaga ukuran bundel minimal bagi panel kontrol web dan tata letak viewport.
- **Alternatives Considered**:
  - *CDN Google Fonts dengan `<link>` eksternal*: Ditolak karena melanggar prinsip Offline-First (Konstitusi §III) dan gagal merender font geometris saat offline.
  - *Single-file inline bundle (`vite-plugin-singlefile`)*: Tidak diperlukan karena Lively Wallpaper mendukung folder lokal dengan `base: './'`, dan pemisahan aset `.woff2` menjaga cache dan waktu muat tetap bersih.

## 2. Desain Kanvas SVG & Kepatuhan Kontras Low-Glare

- **Decision**: Seluruh desain jam merender di atas kanvas `<svg viewBox="0 0 1000 1000">` dengan pusat `(500, 500)` dan radius elemen visual `<= 450` (margin aman minimal 50 unit di setiap sisi). Efek `feGaussianBlur` dan `drop-shadow` berlapis dilarang sebagai kondisi default.
- **Rationale**:
  - `viewBox="0 0 1000 1000"` dengan kontainer persegi `aspect-ratio: 1 / 1` menjamin skala matematis yang tajam pada 1080p, 2K, 4K, ultrawide, maupun monitor vertikal tanpa distorsi elips.
  - Margin 50 unit (`radius <= 450`) memastikan stroke luar, angka kardinal, dan lintasan orbital tidak pernah terpotong oleh batas `viewBox`.
  - Palet gelap terkurasi (`#0D131A`, `#070B14`, `#111827`) dengan elemen primer terang (`#F1F5F9`, `#CBD5E1`, `#F8FAFC`) dan aksen (`#14B8A6`, `#D4AF37`, `#0EA5E9`) memberikan rasio kontras WCAG di atas `6.5:1`–`17:1` sekaligus menjaga kenyamanan mata untuk wallpaper 24/7.
- **Alternatives Considered**:
  - *HTML5 `<canvas>` 2D*: Ditolak karena penulisan komponen deklaratif per desain lebih rentan terhadap boilerplate gambar manual dan kurang modular dibanding komponen SVG React dengan token desain.

## 3. Mesin Waktu & Efisiensi Wallpaper 24/7

- **Decision**: Memisahkan kalkulasi sudut dan format tanggal ke modul murni `src/core/clockMath.ts` serta penjadwalan waktu ke hook `src/core/useClockTime.ts` dengan dua mode: `tick` (default, `setTimeout` selaras awal detik berikutnya) dan `sweep` (`requestAnimationFrame` dengan throttle FPS cap `30 fps` di mode Lively dan hingga `60 fps` di mode Web). Keduanya mendengarkan `document.visibilitychange` untuk berhenti saat `document.hidden === true` dan langsung *resync* ke `Date.now()` saat aktif kembali.
- **Rationale**:
  - Penjadwalan `setTimeout` yang selaras ke sisa milidetik menuju detik berikutnya (`1000 - (now % 1000)`) menghindari *drift* kumulatif dan hanya memicu 1 render per detik pada mode `tick`.
  - Pembatasan `30 fps` pada mode `sweep` di Lively Wallpaper memangkas beban GPU/CPU hingga separuh dibanding 60 fps tanpa mengorbankan kelancaran gerak jarum detik.
  - Penghentian loop saat `document.hidden === true` memastikan nol pemborosan siklus CPU saat layar terkunci atau tertutup jendela penuh.
- **Alternatives Considered**:
  - *`setInterval(..., 1000)` statis*: Ditolak karena rentan terhadap *time drift* dan lonjakan keterlambatan setelah sleep/hibernasi sistem.

## 4. Dual-Host Isolation & Sinkronisasi Paket Lively Wallpaper

- **Decision**: Deteksi host menggunakan flag build `VITE_HOST_MODE=lively` (diaktifkan pada `npm run build:lively`) dengan fallback query `?host=lively` untuk pratinjau/debug di browser. Mode Web membaca/menulis ke `localStorage`, sedangkan mode Lively sepenuhnya mengabaikan `localStorage` dan menerima pembaruan melalui `window.livelyPropertyListener(name, val)`. Skrip build pasca-kompilasi (`scripts/build-lively.mjs` atau sejenisnya) menyinkronkan daftar desain dari `src/designs/registry.ts` langsung ke `dist-lively/LivelyProperties.json` dan menghasilkan `dist-lively/LivelyInfo.json`.
- **Rationale**:
  - Flag build menjamin `DevControlDrawer` tidak pernah muncul di desktop Lively meskipun URL tidak membawa parameter `Arguments`.
  - Sinkronisasi otomatis `designIndex.items` dari `registry.ts` ke `LivelyProperties.json` memenuhi Konstitusi §II (menambah desain ke-4 cukup lewat folder desain baru + entri registry tanpa menyunting JSON Lively secara manual).
- **Alternatives Considered**:
  - *Memelihara `LivelyProperties.json` secara manual*: Ditolak karena rawan ketidaksinkronan indeks dropdown saat desain baru ditambahkan ke `registry.ts`.
