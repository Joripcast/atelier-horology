# Feature Specification: Atelier Horology — Jam Analog Artistik & Lively Wallpaper

**Feature Branch**: `001-artistic-analog-clock`
**Created**: 2026-12-30
**Status**: Draft
**Input**: User description: "Susun spesifikasi fungsional aplikasi web jam analog artistik 'Atelier Horology' yang dapat diekspor sebagai wallpaper interaktif ke Lively Wallpaper. Fokus pada perilaku pengguna dan hasil yang diharapkan tanpa mengunci detail implementasi framework terlebih dahulu."

## Clarifications

### Session 2026-12-30

- Q: Berapa batas maksimum skala jam (`clockScale`) dan rentang aman pergeseran posisi (`offsetX` / `offsetY`) yang harus dikunci agar jam tetap proporsional dan tidak terpotong di berbagai rasio layar? → A: Option B (`clockScale` dikunci 30%–95%, dan `offsetX` / `offsetY` dibatasi secara dinamis dalam rentang aman hingga ±35% sesuai sisa ruang viewport aktif agar jam tidak pernah terpotong tepi).
- Q: Bagaimana aplikasi membedakan mode Web dan mode Lively Wallpaper serta mengelola penyimpanan preferensi di kedua mode tersebut? → A: Option A (deteksi sinyal host Lively + paket ekspor khusus Lively dengan override parameter URL untuk uji coba; penyimpanan browser lokal hanya aktif di mode Web, sedangkan mode Lively selalu memakai nilai properti dari Lively tanpa membaca sisa state browser).
- Q: Sejauh mana cakupan warna aksen kustom (`accentColor`) dan varian tema pada masing-masing desain jam di versi v1? → A: Option A (setiap desain menggunakan 1 tema gelap low-glare terkurasi dengan slider peredupan latar `bgDim`, sedangkan warna aksen kustom hanya mewarnai penunjuk detik dan penanda kunci utama).
- Q: Apa konfigurasi default untuk mode gerak detik, skala jam awal, serta perilaku tanggal ringkas (`showDate`) dan penunjuk detik (`showSecondHand`) saat dimatikan? → A: Option A (default mode `Tick` 1 detik dan `clockScale` 72%, `showDate` aktif default dengan format ringkas terintegrasi per desain, serta seluruh penunjuk detik termasuk indikator orbital Typographic Horizon disembunyikan saat `showSecondHand` mati).
- Q: Bagaimana keputusan untuk pasangan font lokal yang dibundel, ketersediaan tombol "Reset ke Default" di mode Web, serta alur penyediaan aset pratinjau (`thumbnail.jpg` / `preview.gif`) untuk paket Lively Wallpaper? → A: Option A (bundel lokal `Barlow Condensed` dan `Figtree`, sediakan tombol "Reset ke Default" di panel kontrol mode Web, serta sertakan panduan ringkas/skrip bantu pembuatan `thumbnail.jpg` dan `preview.gif` opsional untuk paket Lively).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Menikmati Tiga Desain Jam Analog Artistik dengan Skala & Posisi Fleksibel (Priority: P1)

Sebagai pengguna desktop, saya ingin memilih salah satu dari tiga desain jam analog artistik yang berbeda karakter visualnya—**Transit Chronometer**, **Nocturne Astrolabe**, dan **Typographic Horizon**—serta mengatur ukuran dan posisinya agar jam tampil tajam, akurat mengikuti waktu sistem, dan tidak terpotong di berbagai rasio layar maupun bertabrakan dengan ikon desktop atau taskbar.

**Why this priority**: Inti nilai dari Atelier Horology adalah menghadirkan jam analog artistik yang terbaca sekilas dan proporsional di layar pengguna. Tanpa tampilan jam yang akurat, tajam, dan dapat diposisikan dengan tepat, fitur lainnya tidak memiliki nilai guna.

**Independent Test**: Dapat diuji secara mandiri dengan membuka aplikasi pada berbagai ukuran viewport (16:9, 16:10, ultrawide, dan vertikal), beralih di antara ketiga desain jam, lalu memverifikasi bahwa waktu sesuai jam sistem dan ukuran/posisi jam berubah proporsional tanpa terpotong atau terdistorsi.

**Acceptance Scenarios**:

1. **Given** pengguna membuka aplikasi untuk pertama kali, **When** jam tampil di layar, **Then** sistem menampilkan waktu lokal saat ini secara akurat dengan proporsi lingkaran jam yang bulat sempurna (tidak gepeng atau lonjong) pada rasio layar 16:9, 16:10, ultrawide, maupun vertikal.
2. **Given** pengguna memilih desain **Transit Chronometer**, **When** jam dirender, **Then** tampil latar gelap bernuansa slate/navy, indeks balok geometris tegas dengan lintasan menit mikro, angka minimal untuk keterbacaan jarak jauh, jarum jam/menit tegas, dan jarum detik berwarna aksen dengan counterweight cakram.
3. **Given** pengguna memilih desain **Nocturne Astrolabe**, **When** jam dirender, **Then** tampil latar midnight gelap yang low-glare, lingkaran panduan konsentris tipis, penanda jam radial bergaya astrolabe/geometris halus, dan jarum runcing bergaya sword/dauphine.
4. **Given** pengguna memilih desain **Typographic Horizon**, **When** jam dirender, **Then** tampil komposisi tipografi asimetris dengan ruang negatif luas yang menonjolkan angka kardinal (12–3–6–9) atau indeks split-ring, serta penunjuk detik berupa titik atau busur orbital di lintasan luar.
5. **Given** pengguna mengatur ukuran jam antara 30% hingga 95% dari sisi terpendek viewport dan menggeser posisi horizontal/vertikal, **When** pengaturan diterapkan, **Then** jam menskalakan diri secara proporsional tanpa terpotong tepi layar dan posisi bergeser menjauhi area ikon desktop atau taskbar.

---

### User Story 2 - Menyesuaikan Tampilan Jam secara Langsung di Mode Web (Priority: P2)

Sebagai pengguna yang sedang melakukan pratinjau atau penyesuaian di browser web, saya ingin menggunakan panel kontrol mengambang untuk mengubah seluruh opsi kustomisasi secara langsung, menyembunyikan panel saat ingin melihat tampilan penuh, dan memiliki preferensi yang tersimpan otomatis.

**Why this priority**: Mode web adalah lingkungan utama bagi pengguna untuk bereksperimen dengan kombinasi desain, ukuran, posisi, warna aksen, dan peredupan sebelum atau selain menggunakannya sebagai wallpaper.

**Independent Test**: Dapat diuji dengan membuka aplikasi di browser, mengubah setiap opsi pada panel kontrol mengambang, menyembunyikan/memunculkan panel via tombol dan shortcut keyboard, lalu memuat ulang halaman untuk memastikan preferensi terakhir tetap aktif.

**Acceptance Scenarios**:

1. **Given** pengguna membuka aplikasi di browser web, **When** halaman selesai dimuat, **Then** panel kontrol mengambang (floating drawer) tersedia untuk mengatur pilihan desain, ukuran (%), posisi horizontal & vertikal (%), mode gerakan detik (Halus/Sweep atau Detak Kuarsa/Tick), visibilitas jarum detik, visibilitas tanggal ringkas, warna aksen kustom, dan tingkat peredupan latar.
2. **Given** pengguna mengubah salah satu opsi kustomisasi di panel kontrol, **When** perubahan dilakukan, **Then** tampilan jam langsung memperbarui diri secara seketika tanpa perlu memuat ulang halaman.
3. **Given** panel kontrol mengambang sedang terbuka, **When** pengguna menekan tombol tutup/sembunyikan atau menekan shortcut keyboard yang ditetapkan, **Then** panel kontrol tersembunyi sehingga tampilan jam penuh dapat ditinjau dengan bersih, dan dapat dimunculkan kembali dengan tombol atau shortcut yang sama.
4. **Given** pengguna telah mengubah beberapa pengaturan di browser, **When** pengguna menutup lalu membuka kembali atau memuat ulang halaman web, **Then** aplikasi memulihkan seluruh preferensi terakhir secara otomatis.

---

### User Story 3 - Menjalankan Wallpaper Bersih & Offline di Lively Wallpaper (Priority: P3)

Sebagai pengguna Lively Wallpaper, saya ingin mengekspor dan memasang Atelier Horology sebagai wallpaper desktop yang berjalan sepenuhnya offline, menyembunyikan kontrol web secara otomatis, dan merespons perubahan pengaturan langsung dari panel Customize bawaan Lively dengan konsumsi sumber daya yang ringan.

**Why this priority**: Tujuan akhir aplikasi ini adalah berjalan sebagai wallpaper desktop 24/7 yang bersih, mandiri tanpa internet, dan terintegrasi mulus dengan kontrol bawaan Lively Wallpaper.

**Independent Test**: Dapat diuji dengan memuat paket ekspor aplikasi di lingkungan tanpa akses internet (atau host Lively Wallpaper), memverifikasi bahwa panel kontrol web tidak muncul, mengubah seluruh properti dari panel Customize Lively, dan memantau kelancaran serta efisiensi pemakaian sumber daya.

**Acceptance Scenarios**:

1. **Given** aplikasi dijalankan di dalam Lively Wallpaper, **When** wallpaper dimuat, **Then** panel kontrol mengambang mode web tersembunyi otomatis sehingga desktop sepenuhnya bersih tanpa elemen kontrol web.
2. **Given** wallpaper sedang aktif di Lively Wallpaper, **When** pengguna mengubah desain jam, ukuran, posisi, mode gerakan detik, visibilitas detik/tanggal, warna aksen, atau tingkat peredupan latar melalui panel Customize bawaan Lively, **Then** tampilan jam berubah seketika tanpa reload halaman.
3. **Given** perangkat dalam kondisi offline (tanpa koneksi internet), **When** paket wallpaper dibuka dari direktori lokal, **Then** seluruh font, tampilan jam, dan interaksi berjalan utuh tanpa aset yang hilang atau gagal dimuat.
4. **Given** wallpaper berjalan terus-menerus atau saat jendela/layar tertutup/tidak terlihat, **When** status visibilitas berubah, **Then** pembaruan animasi menyesuaikan diri untuk menjaga beban CPU dan GPU tetap rendah.

---

### User Story 4 - Memperluas Katalog dengan Desain Jam Baru (Priority: P4)

Sebagai desainer atau kontributor, saya ingin menambahkan desain jam analog ke-4 dan seterusnya ke dalam katalog desain secara modular tanpa mengubah logika mesin waktu, pengatur ukuran/posisi, panel kontrol web, maupun integrasi Lively Wallpaper.

**Why this priority**: Mendukung pertumbuhan koleksi desain Atelier Horology dalam jangka panjang tanpa menciptakan risiko regresi pada fitur inti.

**Independent Test**: Dapat diuji dengan menambahkan satu modul desain jam baru beserta registrasinya di katalog, lalu memverifikasi bahwa desain baru langsung muncul di pilihan mode web dan ikut tersinkronisasi ke daftar pilihan paket ekspor Lively Wallpaper.

**Acceptance Scenarios**:

1. **Given** sebuah modul desain jam baru ditambahkan dan didaftarkan pada katalog desain terpusat, **When** aplikasi dijalankan di mode web, **Then** desain baru tersebut otomatis tersedia di daftar pilihan desain pada panel kontrol tanpa perubahan pada modul lain.
2. **Given** sebuah modul desain jam baru terdaftar di katalog desain, **When** paket wallpaper Lively dikemas/dibangun, **Then** daftar pilihan desain pada konfigurasi Lively Wallpaper ikut tersinkronisasi secara otomatis.

---

### Edge Cases

- **Rasio layar ekstrem**: Bagaimana tampilan jam pada layar ultrawide (mis. 21:9 atau 32:9) maupun monitor vertikal (9:16)? Jam tetap berskala berdasarkan sisi terpendek viewport aktif (30%–95%) dan mempertahankan rasio aspek 1:1 sehingga tidak pernah terdistorsi menjadi elips.
- **Pergeseran posisi mendekati tepi**: Jika pengguna menggeser posisi horizontal atau vertikal hingga nilai ekstrem pada ukuran jam besar (mis. 95%), sistem membatasi pergeseran secara dinamis sesuai sisa ruang viewport aktif dalam rentang maksimum ±35% agar tepi jam tidak pernah terpotong atau keluar dari area pandang.
- **Interaksi visibilitas detik dan mode gerakan**: Jika pengguna menonaktifkan visibilitas jarum detik (`showSecondHand`), seluruh penunjuk detik—termasuk jarum detik maupun titik/busur orbital pada Typographic Horizon—disembunyikan sepenuhnya dan tidak memicu pekerjaan animasi detik.
- **Peredupan latar ekstrem**: Bagaimana keterbacaan jam saat peredupan latar berada di nilai minimum (0%) vs maksimum? Jarum dan indeks utama tetap memiliki kontras terbaca terhadap latar.
- **Preferensi lokal rusak atau tidak valid**: Apa yang terjadi jika data preferensi di browser lokal korup atau berisi ID desain yang sudah dihapus? Aplikasi kembali ke nilai bawaan yang aman tanpa gagal muat.
- **Jendela tersembunyi / layar terkunci**: Saat visibilitas halaman menjadi tidak aktif, laju pembaruan waktu berkurang untuk menghemat daya, lalu langsung menyinkronkan waktu akurat begitu kembali terlihat.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sistem WAJIB menyediakan tiga desain jam analog artistik awal yang berbeda karakter visual secara jelas: **Transit Chronometer**, **Nocturne Astrolabe**, dan **Typographic Horizon**, masing-masing dengan 1 tema gelap low-glare terkurasi untuk versi v1.
- **FR-002**: Setiap desain jam WAJIB menampilkan waktu lokal sistem secara akurat (jam, menit, detik, serta tanggal ringkas apabila diaktifkan) dengan posisi angka/tanggal yang stabil dan tidak bergeser saat berubah.
- **FR-003**: Sistem WAJIB merender setiap desain jam di atas kanvas SVG presisi `viewBox="0 0 1000 1000"` dengan titik pusat `(500, 500)` dan batas radius aman elemen visual `<= 450` (margin minimal 50 unit dari tepi kanvas), sehingga tetap tajam di berbagai resolusi (1080p, 2K, 4K) dan menjaga proporsi 1:1 tanpa distorsi elips di rasio layar 16:9, 16:10, ultrawide, maupun vertikal.
- **FR-004**: Pengguna HARUS dapat mengatur ukuran jam dalam rentang 30% hingga 95% dari sisi terpendek viewport aktif tanpa terpotong tepi.
- **FR-005**: Pengguna HARUS dapat mengatur posisi horizontal dan vertikal jam dalam rentang aman hingga ±35% yang dibatasi secara dinamis sesuai sisa ruang viewport aktif agar tepi jam tidak terpotong serta menghindari ikon desktop atau taskbar Windows.
- **FR-006**: Sistem WAJIB menyediakan 8 opsi kustomisasi inti berikut secara konsisten di mode web maupun mode Lively Wallpaper:
  1. Pilihan desain jam.
  2. Ukuran jam (%).
  3. Posisi horizontal & vertikal (%).
  4. Mode gerakan jarum detik: Halus (`Sweep`) atau Detak Kuarsa (`Tick`).
  5. Tampilkan/sembunyikan jarum detik (menyembunyikan seluruh penunjuk detik termasuk indikator orbital pada Typographic Horizon saat nonaktif).
  6. Tampilkan/sembunyikan tanggal ringkas (`showDate`, default `false`): format ringkas Bahasa Indonesia `DDD DD` kapital (contoh `RAB 30`, dengan `tabular-nums`); penempatan default di dalam dial: Transit Chronometer pada posisi jam 6 (`x=500, y=680`), Nocturne Astrolabe pada posisi jam 6 (`x=500, y=660`), dan Typographic Horizon pada sumbu horizontal di dalam angka 3 (`x=665, y=500`).
  7. Warna aksen kustom (`accentColor`): default bawaan per desain adalah `#14B8A6` (Transit Chronometer), `#D4AF37` (Nocturne Astrolabe), dan `#0EA5E9` (Typographic Horizon); override manual hanya mewarnai jarum/penanda detik serta aksen kunci, dan reset mengembalikan nilai default desain aktif.
  8. Tingkat peredupan latar (`bgDim`): rentang `0%–70%`, step `1%`, dan nilai default `0%` berupa overlay hitam semi-transparan di atas latar tema gelap terkurasi.
- **FR-007**: Dalam mode web, sistem WAJIB menyediakan panel kontrol mengambang (floating drawer) yang memperbarui tampilan jam secara langsung (real-time) saat opsi diubah serta menyediakan tombol "Reset ke Default" untuk mengembalikan seluruh pengaturan ke nilai bawaan.
- **FR-008**: Dalam mode web, pengguna HARUS dapat menyembunyikan dan memunculkan kembali panel kontrol mengambang melalui tombol di layar maupun shortcut keyboard: `H` atau `Ctrl+Shift+C` untuk toggle tampil/sembunyi (tombol `H` diabaikan saat fokus berada di elemen `input`, `select`, atau `textarea`), serta `Escape` untuk menutup panel jika sedang terbuka.
- **FR-009**: Dalam mode web, sistem WAJIB menyimpan preferensi terakhir pengguna di penyimpanan browser lokal (`localStorage`) dan memulihkannya saat aplikasi dibuka kembali; penyimpanan browser lokal ini TIDAK BOLEH dibaca atau menimpa pengaturan saat berjalan di mode Lively Wallpaper.
- **FR-010**: Sistem WAJIB mendeteksi mode Lively Wallpaper melalui sinyal lingkungan host Lively atau konfigurasi paket ekspor khusus Lively (serta mendukung override parameter URL untuk pratinjau), dan menyembunyikan panel kontrol mode web secara otomatis sehingga layar desktop sepenuhnya bersih.
- **FR-011**: Dalam mode Lively Wallpaper, seluruh 8 opsi kustomisasi inti WAJIB terhubung ke panel Customize bawaan Lively Wallpaper, selalu memprioritaskan nilai properti dari Lively sebagai sumber kebenaran, dan menerapkan perubahan secara langsung tanpa reload halaman.
- **FR-012**: Paket aplikasi hasil ekspor Lively Wallpaper (`dist-lively/`) WAJIB berjalan sepenuhnya secara offline menggunakan path aset relatif (`./`) tanpa referensi path absolut (`/assets/...`) dan tanpa ketergantungan jaringan eksternal, dengan bundel font lokal `Barlow Condensed` dan `Figtree`, serta menyertakan artefak wajib `index.html`, `LivelyInfo.json` (`Type: 1`, `FileName: "index.html"`, `IsAbsolutePath: false`), `LivelyProperties.json`, dan panduan/slot opsional `thumbnail.jpg` serta `preview.gif`.
- **FR-013**: Mesin waktu WAJIB mendukung mode gerak halus (`Sweep`) menggunakan `requestAnimationFrame` dengan FPS cap `30 fps` default di mode Lively (dan hingga `60 fps` di mode Web), mode detak kuarsa (`Tick`) yang dijadwalkan selaras awal detik (`1` pembaruan/detik), menghentikan loop pembaruan saat `document.visibilitychange` (`document.hidden === true`) lalu melakukan *resync* ke `Date.now()` saat aktif kembali, serta dilarang memakai filter SVG berat (`feGaussianBlur` / `drop-shadow` berlapis) secara default.
- **FR-014**: Seluruh label antarmuka pengguna dan dokumentasi operasional WAJIB menggunakan Bahasa Indonesia yang ringkas dan jelas.
- **FR-015**: Katalog desain jam HARUS bersifat modular sehingga penambahan desain jam ke-4 dan seterusnya hanya membutuhkan modul desain baru dan registrasi pada katalog tanpa mengubah fitur inti, serta daftar pilihan Lively Wallpaper tersinkronisasi saat pengemasan.

### Key Entities

- **Clock Design**: Representasi satu gaya jam analog artistik dalam katalog; memiliki identitas unik, nama tampilan, deskripsi karakter visual, warna aksen bawaan, dan komponen tampilan jam.
- **Clock Preferences**: Kumpulan konfigurasi aktif pengguna yang mencakup desain terpilih, ukuran (%), posisi horizontal (%), posisi vertikal (%), mode gerakan detik (`Sweep` / `Tick`), status tampil detik, status tampil tanggal ringkas, warna aksen kustom, dan tingkat peredupan latar.
- **Host Environment**: Konteks tempat aplikasi berjalan (`Web Mode` atau `Lively Wallpaper Mode`) yang menentukan visibilitas panel kontrol mengambang serta sumber pembacaan/pembaruan preferensi.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ketiga desain jam awal tampil dengan karakter visual yang jelas berbeda dan menunjukkan waktu lokal sistem dengan akurasi di bawah 1 detik terhadap jam sistem.
- **SC-002**: Pada pengujian lintas rasio layar (16:9, 16:10, ultrawide 21:9, dan vertikal 9:16) di seluruh rentang ukuran 30%–95%, 100% desain jam tetap berbentuk lingkaran proporsional (rasio 1:1) tanpa potongan tepi pada posisi terpusat.
- **SC-003**: Seluruh 8 opsi kustomisasi inti dapat diubah dan terlihat hasilnya secara langsung di layar dalam waktu kurang dari 100 ms pada mode web maupun panel Customize Lively Wallpaper tanpa reload halaman.
- **SC-004**: Dalam mode Lively Wallpaper, 0 elemen kontrol web terlihat di desktop dan paket wallpaper dapat dimuat 100% utuh dalam kondisi offline (tanpa permintaan jaringan eksternal yang gagal).
- **SC-005**: Menambahkan desain jam ke-4 ke dalam katalog dapat diselesaikan dengan menambah satu modul desain dan satu entri registrasi tanpa menyentuh kode pengatur waktu, skala/posisi, panel kontrol web, maupun adapter Lively.
- **SC-006**: Saat berjalan 24/7 sebagai wallpaper desktop, mode `Tick` hanya memicu `1` pembaruan/detik selaras awal detik, mode `Sweep` dibatasi default `30 fps` di mode Lively (maksimal `60 fps` di mode Web), loop berhenti saat `document.hidden === true` lalu *resync* ke `Date.now()` saat aktif kembali, dan tidak ada filter SVG berat (`feGaussianBlur` / `drop-shadow` berlapis) aktif secara default sehingga beban CPU/GPU tetap ringan.

## Assumptions

- **Desain, ukuran, dan posisi bawaan**: Saat pertama kali dibuka tanpa preferensi tersimpan, aplikasi menggunakan desain awal **Transit Chronometer** (aksen `#14B8A6`), ukuran bawaan `72%` dari sisi terpendek viewport, posisi terpusat (horizontal `0%`, vertikal `0%`), mode gerak detik `Tick` (1 detik), jarum detik aktif (`showSecondHand: true`), tanggal ringkas nonaktif (`showDate: false`), dan peredupan latar `bgDim: 0%`.
- **Shortcut keyboard**: Mode web menggunakan `H` atau `Ctrl+Shift+C` untuk toggle panel kontrol (mengabaikan `H` saat fokus di `input`/`select`/`textarea`) dan `Escape` untuk menutup panel, yang dijelaskan secara ringkas di UI mode web.
- **Format tanggal ringkas**: Tanggal ringkas menggunakan format `DDD DD` kapital dalam Bahasa Indonesia (mis. `RAB 30`) dengan `tabular-nums` agar posisi karakter stabil.
- **Sumber waktu**: Aplikasi mengandalkan waktu lokal sistem operasi pengguna sehingga tidak memerlukan server waktu eksternal saat offline.
- **Target lingkungan Lively Wallpaper**: Paket ekspor ditujukan untuk Lively Wallpaper di Windows dengan dukungan panel properti kustomisasi bawaan Lively dan pembaruan properti secara langsung.
