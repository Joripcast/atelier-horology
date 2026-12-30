# Atelier Horology

Aplikasi web jam analog artistik berbasis kanvas vektor SVG presisi (`viewBox="0 0 1000 1000"`) yang dapat disesuaikan ukuran serta posisinya dan diekspor sebagai wallpaper desktop interaktif untuk **Lively Wallpaper** secara offline.

## Fitur Utama

- **Tiga Desain Jam Awal**:
  - **Transit Chronometer**: karakter presisi Bauhaus & signage transit dengan *minute rail track*, baton geometris, dan jarum detik *lollipop*.
  - **Nocturne Astrolabe**: nuansa malam *low-glare* dengan cincin konsentris halus, indeks radial astrolabe, dan jarum *sword/dauphine*.
  - **Typographic Horizon**: komposisi editorial asimetris dengan *split-ring arc*, angka kardinal `12–3–6–9`, dan penunjuk detik orbital.
- **Skala & Posisi Fleksibel**: Ukuran jam `30%–95%` dari sisi terpendek viewport dengan pergeseran `offsetX` / `offsetY` (`-35%` s.d. `+35%`) yang dibatasi dinamis agar tidak terpotong tepi layar.
- **Efisien 24/7 & Offline-First**: Mode `Tick` (1 pembaruan/detik) dan `Sweep` (cap `30 fps` di Lively / `60 fps` di Web), berhenti otomatis saat jendela tidak terlihat (`document.visibilitychange`), tanpa filter SVG berat default, dan font lokal (`Barlow Condensed`, `Figtree`) tanpa CDN eksternal.
- **Dual-Host Bersih**: Panel kontrol mengambang hanya tampil di mode Web dan otomatis tersembunyi di mode Lively Wallpaper.

## Menjalankan Mode Pengembangan Web

```powershell
npm install
npm run dev
```

### Shortcut Panel Kontrol (Mode Web)
- **`H`** atau **`Ctrl+Shift+C`**: Menampilkan/menyembunyikan panel kontrol mengambang (*tombol `H` diabaikan saat fokus berada di `input`, `select`, atau `textarea`*).
- **`Escape`**: Menutup panel kontrol jika sedang terbuka.
- Pengaturan mode Web tersimpan otomatis di `localStorage` dan dapat dikembalikan lewat tombol **Reset ke Default**.

## Pengujian Unit

```powershell
npm test
```

## Ekspor & Impor ke Lively Wallpaper

1. Bangun paket Lively Wallpaper:
   ```powershell
   npm run build:lively
   ```
   Hasil build berada di folder `dist-lively/` berisi `index.html`, aset `./assets/`, `LivelyInfo.json`, dan `LivelyProperties.json` yang daftar desainnya disinkronkan otomatis.
2. *(Opsional)* Tambahkan `thumbnail.jpg` (`480x270`) dan `preview.gif` ke `public/lively/` sebelum menjalankan `npm run build:lively` agar ikut tersalin ke `dist-lively/`.
3. Buka **Lively Wallpaper** → klik **Add Wallpaper (`+`)** → pilih `dist-lively/index.html` (atau arsip `.zip` dari isi folder `dist-lively/`).
4. Ubah desain, ukuran, posisi, warna aksen, dan peredupan latar langsung dari panel **Customize** bawaan Lively.

## Cara Menambah Desain Jam ke-4

1. Buat folder baru di `src/designs/<nama-desain>/` berisi `tokens.ts` dan `index.tsx` dengan `<svg viewBox="0 0 1000 1000">`, pusat `(500, 500)`, radius elemen visual `<= 450`, `tabular-nums`, tanpa filter SVG berat default, dan menyembunyikan seluruh elemen detik saat `showSecondHand === false`.
2. Tambahkan metadata desain (`id`, `name`, `description`, `author`, `defaultAccentColor`) ke `src/designs/catalog.json`.
3. Daftarkan komponen dan metadatanya ke `CLOCK_DESIGNS` di `src/designs/registry.ts`.
4. Jalankan `npm test` untuk memverifikasi keunikan ID dan `npm run build:lively` untuk menyinkronkan `LivelyProperties.json` secara otomatis.
