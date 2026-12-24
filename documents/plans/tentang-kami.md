# Master plan dan prompt: halaman Tentang kami

Status: disetujui pemilik web dan sudah dibuat di `ARYA`, 2026-12-24. Persetujuan visual BKAL UPJ masih menunggu.

Bagian divisi dan pengurus sudah diganti oleh [rancangan dengan foto asli](divisi-dan-pengurus.md).

Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md). Bagian lain dokumen ini mencatat rancangan sebelum dibuat.

## 1. Pratinjau

Teks profil diambil dari database lokal. Siluet dan tulisan "Nama pengurus" hanya penanda tempat, karena foto dan nama asli belum ada.

![Laptop](tentang-kami-desain-baru.webp)

Tablet di kiri, HP di kanan.

![Tablet dan HP](tentang-kami-hp-tablet.webp)

Dua objek 3D baru untuk Sosmas dan PSDM, dibuat di Blender dengan bahan yang sama seperti objek lain.

![Objek baru](tentang-kami-objek-baru.webp)

## 2. Masukan pemilik web dan jawabannya

| Masukan | Perbaikan |
| --- | --- |
| Draf pertama datar dan terasa seperti template | Panggung gelap, kartu kaca dan objek 3D dari Beranda |
| Huruf loncat dari besar ke kecil pada visi dan misi | Visi dan misi menjadi dua kartu sama tinggi dengan jenis huruf yang sama |
| Divisi harus KWU, Sosmas, PSDM dan Kominfo | Satu kartu per divisi, dengan BPH di urutan pertama |
| Setiap divisi menampilkan foto pengurusnya | Foto besar berbaris empat, nama dan jabatan di bawahnya |

## 3. Susunan halaman

| Urutan | Bagian | Diambil dari Beranda | Latar |
| --- | --- | --- | --- |
| 1 | Pembuka, desa di depan matahari putih | Pembuka Beranda | Hijau muda ke hijau tua |
| 2 | Sejarah, tiga bingkai 2020, 2024 dan 2025 | Bingkai "Cerita dari desa binaan" | Panggung gelap |
| 3 | Visi dan misi, dua kartu berdampingan | Kaca kartu "Program unggulan" | Panggung gelap |
| 4 | Lima nilai inti di undakan | Kartu "Program unggulan" | Panggung gelap |
| 5 | BPH dan empat divisi dengan foto pengurus | Pita "Dampak program" | Putih |
| 6 | Footer desa | Tidak berubah | Hijau tua |

## 4. Sistem desain

### Skala huruf

Ukuran pada laptop 1366 px. Jarak antartingkat dijaga supaya tidak ada loncatan seperti draf sebelumnya, yang turun dari 82 px langsung ke 18 px.

| Tingkat | Dipakai untuk | Ukuran | Huruf |
| --- | --- | --- | --- |
| 1 | Judul bagian | 76 px | Bricolage Grotesque sempit |
| 2 | Judul dan isi visi, judul misi, singkatan divisi | 48 px | Bricolage Grotesque sempit |
| 3 | Nama nilai | 28 px | Bricolage Grotesque sempit |
| 4 | Butir misi | 24 px | Bricolage Grotesque sempit |
| 5 | Kepanjangan divisi dan nama pengurus | 20 px | Bricolage Grotesque sempit |
| 6 | Cerita, tugas dan jabatan | 16 sampai 18 px | Plus Jakarta Sans |

### Kartu dan foto

| Unsur | Aturan |
| --- | --- |
| Kaca | Tepi putih tipis, sudut 28 px, cahaya dari atas, sama dengan `.program-face` dan `.impact-band` |
| Warna | `#248c62`, `#719c44`, `#137d82`, `#4a9440`, `#0f7a5a` |
| Foto pengurus | Tegak di laptop dan tablet, persegi di HP, sudut 18 px, semua sama besar |
| Tanpa foto atau tanpa izin | Siluet, supaya barisan tetap rapi |
| BPH dengan satu atau dua orang | Nama di samping foto, supaya kartu tidak kosong sebelah |

### Objek 3D

| Nilai atau divisi | Objek |
| --- | --- |
| Gotong Royong Partisipatif | Ransel relawan |
| Kejujuran & Akuntabilitas Data | Kalender dengan tanda periksa |
| Keberlanjutan Ruang & Ekosistem | Desa |
| Empati & Martabat Warga | Tetes air |
| Kolaborasi Lintas Disiplin | Dua cincin terkait |
| BPH | Megafon |
| KWU | Warung digital |
| Sosmas | Kotak donasi dengan hati, objek baru |
| PSDM | Tanaman tumbuh dengan bintang, objek baru |
| Kominfo | Kamera |

### Susunan per layar

| Lebar layar | Visi dan misi | Nilai inti | Divisi |
| --- | --- | --- | --- |
| Di atas 1000 px | Berdampingan | Lima kartu dalam undakan | Keterangan di kiri, empat foto di kanan |
| 700 sampai 1000 px | Berdampingan | Tiga kartu lalu dua kartu lebar | Keterangan di atas, empat foto di bawah |
| 600 sampai 699 px | Bertumpuk | Tiga kartu lalu dua kartu lebar | Keterangan di atas, empat foto di bawah |
| Di bawah 600 px | Bertumpuk | Digeser ke samping seperti Beranda | Objek di sudut, foto dua per baris |

## 5. Isi divisi yang perlu dipastikan

Kepanjangan dan tugas di bawah ini adalah usulan. Semuanya bisa diubah lewat CMS.

| Divisi | Kepanjangan | Tugas |
| --- | --- | --- |
| BPH | Badan Pengurus Harian | Mengarahkan strategi organisasi, tata kelola dan kesinambungan antarperiode |
| KWU | Kewirausahaan | Mengelola usaha dan penggalangan dana untuk kegiatan DAKAURI |
| Sosmas | Sosial Masyarakat | Merancang dan menjalankan program pengabdian bersama warga desa |
| PSDM | Pengembangan Sumber Daya Mahasiswa | Merekrut, melatih dan menjaga kekompakan anggota |
| Kominfo | Komunikasi dan Informasi | Mengelola media, dokumentasi dan kabar kegiatan |

Divisi lama di database lokal sudah terhubung ke program dan agenda, jadi diganti namanya, bukan dihapus.

| Divisi lama | Menjadi | Terhubung sekarang |
| --- | --- | --- |
| Pengurus Inti (BPH) | Badan Pengurus Harian (BPH) | 3 pengurus, 1 agenda |
| Pengabdian & Pemberdayaan Desa | Sosial Masyarakat (Sosmas) | 2 pengurus, 4 program, 1 agenda |
| Edukasi & Pemberdayaan Sosial | Pengembangan Sumber Daya Mahasiswa (PSDM) | 1 pengurus, 1 program yang dipindah ke Sosmas |
| Media, Dokumentasi & Kemitraan | Komunikasi dan Informasi (Kominfo) | 1 pengurus, 1 program, 2 agenda |
| Belum ada | Kewirausahaan (KWU) | Divisi baru |

Singkatan dibaca dari tanda kurung pada nama divisi, jadi struktur database tidak berubah.

## 6. Hasil uji pratinjau

Diuji pada lebar 320, 360, 390, 600, 768, 820, 1001, 1024, 1366, 1440, 1920 dan 2560 px. Tidak ada halaman yang bergeser ke samping, teks yang keluar dari kartu, atau teks divisi yang tertutup objek.

| Ukuran | Tinggi sekarang | Tinggi desain baru |
| --- | --- | --- |
| Laptop 1366 x 768 | 4,16 layar | 6,03 layar |
| Tablet 820 x 1180 | 2,57 layar | 4,42 layar |
| HP 390 x 844 | 5,01 layar | 7,51 layar |

Tambahan tinggi berasal dari 18 foto pengurus. Belum diuji: gerakan, kecepatan, axe-core, keyboard, Safari, Firefox dan perangkat asli.

## 7. Master prompt

```text
Bangun ulang halaman /about DAKAURI sebagai kelanjutan Beranda. Baca
AGENTS.md, Architecture 02, PRD 01, TRD 01, home.css dan
documents/plans/tentang-kami.md dulu. Ikuti pratinjau di dokumen itu.

ARAH
Pakai ulang bahan Beranda, jangan membuat gaya kartu baru: panggung
.stage-flow, kaca .program-face, bingkai .film-frame, pita .impact-band dan
TerraceEdge. Ikuti skala huruf enam tingkat. Jangan menaruh huruf raksasa
langsung di sebelah huruf kecil.

SUSUNAN
1. Pembuka: latar hijau muda, matahari putih terbenam di balik sawah, desa 3D
   di depannya, judul "Tentang kami". Sawah terakhir menyatu dengan panggung.
2. Sejarah: judul dan cerita di kiri. Di kanan tiga bingkai miring dengan
   nama program dan tahun besar. Setiap bingkai membuka halaman programnya.
3. Visi dan misi: dua kartu kaca sama lebar dan sama tinggi. Visi satu
   pernyataan. Misi berupa butir yang dipisah garis tipis, tanpa ikon.
4. Lima nilai inti: lima kartu kaca yang turun seperti undakan, objek 3D di
   atas dan nama nilai di bawah. Miring mengikuti kursor seperti Beranda.
5. Divisi dan pengurus: latar putih, pilihan periode di kanan judul. BPH
   dulu, lalu KWU, Sosmas, PSDM dan Kominfo. Setiap kartu berisi objek 3D,
   singkatan, kepanjangan, tugas, dan foto semua pengurus divisi itu.
6. Footer tidak berubah.

ATURAN
- Data tetap dari getPublicOrganizationData. Kelompokkan pengurus dengan
  divisionId. Jangan mengubah struktur database atau filter izin foto.
- Baca singkatan dari tanda kurung pada nama divisi. Tanpa tanda kurung,
  tampilkan nama lengkapnya saja.
- Foto, nama dan jabatan diisi pengurus lewat CMS. Jangan mengarang nama dan
  jangan memakai foto orang lain.
- Bingkai sejarah hanya memakai program terbit, urut tahun, maksimal tiga.
- Pertahankan #struktur-pengurus, ?periodId, aria-current dan status 404.
- Pindahkan gaya bersama dari home.css ke satu berkas, jangan disalin.
- Tambahkan objek Sosmas dan PSDM ke sections.py dan public/3d.
- Seluruh teks ada di HTML dari server dan tidak menunggu animasi.
- Gambar dimuat saat mendekati layar. Jangan menambah pustaka atau font.
- Gerakan minimal: semua kartu diam. Kartu geser di HP bisa dipakai keyboard.
- Tampilan Beranda, halaman publik lain dan CMS tidak berubah.

KEADAAN KHUSUS
- Divisi tanpa pengurus: "Belum ada pengurus pada periode ini." di kartunya.
- Divisi baru dari CMS: pakai objek desa sebagai cadangan.
- Profil, divisi atau periode kosong: pesan yang sudah ada tetap tampil.
- Satu sampai dua belas pengurus per divisi, nama panjang, nilai sampai 240
  huruf dan jumlah misi berapa pun tetap rapi.

SELESAI JIKA
- Tidak ada yang terpotong, tertutup atau bergeser dari 320 sampai 2560 px.
- Kontras 4,5:1 untuk teks biasa dan 3:1 untuk teks besar. Area sentuh 44 px.
- Foto tanpa izin tidak ada di HTML.
- axe-core 0 pelanggaran, bisa dipakai dengan keyboard dan tanpa JavaScript.
- Lighthouse mobile Performance minimal 80, LCP maksimal 2,5 detik, CLS
  maksimal 0,1 dan muatan awal maksimal 2 MB.
- PRD, TRD, Architecture 02, Architecture 04 dan CHANGELOG diperbarui.
```

## 8. Rencana pengerjaan

| Langkah | Berkas | Hasil |
| --- | --- | --- |
| 1. Bahan bersama | `home.css` ke `stage.css` | Beranda dan Tentang kami memakai satu sumber gaya |
| 2. Struktur | `about/page.tsx`, `ValueDeck.tsx`, `DivisionBand.tsx` | Urutan baca benar dan pengurus menyatu dengan divisinya |
| 3. Gaya halaman | `about.css` baru | Empat susunan layar |
| 4. Objek 3D | `sections.py`, `public/3d` | Kotak donasi dan tanaman |
| 5. Data divisi | `seed.ts` dan database lokal | Lima kelompok sesuai bagian 5, program dan agenda tetap terhubung |
| 6. Gerakan | `PageMotion.tsx` | Kartu miring mengikuti kursor, diam pada gerakan minimal |
| 7. Tes | `tests/about.test.ts` | Pengelompokan, singkatan, foto tanpa izin, divisi kosong, objek cadangan |
| 8. Uji tampilan | Semua ukuran di atas, dua periode, Beranda sebelum dan sesudah | Tidak ada perubahan di Beranda |
| 9. Dokumentasi | PRD 01, TRD 01, Architecture 02 dan 04, CHANGELOG | Sesuai dengan hasil di web |

### Yang perlu diperhatikan

| Hal | Penanganan |
| --- | --- |
| Aturan sekarang membatasi kartu kaca hanya untuk Beranda | Perbarui AGENTS.md dan Architecture 02, karena pemilik web meminta kartu yang sama |
| Foto pengurus butuh izin orangnya | Unggah lewat CMS dan centang persetujuan. Tanpa itu, siluet yang tampil |
| Halaman di HP panjang | Rapatkan jarak saat dibuat |
| Persetujuan visual BKAL UPJ | Tetap menunggu |
