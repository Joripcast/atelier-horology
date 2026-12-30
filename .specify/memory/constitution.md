<!--
Sync Impact Report:
- Version change: template (uninitialized) -> 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Disiplin Desain Grafis, Tipografi & Signage
  - [PRINCIPLE_2_NAME] -> II. Ekstensibilitas via Design Registry
  - [PRINCIPLE_3_NAME] -> III. Offline-First & Portabilitas Ekspor
  - [PRINCIPLE_4_NAME] -> IV. Efisiensi Wallpaper 24/7
  - [PRINCIPLE_5_NAME] -> V. Dual-Host Bersih & Isolasi Kontrol
  - [PRINCIPLE_6_NAME] -> VI. Kualitas & Bahasa
- Added sections:
  - Standar Teknis & Arsitektur
  - Alur Kerja Pengembangan & Gerbang Kualitas
  - Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Atelier Horology Constitution

## Core Principles

### I. Disiplin Desain Grafis, Tipografi & Signage

Seluruh desain jam WAJIB dibangun di atas kanvas vektor SVG presisi dengan `viewBox="0 0 1000 1000"`
agar tetap tajam di layar 1080p, 2K, 4K, maupun rasio vertikal tanpa distorsi. Tipografi WAJIB
menggunakan keluarga sans-serif geometris (seperti Barlow Condensed, Figtree, atau Sarabun) dengan
properti `tabular-nums` untuk seluruh elemen angka dan tanggal agar posisi karakter tetap stabil
saat nilai berubah. Standar visual utama WAJIB mengutamakan kontras terbaca (high glanceability),
hierarki bentuk yang bersih, ruang negatif seimbang, serta palet default gelap low-glare agar nyaman
digunakan dalam jangka panjang sebagai wallpaper desktop.

*Alasan*: Jam desktop berfungsi layaknya instrumen signage yang harus terbaca sekilas pada berbagai
ukuran dan kepadatan piksel tanpa menimbulkan kelelahan visual.

### II. Ekstensibilitas via Design Registry

Setiap desain jam WAJIB berdiri sebagai modul independen dengan kontrak seragam
(`ClockDesignDefinition`). Penambahan desain ke-4, ke-5, dan seterusnya HARUS cukup dilakukan
dengan menambahkan satu folder desain baru dan satu entri pada registry terpusat—tanpa mengubah
mesin waktu, pengatur skala, panel kontrol web, maupun adapter Lively Wallpaper.

*Alasan*: Pemisahan kontrak desain dari infrastruktur inti mencegah regresi lintas modul dan
menjaga biaya penambahan karya horologi baru tetap konstan.

### III. Offline-First & Portabilitas Ekspor

Seluruh aset (font lokal, ikon, skrip, dan stylesheet) WAJIB dibundel secara lokal tanpa
ketergantungan wajib pada CDN eksternal sehingga aplikasi tampil utuh saat offline di Lively
Wallpaper. Build statis WAJIB menggunakan path aset relatif (`./`) agar dapat dijalankan langsung
dari folder lokal atau paket arsip wallpaper.

*Alasan*: Lingkungan Lively Wallpaper sering berjalan tanpa akses jaringan atau dari direktori lokal
non-root, sehingga referensi absolut maupun sumber eksternal akan merusak tampilan.

### IV. Efisiensi Wallpaper 24/7

Mesin waktu WAJIB hemat sumber daya dengan dukungan mode gerak halus (sweep) yang terkontrol dan
mode detak kuarsa (tick) 1 detik, serta WAJIB mengurangi laju pembaruan saat tab atau jendela tidak
terlihat (`document.visibilitychange`). Penggunaan filter SVG `blur` atau `drop-shadow` berlapis
yang berat DILARANG sebagai kondisi default agar beban CPU dan GPU tetap rendah pada resolusi
tinggi.

*Alasan*: Wallpaper desktop aktif terus-menerus selama sesi pengguna berlangsung; efisiensi render
menjaga responsivitas sistem dan konsumsi daya tetap minimal.

### V. Dual-Host Bersih & Isolasi Kontrol

Antarmuka kontrol interaktif untuk mode web WAJIB terpisah dari tampilan jam dan WAJIB otomatis
tersembunyi saat berjalan di mode Lively Wallpaper agar tampilan desktop tetap bersih tanpa elemen
UI yang mengganggu.

*Alasan*: Pengguna mode web membutuhkan kontrol pratinjau dan penyesuaian, sedangkan host Lively
Wallpaper menuntut kanvas jam yang murni sebagai latar belakang desktop.

### VI. Kualitas & Bahasa

Logika matematika sudut jarum jam, pembatasan (clamping) skala dan offset, serta validasi registry
WAJIB memiliki unit test dasar yang terotomasi. Seluruh label antarmuka dan dokumentasi operasional
WAJIB menggunakan Bahasa Indonesia yang ringkas dan jelas, sedangkan penamaan kode, tipe data, dan
struktur file WAJIB menggunakan Bahasa Inggris yang konsisten.

*Alasan*: Pengujian unit menjaga akurasi mekanik jam dan batas tata letak, sementara pemisahan bahasa
yang tegas menjaga keterbacaan bagi pengguna lokal sekaligus konsistensi teknis di dalam basis kode.

## Standar Teknis & Arsitektur

- **Kanvas Vektor**: Setiap modul desain jam merender di dalam koordinat `0 0 1000 1000` dengan titik
  pusat `(500, 500)` sebagai acuan rotasi jarum jam, menit, dan detik.
- **Bundling & Jalur Aset**: Konfigurasi build statis harus menghasilkan aset relatif (`./`) dan
  menyertakan seluruh font lokal serta dependensi di dalam artefak distribusi.
- **Kontrak Registry**: Semua varian jam didaftarkan melalui `ClockDesignDefinition` pada registry
  terpusat; validator registry harus memastikan keunikan ID dan kelengkapan metadata desain.
- **Deteksi Host**: Adapter host menentukan mode web vs. Lively Wallpaper secara deterministik dan
  mengisolasi kontrol interaktif di luar kanvas jam.

## Alur Kerja Pengembangan & Gerbang Kualitas

- **Verifikasi Otomatis**: Setiap perubahan pada kalkulasi sudut jarum, fungsi pembatasan skala/offset,
  atau entri design registry wajib lulus seluruh unit test terkait sebelum digabungkan.
- **Audit Performa & Offline**: Build produksi harus diverifikasi dapat dimuat secara offline dari
  direktori lokal tanpa permintaan jaringan eksternal wajib dan tanpa filter SVG berat pada kondisi
  default.
- **Tinjauan Kepatuhan**: Setiap fitur atau desain baru wajib diperiksa terhadap keenam prinsip inti
  dalam konstitusi ini selama proses code review.

## Governance

Konstitusi ini merupakan aturan tertinggi dalam repositori Atelier Horology dan mengesampingkan
praktik lain yang bertentangan. Perubahan terhadap prinsip atau standar di dalam dokumen ini WAJIB
didokumentasikan beserta alasan perubahannya dan mengikuti aturan Semantic Versioning:

- **MAJOR**: Penghapusan atau perubahan definisi prinsip yang tidak kompatibel ke belakang.
- **MINOR**: Penambahan prinsip atau bagian baru, atau perluasan aturan tata kelola yang material.
- **PATCH**: Klarifikasi redaksional, perbaikan tipografi, atau penyempurnaan non-semantik.

Setiap pull request dan tinjauan spesifikasi (spec/plan/tasks) WAJIB memverifikasi kepatuhan
terhadap konstitusi ini; setiap pengecualian kompleksitas harus disertai justifikasi tertulis yang
eksplisit.

**Version**: 1.0.0 | **Ratified**: 2026-12-30 | **Last Amended**: 2026-12-30
