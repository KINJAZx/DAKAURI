# Master prompt dan rencana: Dampak program dan Kabar dari lapangan

Status: pilihan 1 (kaca gelap) dipilih pemilik web dan sudah dibuat pada 2026-12-24. Versi 1 (rumah beratap genteng) ditolak. Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md).

Isi dokumen: masalah sekarang, konsep baru, master prompt siap pakai, lalu rencana pengerjaan.

## 1. Pratinjau

Dibuat di browser uji dengan font, objek 3D dan data contoh dari web. "Kabar dari lapangan" sama di kedua pilihan.

### Pilihan 1: kaca gelap (rekomendasi)

![Pilihan 1](pilihan-1-kaca-gelap.webp)

### Pilihan 2: warna terang

![Pilihan 2](pilihan-2-warna-terang.webp)

### HP dan tablet

Dari kiri: pilihan 1 di HP 390 px, pilihan 2 di HP 390 px, pilihan 1 di tablet 820 px.

![HP dan tablet](pratinjau-hp-tablet.webp)

Gambar berita masih ilustrasi contoh yang memiliki tulisan di dalamnya, sehingga tulisannya bisa terpotong. Ganti dengan foto kegiatan asli sebelum rilis.

## 2. Masalah sekarang

Diukur pada web lokal, 2026-12-24.

| Bagian | Masalah | Bukti |
| --- | --- | --- |
| Dampak program | Terlalu panjang | 2,59 layar di laptop 1366 x 768 dan 2,22 layar di HP 390 x 844 |
| Dampak program | Banyak ruang kosong | Angka 2 dan 3 hanya menggambar 2 dan 3 genteng kecil di baris yang lebar |
| Dampak program | Perbandingan menyesatkan | Genteng 640 jam terlihat lebih besar dari 450 buku, padahal satuannya berbeda |
| Dampak program | Asal angka tidak jelas | Nama program baru terlihat setelah "Sumber data" dibuka |
| Dampak program | Satu program hilang | Hanya 6 dari 9 angka tampil, sehingga PHP2D 2020 tidak muncul |
| Kabar dari lapangan | Berat sebelah | Kolom kanan kosong di bawah dua judul |
| Kabar dari lapangan | Berita kedua dan ketiga tanpa gambar | Gambarnya sudah tersedia di data |
| Kabar dari lapangan | Kategori tidak tampil | Architecture 02 bagian 4 meminta tanggal dan kategori |

## 3. Konsep

### Dampak program: satu pita untuk satu program

Setiap program mendapat satu pita lebar. Objek 3D program muncul keluar dari tepi atas pita. Di sebelahnya ada nama program, lalu tiga angka besar yang sejajar antar pita.

Pengunjung langsung mengenali program dari objek yang sama di "Program unggulan", lalu membaca hasilnya dari kiri ke kanan. Kesembilan angka tampil tanpa ruang kosong.

| | Pilihan 1: kaca gelap | Pilihan 2: warna terang |
| --- | --- | --- |
| Tampilan | Panggung hijau gelap dengan pita kaca, satu gaya dengan "Program unggulan" dan galeri | Latar putih dengan pita hijau tua, hijau daun dan hijau |
| Kelebihan | Paling menyatu dengan bagian yang sudah disukai | Memberi jeda terang setelah dua bagian gelap |
| Kekurangan | Tiga bagian gelap berurutan sebelum halaman menjadi terang | Berbeda gaya dari dua bagian di atasnya |

### Kabar dari lapangan: panel judul dan tiga berita

Panel hijau daun di kiri memuat judul, tombol dan megafon 3D yang juga dipakai di halaman Berita. Di kanan, berita terbaru mendapat kartu besar dan dua berita lain berada di bawahnya. Semua berita kini punya gambar, kategori dan tanggal.

### Pilihan yang ditolak

| Pilihan | Alasan ditolak |
| --- | --- |
| Versi 1: rumah beratap genteng | Tidak disukai pemilik web. Datar dan tidak menyatu dengan bagian 3D |
| Satu genteng untuk satu capaian | Membandingkan satuan yang berbeda dan membuat ruang kosong |
| Tab atau carousel per program | Menyembunyikan data yang seharusnya langsung terbaca |
| Angka dijumlahkan menjadi satu total | Dilarang TRD-02 selama belum ada rumus yang disetujui |

## 4. Struktur layout

### Laptop dan desktop (901 px ke atas)

```text
DAMPAK PROGRAM
Dampak program                                    [Portofolio dampak]
Hasil yang tercatat dari tiga program unggulan.

   objek
+--  3D  ------------------------------------------------------------+
|  buku     DAMBADES 2025        450          2           42         |
|           Paviliun Literasi    eksemplar    unit        mahasiswa  |
|           Sumber data 2025     nama angka   nama angka  nama angka |
+--------------------------------------------------------------------+
+--  3D  ------------------------------------------------------------+
|  usaha    DAMBADES 2024        3            95          640        |
+--------------------------------------------------------------------+
+--  3D  ------------------------------------------------------------+
|  air      PHP2D 2020           180          4           28         |
+--------------------------------------------------------------------+

KABAR DARI LAPANGAN
+----------------+  +--------------------------+------------------+
| Kabar dari     |  | foto berita utama        | Judul besar      |
| lapangan       |  |                          |                  |
| kalimat        |  |                          | Kategori         |
| [Semua berita] |  |                          | Tanggal          |
|                |  +--------------------------+------------------+
|                |  +--------+--------------+  +--------+---------+
|   megafon 3D   |  | foto   | Judul        |  | foto   | Judul   |
|                |  |        | Kategori Tgl |  |        | Kat Tgl |
+----------------+  +--------+--------------+  +--------+---------+
```

### Ukuran per layar

| Layar | Dampak program | Kabar dari lapangan |
| --- | --- | --- |
| 901 px ke atas | Pita satu baris: objek, nama, tiga angka | Panel judul 3,7 bagian dan berita 8,3 bagian |
| 600 sampai 900 px | Objek di kiri, nama di atas tiga angka | Panel judul, berita utama, dua berita berdampingan |
| Di bawah 600 px | Objek di kanan atas, angka utama besar, dua angka di bawahnya | Semua bertumpuk, dua berita dengan foto di kiri |
| HP miring | Ikut susunan 600 sampai 900 px, tinggi menyesuaikan isi | Ikut susunan 600 sampai 900 px |

### Hasil ukur pratinjau

Diukur di browser uji, 2026-12-24. Angka adalah tinggi bagian dibanding tinggi layar.

| Layar | Dampak sekarang | Dampak pratinjau | Kabar sekarang | Kabar pratinjau |
| --- | --- | --- | --- | --- |
| 1366 x 768 | 2,59, 6 angka | 1,01, 9 angka | 1,26 | 1,00 |
| 1920 x 1080 | belum diukur | 0,98 | belum diukur | 1,00 |
| 820 x 1180 | belum diukur | 0,99 | belum diukur | 0,95 |
| 390 x 844 | 2,22, 6 angka | 1,96, 9 angka | 1,24 | 1,45, kini bergambar |

Kontras teks terendah di empat ukuran itu: 6,46:1 di pilihan 1, serta 5,61:1 di pilihan 2 dan Kabar. Batas minimalnya 4,5:1.

## 5. Master prompt

Salin seluruh isi kotak ini untuk memulai pengerjaan.

```text
PERAN
Kamu adalah desainer grafis senior sekaligus front-end engineer untuk website
UKM DAKAURI, Universitas Pembangunan Jaya. Buat hasil yang terlihat dirancang
khusus untuk DAKAURI, bukan template.

TUGAS
Rancang ulang dua bagian di Beranda: "Dampak program" (#dampak) dan
"Kabar dari lapangan". Jangan mengubah bagian lain, CMS, API atau database.

BACA DULU
AGENTS.md, documents/architecture/02-design-system-motion-3d.md bagian 4 dan 9,
documents/plans/dampak-dan-kabar.md, src/app/(public)/page.tsx,
src/app/(public)/home.css, src/components/public/Motif.tsx,
src/components/home/HomeMotion.tsx, src/lib/services/publicData.ts.

KONSEP
1. Dampak program: satu pita lebar untuk satu program, dengan objek 3D yang
   muncul keluar dari tepi atas pita dan tiga angka besar yang sejajar.
2. Kabar dari lapangan: panel judul dengan megafon 3D, satu berita utama besar
   dan dua berita pendamping.

GAYA: [PILIHAN 1 atau PILIHAN 2]
Pilihan 1, kaca gelap: latar #011e19 dengan cahaya hijau #0b4a38 di tengah.
  Pita kaca memakai resep .program-face di home.css: garis tepi putih tipis,
  kilau di dalam, bayangan gelap. Warna objek: #248c62, #719c44, #137d82,
  lalu menggelap ke #0a4a39 sebelum teks dimulai dan berakhir di #063d31.
  Teks putih.
Pilihan 2, warna terang: latar putih. Pita polos --pine, --leaf, --action.
  Teks putih, kecuali --forest di atas --leaf.

WARNA UMUM
--forest #032d22  --pine #064532  --action #087749
--leaf #b9ef98    --mist #e8faf1  --muted #456457
Jangan pakai teks --action di atas --leaf, kontrasnya hanya 4,24:1.

HURUF
Judul dan angka: Bricolage Grotesque melalui h2, h3 atau .poster-type.
Teks lain: Plus Jakarta Sans. Atur ukuran saja, jangan jenis, tebal atau lebar.

DAMPAK PROGRAM
- Sumber data: featuredPrograms[].metrics. Jangan menambah query baru.
- Tampilkan maksimal 3 program unggulan pertama yang punya angka.
- Kepala bagian: judul h2, kalimat "Hasil yang tercatat dari tiga program
  unggulan." yang menyesuaikan jumlah program, tombol "Portofolio dampak".
- Objek 3D dari programArt(slug), alt kosong. Program tanpa objek memakai
  cover yang diizinkan, atau tanpa gambar.
- Nama program adalah h3 dengan tautan ke /programs/[slug]. Teks sebelum
  titik dua menjadi label kecil. Nama tanpa titik dua tampil utuh.
- Setiap angka: nilai besar, satuan, nama angka. Ketiga angka rata atas dan
  sejajar antar pita.
- "Sumber data [tahun]" memakai details dan summary. Saat dibuka, pita
  memanjang ke bawah dan menampilkan nama angka, tahun dan sumbernya.
  Jika tahun ketiga angka berbeda, tulis tahun di samping setiap angka.
- Lebih dari 3 angka: tautan "Lihat [n] angka lainnya" ke halaman program.
- Tinggi pita memakai min-height, bukan height, supaya nama panjang tidak
  keluar dari pita.
- Jangan menjumlahkan atau membandingkan angka antarprogram.
- Tanpa data: "Data dampak belum tersedia." dan tombol portofolio tetap ada.

KABAR DARI LAPANGAN
- Sumber data: latestNews, maksimal 3 berita, urutan dari server.
- Latar --mist. Semua kartu bersudut 28 px, sama dengan kartu program.
- Panel judul --leaf: h2, kalimat "Cerita terbaru relawan dan warga desa
  binaan.", tombol "Semua berita", megafon /3d/kabar.webp di kanan bawah.
- Berita utama: foto di kiri, bidang --forest di kanan berisi judul h3 besar,
  kategori dan tanggal.
- Dua berita lain: kartu putih, foto di kiri, judul, kategori, tanggal.
- Setiap kartu adalah satu tautan. Saat disorot, judul bergaris bawah.
- Tanpa foto yang diizinkan: kartu teks saja, tanpa kotak kosong.
- 1 berita: hanya kartu utama. 2 berita: kartu kedua selebar kolom.
  Tanpa berita: "Belum ada berita yang diterbitkan." di samping panel judul.
- Gunakan loading="lazy", width, height dan teks alt dari CMS.

GERAK
Hanya satu: objek 3D naik sedikit ke posisinya saat pita masuk layar, mengikuti
guliran. Teks dan angka tidak bergerak. Dengan prefers-reduced-motion atau tanpa
JavaScript, semua langsung tampil. Hapus efek genteng yang lama.

RESPONSIF
Ikuti tabel di bagian 4 dokumen rencana. Dukung 320 sampai 2560 px dan HP miring.
Teks tidak terpotong, tidak ada geser horizontal, area sentuh minimal 44 px
untuk tombol dan "Sumber data".

LARANGAN
Kaca dan gradasi di luar bagian Dampak pilihan 1, warna di luar daftar di atas,
label huruf besar semua, nomor 01 02 03, panah pada tautan biasa, angka yang
bergerak naik, emoji, foto stok, angka atau kutipan buatan.

SELESAI JIKA
- Kedua bagian sekitar satu layar di 1366 x 768 dan 1920 x 1080.
- Typecheck, lint, build dan semua tes lolos.
- axe 0 pelanggaran di 360 dan 1440 px, kontras teks minimal 4,5:1.
- Tidak ada teks terpotong di 10 ukuran layar.
- Lighthouse mobile Beranda: Performance >= 80, LCP <= 2,5 detik, CLS <= 0,1,
  ukuran awal <= 2 MB.
- Semua kondisi data kosong dan sebagian sudah dicoba.
- Architecture 02, Architecture 04 dan CHANGELOG diperbarui.
- Tunjukkan tangkapan layar HP, tablet dan laptop. Laporkan yang belum diuji.
- Jangan commit atau push sebelum diminta.
```

## 6. Rencana pengerjaan

| Tahap | Pekerjaan | File | Selesai jika |
| --- | --- | --- | --- |
| 1. Struktur | Susun ulang HTML kedua bagian dan hubungkan ke data yang ada | `page.tsx` | Sembilan angka dan kategori berita tampil di HTML server |
| 2. Dampak | Buat pita, objek 3D dan angka sejajar sesuai gaya terpilih | `home.css` | Sembilan angka terbaca dan sejajar |
| 3. Kabar | Buat panel judul, megafon, kartu utama dan dua kartu | `home.css` | Tidak ada kolom kosong |
| 4. Responsif | Atur tablet, HP dan HP miring | `home.css` | Tidak ada teks terpotong di 10 ukuran |
| 5. Gerak | Ganti efek genteng dengan objek 3D yang naik ke posisinya | `HomeMotion.tsx` | Diam saat gerak dikurangi |
| 6. Kondisi data | Coba 0, 1, 2 dan 3 program serta berita, tanpa foto, judul panjang | data uji sementara | Tidak ada layout rusak |
| 7. Pemeriksaan | Typecheck, lint, tes, axe, kontras, Lighthouse, tangkapan layar | tidak ada | Semua syarat di master prompt lolos |
| 8. Dokumentasi | Catat aturan baru dan hasil uji, perbarui web lokal | `architecture/02`, `04`, `CHANGELOG.md` | Dokumen sama dengan web |

`TileCount` dihapus dari `Motif.tsx` karena tidak dipakai lagi. API, database dan CMS tidak berubah.

## 7. Risiko dan cara mengatasinya

| Risiko | Penanganan |
| --- | --- |
| Data dan foto di web masih contoh | Ganti lewat CMS sebelum rilis. Layout tidak perlu diubah |
| Objek toko dipakai untuk renovasi madrasah | Objek mengikuti kartu "Program unggulan" sekarang. Objek ruang kelas bisa dibuat terpisah |
| Angka utama adalah angka pertama yang diisi di CMS | Pengurus mengisi angka terpenting lebih dulu. Catat di panduan admin |
| Foto kecil memotong wajah | Uji dengan foto asli dan atur titik tengah foto |
| Foto dan objek 3D memperberat halaman | Foto dimuat saat mendekati layar, lalu ukur ulang dengan Lighthouse |
| Nama program sangat panjang | Judul turun baris dan pita ikut meninggi |

## 8. Keputusan yang dibutuhkan

| Keputusan | Rekomendasi | Pemutus |
| --- | --- | --- |
| Gaya Dampak program | Pilihan 1, kaca gelap, karena menyatu dengan bagian yang sudah disukai | Pemilik web |
| Aturan warna polos | Pilihan 1 menambah satu bagian kaca, jadi `AGENTS.md` dan Architecture 02 bagian 9 ikut diperbarui | Pemilik web |
| Tampilkan 9 angka, bukan 6 | Ya, supaya PHP2D 2020 ikut tampil | Pemilik web |
| Persetujuan visual akhir | Setelah tangkapan layar hasil jadi, tanggal TBD | BKAL UPJ |
