# Atelier Horology

Aplikasi web jam analog artistik berbasis kanvas vektor SVG presisi (`viewBox="0 0 1000 1000"`) dengan pengalaman **countdown 3D menuju tengah malam**, **siluet globe 3D berputar**, **audio prosedural bergema & lagu perayaan offline**, serta **ekspor siap pakai ke Lively Wallpaper** tanpa ketergantungan CDN eksternal.

---

## Fitur Utama

### 1. Katalog 9 Desain Jam Analog Artistik
Seluruh desain dibangun di atas kanvas vektor `viewBox="0 0 1000 1000"` dengan pusat `(500, 500)`, batas radius aman `<= 450`, tipografi lokal geometris (`tabular-nums`), dan palet gelap *low-glare*:

| Indeks | Desain | Karakter Visual | Aksen Default |
|---|---|---|---|
| `0` | **Transit Chronometer** | Presisi Bauhaus & signage transit dengan *minute rail track* dan jarum detik cakram | `#14B8A6` |
| `1` | **Nocturne Astrolabe** | Editorial malam *low-glare* dengan cincin konsentris halus dan jarum *sword/dauphine* | `#D4AF37` |
| `2` | **Typographic Horizon** | Komposisi tipografi arsitektural dengan *split-ring arc* dan penunjuk detik orbital | `#0EA5E9` |
| `3` | **Station Master** | Jam stasiun Eropa berindeks blok tegas tanpa angka dengan jarum detik cakram sinyal | `#E11D48` |
| `4` | **Broadcast Studio** | Jam ruang kendali siaran dengan cincin luar 60 titik LED segmen konsentris | `#F59E0B` |
| `5` | **Sector Minimal** | Dial kuadran arsitektural dua zona dengan garis sumbu halus dan ruang negatif dominan | `#A78BFA` |
| `6` | **Regulator Triad** | Regulator observatorium tiga sumbu terpisah bernuansa perak hangat dan tembaga | `#C2783A` |
| `7` | **Monolith Aperture** | Jam piringan mekanis tanpa jarum dengan jendela baca vertikal di posisi jam 12 | `#84CC16` |
| `8` | **Vernier Telemetry** | Instrumen telemetri oktagon berchamfer dengan grid kalibrasi XY dan jejak radar | `#FF6B4A` |

### 2. Pengalaman Countdown Tengah Malam & Perayaan 3D
- **Pra-Countdown (`23:56:02`–`23:58:59`)**: Memutar lagu pra-countdown ([pre-countdown-anthem.mp3](src/assets/audio/pre-countdown-anthem.mp3)) secara otomatis dengan *fade-in* `2.5s` dan *fade-out* `4s` menjelang menit terakhir.
- **Countdown 1 Menit (`23:59:00`–`23:59:59`, angka `60`→`1` tanpa `00`)**:
  - Angka **3D Glassmorphic Beveled** dengan ekstrusi kaca berlapis, *flip* mekanis sumbu-Z, dan kemiringan paralaks halus (`Outfit` / `Figtree` lokal).
  - **Siluet Globe 3D Berputar** (`Globe3DSilhouette`) seukuran penuh lingkaran jam memakai data peta dunia *Natural Earth 1:110m* yang dibundel offline (`WORLD_LAND_RINGS`), berputar mulus dan memudar saat masuk ucapan.
  - **60 Tick Bercahaya & Efek Halo**: Cincin cahaya `conic-gradient` berputar, 60 marka tick menyala bertahap, pendar cahaya progresif yang semakin terang menuju tengah malam, serta gelombang *halo* pada kelipatan `10` dan `10` detik terakhir.
  - **Audio Prosedural Bergema (Web Audio API)**: Suara *tick* mekanis tiap detik ditambah *swoosh* rendah halus pada hitungan puluhan dan `20` detik terakhir, lengkap dengan efek gema aula (*feedback delay + lowpass damping*).
  - **Konfeti Luar Lingkaran & Kembang Api Kanvas**: Partikel konfeti 3D logam di luar lingkaran yang kepadatannya meningkat progresif (`14` → `120` → `160` partikel) serta kembang api bergravitasi parabolik di dalam lingkaran.
- **Perayaan Pergantian Tahun (`00:00:00`–`00:04:12`, durasi penuh `253` detik sesuai lagu)**:
  - Memutar lagu perayaan ([celebration-anthem.mp3](src/assets/audio/celebration-anthem.mp3)) dengan *fade-in* `2.5s` dan *fade-out* `4s`.
  - Ucapan **2 baris** bergilir setiap **5 detik** dalam 3 bahasa (**Selamat / Tahun Baru**, **Happy / New Year**, **Bonne / Année**) di atas angka tahun yang posisinya stabil, lalu memudar halus kembali ke jam analog dengan animasi transisi masuk.

### 3. Kustomisasi, Galeri Foto & Dual-Host
- **Skala & Posisi Aman**: Ukuran `30%–95%` dari sisi terpendek viewport, pergeseran `offsetX`/`offsetY` (`-35%` s.d. `+35%`), peredupan latar `bgDim` (`0%–70%`), warna aksen kustom, mode gerak (`Sweep` `30/60 fps` & `Tick` `1 Hz`), tombol sembunyikan detik/tanggal (`DDD DD` Bahasa Indonesia).
- **Galeri Foto Slideshow & Logo Sponsor**: Mendukung hingga `10` foto terkurasi (dengan pengatur opasitas dan *shuffle* urutan) yang berganti tiap detik kelipatan `5` selama countdown/perayaan, serta slot logo sponsor terpusat tanpa kotak.
- **Dual-Host Bersih**: Panel kontrol mengambang (`DevControlDrawer`) hanya tampil di mode Web dan otomatis tersembunyi di mode Lively Wallpaper (`VITE_HOST_MODE=lively` atau `?host=lively`).

---

## Menjalankan Mode Pengembangan Web

```powershell
npm install
npm run dev
```

### Shortcut & Simulasi di Panel Kontrol (Mode Web)
- **`H`** atau **`Ctrl+Shift+C`**: Menampilkan/menyembunyikan panel kontrol (*tombol `H` diabaikan saat fokus berada di `input`, `select`, atau `textarea`*).
- **`Escape`**: Menutup panel kontrol jika sedang terbuka.
- **Tombol Simulasi**:
  - **Simulasi Lagu Pra-Countdown (`23:56:02`)**: Menguji alur penuh dari lagu pra-countdown → countdown `23:59` → perayaan tahun baru.
  - **Simulasi Countdown `23:59` (`2026→2027`)**: Menguji menit terakhir countdown hingga pergantian tahun dan lagu perayaan.
- Pengaturan mode Web tersimpan otomatis di `localStorage` dan dapat dikembalikan melalui **Reset ke Default**.

---

## Pengujian & Verifikasi

| Perintah | Cakupan |
|---|---|
| `npm test` | Menjalankan seluruh unit test & component test Vitest (`tests/unit/`, `tests/components/`) |
| `npm run test:watch` | Menjalankan Vitest dalam mode pantau interaktif |
| `npm run build` | Build produksi mode Web ke folder `dist/` |
| `npm run build:lively` | Build mode Lively Wallpaper (`VITE_HOST_MODE=lively`) ke `dist-lively/` dengan path relatif `./` dan sinkronisasi otomatis `LivelyProperties.json` |
| `npm run verify:lively` | Mengaudit paket `dist-lively/` (validasi manifest, kelengkapan 9 properti Lively, bebas `/assets/` absolut, bebas CDN) |
| `npm run test:pack` | Menjalankan penuh `test` → `build` → `build:lively` → `verify:lively` |
| `npm run test:e2e` | Menjalankan smoke test & uji visual Playwright (`tests/e2e/`) |

---

## Ekspor & Impor ke Lively Wallpaper

1. Bangun paket Lively Wallpaper:
   ```powershell
   npm run build:lively
   ```
   Hasil berada di `dist-lively/` berisi `index.html`, aset relatif `./assets/`, `LivelyInfo.json`, dan `LivelyProperties.json`.
2. *(Opsional)* Letakkan `thumbnail.jpg` (`480x270`) dan `preview.gif` di `public/lively/` sebelum menjalankan `npm run build:lively` agar ikut tersalin ke `dist-lively/`.
3. Buka **Lively Wallpaper** → klik **Add Wallpaper (`+`)** → pilih `dist-lively/index.html` (atau arsip `.zip` dari isi folder `dist-lively/`).
4. Sesuaikan desain, ukuran, posisi, warna aksen, dan peredupan latar langsung dari panel **Customize** bawaan Lively tanpa reload.

---

## Cara Menambah Desain Jam Baru

1. Buat folder baru di `src/designs/<nama-desain>/` berisi `tokens.ts` dan `index.tsx` dengan kanvas `<svg viewBox="0 0 1000 1000">`, pusat `(500, 500)`, radius elemen visual `<= 450`, kelas `tabular-nums`, tanpa filter SVG berat (`feGaussianBlur` / `drop-shadow` berlapis) default, serta menyembunyikan seluruh elemen detik saat `showSecondHand === false`.
2. Tambahkan metadata desain (`id`, `name`, `description`, `author`, `defaultAccentColor`) di bagian akhir `src/designs/catalog.json` agar indeks desain lama tidak bergeser.
3. Daftarkan komponen dan metadatanya di `src/designs/registry.ts`.
4. Jalankan `npm run test:pack` untuk memverifikasi kontrak registry, uji komponen, dan sinkronisasi otomatis `dist-lively/LivelyProperties.json`.
