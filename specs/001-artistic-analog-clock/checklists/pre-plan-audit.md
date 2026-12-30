# Pre-Plan Requirements Quality Checklist: Atelier Horology

**Purpose**: Mengaudit kelengkapan, kejelasan, konsistensi, dan keterukuran `spec.md` (termasuk bagian `Clarifications`) terhadap `.specify/memory/constitution.md` sebelum memasuki tahap `/speckit-plan`.
**Created**: 2026-12-30
**Feature**: [spec.md](file:///e:/Kodingan/atelier-horology/specs/001-artistic-analog-clock/spec.md)

**Note**: Checklist ini adalah artefak tinjauan kualitas kebutuhan (*requirements quality review*) sebelum tahap perencanaan teknis.
**Review Ownership**: Tandai `[x]` hanya setelah peninjau memastikan kriteria kualitas kebutuhan pada `spec.md` telah terpenuhi.
**Marker Semantics**: `[x]` berarti kriteria kualitas kebutuhan sudah tervalidasi, bukan berarti implementasi selesai. Tanda `[Risk: /speckit-plan guess]` menandai poin yang masih berisiko membuat `/speckit-plan` menebak asumsi jika belum diperjelas.

## 1. Identitas Visual & Katalog 3 Desain Awal

- [x] CHK001 Apakah pembedaan karakter visual antara **Transit Chronometer**, **Nocturne Astrolabe**, dan **Typographic Horizon** didefinisikan secara eksplisit dan tidak saling tumpang tindih pada skenario penerimaan? [Completeness, Spec §US1, Spec §FR-001]
- [x] CHK002 Apakah aturan kanvas vektor (`viewBox="0 0 1000 1000"`, titik pusat `(500, 500)`) dan batas radius aman elemen di dalam kanvas sudah tercantum atau direferensikan tegas agar tidak ada stroke atau indikator orbital yang terpotong di tepi kanvas? [Clarity, Constitution §I, Risk: /speckit-plan guess]
- [x] CHK003 Apakah penggunaan angka `tabular-nums` dan keluarga font geometris lokal (`Barlow Condensed`, `Figtree`) sudah dikunci sebagai kebutuhan fungsional yang konsisten, bukan hanya contoh pada bagian *Assumptions*? [Consistency, Spec §FR-002, Spec §FR-012, Constitution §I]
- [x] CHK004 Apakah standar palet gelap low-glare (1 tema terkurasi per desain pada v1) sudah konsisten antara `FR-001`, `FR-006`, dan `Clarifications`? [Consistency, Spec §FR-001, Spec §Clarifications]
- [x] CHK005 Apakah syarat ekstensibilitas untuk menambah desain ke-4 dan seterusnya (cukup menambah modul desain baru + registrasi katalog tanpa mengubah mesin waktu, pengatur skala/posisi, panel kontrol web, maupun adapter Lively) sudah terdefinisi sebagai kriteria yang dapat diuji secara objektif? [Measurability, Spec §FR-015, Spec §SC-005, Constitution §II]

## 2. Skala, Posisi & Kustomisasi Tampilan

- [x] CHK006 Apakah rentang nilai (`30%–95%`), nilai default (`72%`), dan acuan sisi terpendek viewport untuk ukuran jam (`clockScale`) sudah lengkap dan konsisten di seluruh `spec.md`? [Completeness, Spec §FR-004, Spec §Clarifications, Spec §Assumptions]
- [x] CHK007 Apakah batas aman pergeseran posisi (`offsetX` / `offsetY` hingga `±35%` dengan pembatasan dinamis sesuai sisa ruang viewport) sudah mencakup rasio layar 16:9 (1080p/2K), 16:10, ultrawide (21:9 / 32:9), dan vertikal (9:16) tanpa celah? [Coverage, Spec §FR-005, Spec §Edge Cases, Spec §SC-002]
- [x] CHK008 Apakah rentang nilai minimum–maksimum (`0%–70%` atau batas lain) dan nilai numerik default untuk peredupan latar (`bgDim`) sudah dikuantifikasi secara eksplisit alih-alih hanya disebut "ringan"? [Gap, Spec §FR-006, Spec §Assumptions, Risk: /speckit-plan guess]
- [x] CHK009 Apakah cakupan `accentColor` (hanya penunjuk detik dan penanda kunci utama) sudah jelas, dan apakah nilai warna aksen bawaan untuk masing-masing dari 3 desain sudah ditentukan atau diserahkan ke definisi tiap desain? [Clarity, Spec §FR-006, Spec §Clarifications, Risk: /speckit-plan guess]
- [x] CHK010 Apakah format tanggal ringkas (`showDate`, mis. `RAB 30` vs `30` saja) dan aturan penempatannya di ketiga desain sudah cukup spesifik agar tidak menimbulkan variasi perilaku yang tidak konsisten? [Ambiguity, Spec §FR-006, Spec §Assumptions, Risk: /speckit-plan guess]
- [x] CHK011 Apakah perilaku penyembunyian seluruh elemen detik saat `showSecondHand` nonaktif—termasuk titik/busur orbital pada **Typographic Horizon**—sudah konsisten antara `FR-006`, `Clarifications`, dan `Edge Cases`? [Consistency, Spec §FR-006, Spec §Edge Cases]

## 3. Pengalaman Dual-Host (Web Standalone vs Lively Wallpaper)

- [x] CHK012 Apakah kontrak pemisahan antara mode Web (panel kontrol mengambang, shortcut sembunyi/tampil, persistensi `localStorage`, tombol "Reset ke Default") dan mode Lively Wallpaper (panel web tersembunyi otomatis, pembacaan properti Lively secara langsung tanpa reload) bebas dari ambiguitas? [Completeness, Spec §FR-007–FR-011]
- [x] CHK013 Apakah isolasi state antara `localStorage` mode Web dan properti Lively Wallpaper sudah ditegaskan sehingga mode Lively tidak membaca atau tertimpa oleh sisa state `localStorage`? [Consistency, Spec §FR-009, Spec §FR-011, Spec §Clarifications]
- [x] CHK014 Apakah strategi deteksi mode host Lively (melalui sinyal lingkungan host Lively atau konfigurasi paket ekspor khusus Lively, serta dukungan override parameter URL untuk pratinjau) sudah tercantum tanpa hanya bergantung pada parameter `Arguments`? [Clarity, Spec §FR-010, Spec §Clarifications]
- [x] CHK015 Apakah tombol/kombinasi shortcut keyboard untuk menyembunyikan dan memunculkan panel kontrol mode Web sudah dikunci secara spesifik alih-alih hanya disebut sebagai contoh di *Assumptions*? [Ambiguity, Spec §FR-008, Spec §Assumptions, Risk: /speckit-plan guess]
- [x] CHK016 Apakah perilaku fallback saat data `localStorage` korup atau berisi ID desain yang sudah dihapus sudah tercakup jelas? [Coverage, Spec §Edge Cases]

## 4. Offline-First, Ekspor & Efisiensi Wallpaper 24/7

- [x] CHK017 Apakah larangan ketergantungan wajib ke CDN eksternal dan kewajiban bundling aset lokal (`Barlow Condensed`, `Figtree`, skrip, stylesheet) sudah dinyatakan secara eksplisit? [Completeness, Spec §FR-012, Constitution §III]
- [x] CHK018 Apakah kewajiban penggunaan path aset relatif (`./`) pada paket ekspor statis untuk Lively Wallpaper sudah tercantum di dalam kebutuhan fungsional `spec.md` (bukan hanya di `constitution.md`)? [Gap, Spec §FR-012, Constitution §III, Risk: /speckit-plan guess]
- [x] CHK019 Apakah kebutuhan artefak paket ekspor Lively Wallpaper (manifest metadata Lively, definisi properti kustomisasi yang tersinkronisasi otomatis dengan katalog desain, `thumbnail.jpg`, dan `preview.gif` opsional) sudah tercantum secara lengkap? [Completeness, Spec §FR-012, Spec §FR-015, Risk: /speckit-plan guess]
- [x] CHK020 Apakah kriteria performa untuk mode `Sweep` (batas laju frame terkontrol), mode `Tick` (1 detik), throttling saat visibilitas halaman tidak aktif (`document.visibilitychange`), dan pembatasan efek filter SVG berat sudah dikuantifikasi agar dapat diukur di `SC-006`? [Measurability, Spec §FR-013, Spec §SC-006, Constitution §IV, Risk: /speckit-plan guess]

## 5. Kualitas Bahasa & Non-Kontradiksi

- [x] CHK021 Apakah seluruh requirement pada `spec.md` selaras dan tidak ada yang bertentangan dengan 6 prinsip pada `.specify/memory/constitution.md`? [Consistency, Constitution §I–VI]
- [x] CHK022 Apakah istilah kualitatif seperti "ringan", "halus", "akurat", dan "tajam" dalam requirement dan kriteria keberhasilan sudah memiliki tolok ukur atau definisi operasional yang dapat diverifikasi? [Clarity, Spec §FR-003, Spec §FR-013, Spec §SC-001, Spec §SC-006]
- [x] CHK023 Apakah spesifikasi tetap bebas dari kebocoran detail implementasi framework/library UI tertentu sehingga `/speckit-plan` bebas memilih arsitektur terbaik yang memenuhi konstitusi? [Content Quality, Spec §Requirements]
- [x] CHK024 Apakah penggunaan Bahasa Indonesia untuk kebutuhan antarmuka dan dokumentasi operasional serta pemisahan istilah teknis konsisten di seluruh dokumen? [Consistency, Spec §FR-014, Constitution §VI]

## Notes

- Tandai `[x]` hanya setelah peninjau memverifikasi bahwa kriteria kualitas kebutuhan tersebut terpenuhi.
- Item yang ditandai `[Risk: /speckit-plan guess]` adalah celah atau ambiguitas ringan yang berpotensi membuat `/speckit-plan` mengambil asumsi sendiri (terutama `CHK002`, `CHK008`, `CHK009`, `CHK010`, `CHK015`, `CHK018`, `CHK019`, `CHK020`) — disarankan untuk disepakati singkat atau langsung ditetapkan sebagai keputusan desain di awal `/speckit-plan`.
- `/speckit-implement` membaca status checkbox ini sebagai gerbang kualitas dan tidak mengubah tanda `[ ]`/`[x]`.
- `checklists/requirements.md` memiliki siklus hidup terpisah yang dikelola oleh `/speckit-specify` dan `/speckit-clarify`.
