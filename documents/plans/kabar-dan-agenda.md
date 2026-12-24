# Master plan dan prompt: Kabar dari lapangan dan Agenda terdekat

Status: pilihan 2 disetujui pemilik web dan sudah dibuat di `ARYA`, 2026-12-24. Persetujuan visual BKAL UPJ masih menunggu.

Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md). Bagian 2 mencatat keadaan sebelum perubahan. Tinggi di bagian 3 berasal dari pratinjau.

Isi dokumen: pratinjau, masalah sekarang, konsep, sistem desain, master prompt siap pakai, lalu rencana pengerjaan.

## 1. Pratinjau

Dibuat di browser uji dengan font, warna, objek 3D dan data contoh dari web. Ringkasan berita utama di pratinjau adalah teks contoh. Web memakai ringkasan asli dari isi berita.

### Pilihan 2: papan kabar (rekomendasi)

Berita dan agenda menjadi satu papan. Kartu agenda menggantikan panel megafon yang kosong.

![Pilihan 2](kabar-agenda-pilihan-2-papan-kabar.webp)

### Pilihan 1: majalah desa

Berita dan agenda tetap dua bagian terpisah, dengan foto utama yang lebih besar.

![Pilihan 1](kabar-agenda-pilihan-1-majalah-desa.webp)

### HP dan tablet

![HP dan tablet](kabar-agenda-hp-tablet.webp)

## 2. Masalah sekarang

Diukur pada web lokal, 2026-12-24, laptop 1366 x 768 kecuali disebut lain.

| Aspek | Nilai | Temuan |
| --- | --- | --- |
| Keseimbangan | Masalah besar | Panel megafon memakai 28% lebar layar, tetapi isinya hanya judul dan satu tombol |
| Keseimbangan | Masalah besar | Separuh kanan "Agenda terdekat" kosong |
| Foto | Masalah besar | Foto kecil berasio 0,69, padahal aslinya 3:2. Hanya 46% lebar foto yang terlihat, sehingga tulisannya terpotong |
| Hierarki | Masalah kecil | Megafon, kartu gelap dan judul hijau berebut perhatian |
| Hierarki | Masalah kecil | Waktu, tempat dan divisi agenda terlihat sama, tanpa penanda |
| Kelompok | Masalah kecil | Latar mint lalu putih memisahkan dua bagian yang sebenarnya satu topik |
| Navigasi | Masalah besar | Menu atas menumpuk di atas judul dan foto saat halaman digulir naik |

## 3. Konsep

Satu bagian putih setelah tiga bagian hijau tua. Isinya menjawab dua pertanyaan pengunjung: apa yang baru terjadi, dan kapan saya bisa ikut.

| | Pilihan 2: papan kabar | Pilihan 1: majalah desa |
| --- | --- | --- |
| Susunan | Satu papan: berita di kiri, agenda di kanan | Berita di atas, pita agenda di bawah |
| Objek 3D | Kalender | Megafon dan kalender |
| Tinggi di laptop, sekarang 1,69 layar | 1,56 layar, termasuk lengkungan sawah | 1,92 layar |
| Tinggi di tablet, sekarang 1,29 layar | 1,23 layar | 1,46 layar |
| Tinggi di HP, sekarang 2,23 layar | 2,23 layar | 2,34 layar |
| Kelebihan | Agenda langsung terlihat, tidak ada ruang kosong, paling ringkas | Foto utama paling besar, foto kecil utuh |
| Kekurangan | Foto kecil terpotong sedikit di laptop, 79% tinggi foto terlihat | Halaman lebih panjang dan agenda baru terlihat setelah digulir |

Pilihan 2 disarankan karena agenda adalah ajakan untuk ikut, dan posisinya paling mudah ditemukan di sana.

### Yang sama di kedua pilihan

- **Lengkungan sawah** dari pembuka Beranda menggantikan potongan lurus antara hijau tua, putih dan hijau muda.
- **Tanggal besar** menjadi penanda agenda, dengan keterangan "5 hari lagi" yang dihitung dari tanggal WIB.
- **Waktu, tempat dan divisi** masing-masing punya ikon.
- **Menu atas** mendapat latar putih atau hijau tua setelah halaman digulir. Di posisi paling atas tetap transparan.

## 4. Sistem desain

| Unsur | Aturan |
| --- | --- |
| Warna | Latar `#ffffff`, kartu berita `#e8faf1`, kartu utama `#032d22`, kartu agenda `#b9ef98`, tombol `#087749` |
| Kontras | Teks di kartu agenda 11,31:1. Kategori di kartu berita 5,17:1. Tombol 5,61:1 |
| Catatan kontras | `#087749` di atas `#b9ef98` hanya 4,24:1, jadi hanya untuk ikon, tidak untuk teks kecil |
| Huruf | Judul dan angka Bricolage Grotesque sempit. Teks lain Plus Jakarta Sans. Tidak ada font baru |
| Sudut | Kartu 28 px, foto di dalam kartu 18 px, tombol 10 px |
| Jarak | Antar kartu 16 sampai 40 px mengikuti lebar layar, sama ke samping dan ke bawah |
| Foto | Rasio 3:2 seperti foto asli. Hanya kartu kecil pilihan 2 di laptop memakai 1,9:1 |

### Grid

| Lebar layar | Kolom | Pilihan 2 |
| --- | --- | --- |
| Di atas 1000 px | 12 | Berita utama 8 kolom, dua berita masing-masing 4 kolom, agenda 4 kolom setinggi dua baris |
| 600 sampai 1000 px | 12 | Berita utama penuh, dua berita berdampingan, agenda penuh di bawah |
| Di bawah 600 px | 1 | Semua bertumpuk. Berita kecil memakai foto di kiri dan teks di kanan |

## 5. Master prompt

Prompt ini untuk pilihan 2. Untuk pilihan 1, ganti bagian "Susunan".

```text
Rancang ulang "Kabar dari lapangan" dan "Agenda terdekat" di Beranda DAKAURI
menjadi satu bagian putih yang rapi. Baca AGENTS.md, Architecture 02 dan
documents/plans/kabar-dan-agenda.md sebelum mulai.

TUJUAN
Pengunjung melihat kabar terbaru dan kegiatan berikutnya tanpa menggulir jauh.
Satu fokus utama: tanggal agenda. Bagian lain tenang.

SUSUNAN
1. Lengkungan sawah empat lapis dari hijau tua ke putih.
2. Baris judul: "Kabar dari lapangan" di kiri, tombol "Semua berita" sejajar
   dengan tepi kanan berita utama.
3. Papan 12 kolom:
   - Berita utama, 8 kolom, kartu hijau tua: foto 3:2 di kiri, lalu judul,
     ringkasan tiga baris, kategori dan tanggal.
   - Dua berita berikutnya, masing-masing 4 kolom, kartu mint: foto di atas,
     lalu judul, kategori dan tanggal.
   - Kartu agenda, 4 kolom dan setinggi dua baris, hijau muda: judul "Agenda
     terdekat", kalender 3D keluar dari tepi atas, tanggal besar, "5 hari lagi",
     hari dan bulan, nama kegiatan, waktu, tempat, divisi, tombol "Lihat agenda".
4. Lengkungan hijau muda menuju "Ikut ambil bagian".

ATURAN
- Pakai data yang sudah ada: latestNews, excerpt dan upcomingAgenda. Jangan
  mengubah database atau filter izin foto.
- Pakai objek /3d/agenda.webp. Jangan menambah pustaka atau font.
- Hitung sisa hari dari tanggal WIB: "Hari ini", "Besok" atau "n hari lagi".
- Teks dan angka diam. Hanya kalender yang naik pelan saat digulir, dan diam
  jika pengguna memilih gerakan minimal.
- Jangan memakai label huruf besar, nomor urut hiasan atau garis pemisah.
- Menu atas: transparan di posisi paling atas, lalu berlatar mengikuti
  data-nav-tone setelah digulir. Tetap bersembunyi saat digulir ke bawah.

KEADAAN KHUSUS
- Tanpa agenda: kartu tetap tampil dengan "Belum ada agenda mendatang" dan
  tombol "Lihat agenda", tanpa tanggal.
- Tanpa berita: "Belum ada berita yang diterbitkan.", agenda tetap tampil.
- Satu atau dua berita, berita tanpa foto, judul 120 huruf dan nama tempat
  panjang tetap rapi.

SELESAI JIKA
- Tidak ada teks terpotong, tertutup objek atau gulir ke samping dari 320
  sampai 2560 px.
- Kontras teks minimal 4,5:1 dan area sentuh minimal 44 px.
- axe-core 0 pelanggaran, bisa dipakai dengan keyboard dan tanpa JavaScript.
- Lighthouse mobile Performance minimal 80, LCP maksimal 2,5 detik, CLS
  maksimal 0,1 dan muatan awal maksimal 2 MB.
- PRD, Architecture 02, Architecture 04 dan CHANGELOG diperbarui.
```

## 6. Rencana pengerjaan

| Langkah | Berkas | Hasil |
| --- | --- | --- |
| 1. Struktur papan | `page.tsx`, komponen baru `AgendaCard.tsx` | Berita dan agenda dalam satu bagian, urutan baca benar |
| 2. Gaya dan grid | `home.css` | Kartu, foto, lengkungan sawah dan tiga susunan layar |
| 3. Menu atas | `SiteHeader.tsx`, `public.css` | Latar menu setelah digulir, di semua halaman publik |
| 4. Gerakan | `HomeMotion.tsx` | Kalender naik pelan ke posisinya |
| 5. Tes | `tests/agenda-card.test.ts` | "Hari ini", "Besok", "n hari lagi" dan keadaan tanpa agenda |
| 6. Uji tampilan | 12 ukuran layar | Terpotong, tumpang tindih, kontras, axe-core, keyboard, Lighthouse |
| 7. Dokumentasi | Architecture 02 dan 04, PRD, CHANGELOG | Sesuai dengan hasil di web |

### Yang harus dirapikan saat dibuat

- Di 1024 px, tombol "Semua berita" pada pilihan 2 turun ke baris baru. Judul perlu sedikit lebih kecil.
- Di 360 px, kalender hampir menyentuh kata "terdekat". Kalender perlu lebih kecil.

### Risiko

| Risiko | Penanganan |
| --- | --- |
| Foto berita masih ilustrasi bertulisan | Ganti dengan foto kegiatan asli yang sudah berizin lewat CMS |
| Latar menu berlaku di semua halaman publik | Uji semua halaman publik, bukan hanya Beranda |
| Aturan navbar tanpa latar di Architecture 02 berubah | Perbarui aturan setelah pemilik web setuju |
| Persetujuan visual BKAL UPJ | Tetap menunggu |

## 7. Pilihan yang tidak dipakai

- **Beranda hijau penuh.** Berita dan agenda tenggelam karena mirip dengan bagian di atasnya.
- **Megafon di panel besar.** Memakai banyak ruang tanpa informasi tambahan.
- **Kalender kertas miring.** Tidak sejajar dengan tepi halaman dan berbeda gaya dari objek 3D lain.
