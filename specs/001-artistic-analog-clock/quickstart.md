# Quickstart & Validation Guide: Atelier Horology

**Feature**: `001-artistic-analog-clock` | **Date**: 2026-12-30

## 1. Menjalankan Mode Web & Pengujian Unit

```powershell
# 1. Instal dependensi
npm install

# 2. Jalankan unit test (clockMath, formatter DDD DD, clamping, registry, bridge Lively)
npm test

# 3. Jalankan mode pengembangan Web (dengan DevControlDrawer)
npm run dev
```

- Di mode Web, gunakan tombol kontrol atau shortcut **`H`** / **`Ctrl+Shift+C`** untuk menyembunyikan/memunculkan panel kontrol, dan **`Escape`** untuk menutup panel.
- Gunakan tombol **"Reset ke Default"** di dalam panel untuk mengembalikan seluruh pengaturan ke nilai bawaan.

## 2. Simulasi Bridge Lively Wallpaper via Browser Console

Anda dapat menguji integrasi `livelyBridge.ts` langsung di browser mode Web (atau dengan `?host=lively` untuk melihat tampilan bersih tanpa drawer):

```js
// Uji ganti desain ke Typographic Horizon (indeks 2)
window.livelyPropertyListener('designIndex', 2);

// Uji ubah ukuran, posisi, dan mode gerakan (1 = sweep, 0 = tick)
window.livelyPropertyListener('clockScale', 80);
window.livelyPropertyListener('offsetX', -15);
window.livelyPropertyListener('motionMode', 1);

// Uji tanggal, warna aksen, dan peredupan latar
window.livelyPropertyListener('showDate', true);
window.livelyPropertyListener('accentColor', '#F43F5E');
window.livelyPropertyListener('bgDim', 25);
```

## 3. Build Paket Lively Wallpaper & Uji Offline

```powershell
# Bangun paket produksi Lively ke folder dist-lively/
npm run build:lively
```

Verifikasi isi `dist-lively/`:
- `index.html` (seluruh jalur aset memakai `./`, tanpa `/assets/...` absolut)
- `assets/` (berisi JS, CSS, dan file font `.woff2` lokal)
- `LivelyInfo.json` (`Type: 1`, `FileName: "index.html"`, `IsAbsolutePath: false`)
- `LivelyProperties.json` (`designIndex.items` otomatis sinkron dengan `src/designs/registry.ts`)

**Uji Offline**:
1. Buka `dist-lively/` melalui server statis lokal atau arsip `.zip` yang diimpor ke Lively Wallpaper pada kondisi jaringan mati (*offline*).
2. Pastikan DevTools Network tab tidak menunjukkan permintaan ke CDN eksternal (0 failed network requests) dan font `Barlow Condensed` / `Figtree` terpasang utuh.

## 4. Menambahkan Aset Pratinjau Lively (`thumbnail.jpg` & `preview.gif`)

- **`thumbnail.jpg`** (direkomendasikan `480x270` atau rasio 16:9): Ambil tangkapan layar tampilan jam di mode Web dengan panel kontrol disembunyikan (`H`), lalu simpan ke `public/lively/thumbnail.jpg` (atau langsung ke `dist-lively/thumbnail.jpg` sebelum dikemas `.zip`).
- **`preview.gif`** (opsional, maksimal beberapa detik pada skala 72%): Rekam klip singkat gerakan jarum detik mode `Sweep` atau `Tick` dan simpan sebagai `preview.gif` di folder yang sama.

## 5. Cara Menambah Desain Jam ke-4 (dan Seterusnya)

1. Buat folder baru di `src/designs/<nama-desain>/` berisi:
   - `tokens.ts`: palet warna gelap terkurasi, `defaultAccentColor`, koordinat `dateSlot`, dan metadata desain.
   - `index.tsx`: komponen React yang merender `<svg viewBox="0 0 1000 1000">` berpusat di `(500, 500)` dengan radius elemen visual `<= 450`, tanpa filter SVG berat default, dan menyembunyikan elemen detik saat `showSecondHand === false`.
2. Daftarkan objek `ClockDesignDefinition` baru tersebut ke array `CLOCK_DESIGNS` di `src/designs/registry.ts`.
3. Jalankan `npm test` untuk memastikan keunikan ID registry dan `npm run build:lively` agar `designIndex.items` di `LivelyProperties.json` otomatis tersinkronisasi.
   - **Tidak perlu mengubah** `clockMath.ts`, `useClockTime.ts`, `ClockViewport.tsx`, `DevControlDrawer.tsx`, maupun `livelyBridge.ts`.
