# Master plan dan prompt: chatbot Tanya Daka

Status: pilihan 1 disetujui pemilik web dan sudah dibuat, 2026-12-24. Persetujuan pengurus dan BKAL UPJ masih menunggu.

Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md). Bagian 6 mencatat uji contoh sebelum chatbot dibuat.

Isi dokumen: pratinjau, perilaku, cara menjawab, desain, animasi, hasil uji contoh, master prompt siap pakai, lalu rencana pengerjaan.

## 1. Pratinjau

Tangkapan layar dari web lokal dengan data contoh.

![Laptop](chatbot-laptop.webp)

![HP](chatbot-hp.webp)

## 2. Perilaku

| Permintaan | Rancangan |
| --- | --- |
| Ikon di pojok kanan bawah | Lingkaran putih 64 px dengan logo DAKAURI, 58 px di HP. Tulisan "Tanya Daka" muncul di atas ikon saat kursor mendekat |
| Ikut saat halaman digulir | Posisinya tetap di layar, dengan ayunan halus paling banyak 10 px mengikuti arah gulir |
| Popup | Panel 412 x 690 px di laptop. Di HP panel naik dari bawah selebar layar |
| Pertanyaan awal | Satu kartu besar "Apa itu DAKAURI?", lalu satu daftar: Cara bergabung, Program, Agenda terdekat, Jadi mitra, Kontak |
| Pertanyaan awal hilang | Semua pertanyaan awal menghilang begitu salah satunya ditekan atau pesan dikirim. Kepala panel ikut mengecil supaya ruang obrolan lebih luas |
| Bot sedang menjawab | Gelembung dengan tiga titik yang bergelombang, sekitar 0,8 sampai 1,5 detik |
| Jawaban | Gelembung titik membesar menjadi jawaban, diikuti tombol halaman terkait dan paling banyak tiga pertanyaan lanjutan |
| Di luar topik | Bot menolak dengan sopan dan menawarkan topik yang bisa dijawab |
| Letak | Beranda dan semua halaman publik. Tidak ada di `/admin` |

Obrolan tetap ada saat pengunjung pindah halaman, dan hilang saat halaman dimuat ulang atau tombol mulai ulang ditekan.

Kalimat penolakan: "Maaf, saya hanya bisa menjawab seputar DAKAURI dan isi web ini, jadi pertanyaan itu di luar kemampuan saya. Coba salah satu topik ini:"

## 3. Cara menjawab

| | Pilihan 1: dari data web (rekomendasi) | Pilihan 2: AI Claude |
| --- | --- | --- |
| Cara kerja | Mencocokkan kata, sinonim, singkatan dan salah ketik dengan data web | Model AI membaca data web lalu menulis jawaban |
| Biaya | Rp0 | Kira-kira US$3 per 100 pertanyaan. Ini perkiraan, belum diukur |
| Aturan proyek | Sesuai | Melanggar NFR-07, karena hanya domain yang boleh menjadi biaya rutin |
| Privasi | Pesan tidak keluar dari perangkat pengunjung | Pesan dikirim ke Anthropic dan bisa disimpan 30 hari |
| Bahasa bebas | Terbatas pada kosakata yang disiapkan | Jauh lebih luwes |
| Risiko mengarang | Tidak ada, karena jawabannya dari data dan templat | Kecil, tetapi tetap ada |

Pilihan 1 disarankan. Fungsi penjawabnya dibuat terpisah, jadi pilihan 2 bisa dipasang nanti tanpa mengubah tampilan, bila pengurus menyetujui biayanya.

Jawaban selalu mengikuti isi CMS. Saat pendaftaran ditutup di CMS, bot ikut menjawab bahwa pendaftaran ditutup.

Data bertanda "(Contoh)" dan alamat `example.invalid` tidak pernah disebut bot. Nama pengurus tidak dijawab langsung, bot menunjukkan halaman Tentang kami.

### Tiga jenis balasan

1. Yakin: jawab dan beri tautan halaman.
2. Ragu: "Saya belum yakin maksudnya. Apakah tentang ini?" dengan tiga pilihan.
3. Di luar topik: kalimat penolakan di bagian 2.

## 4. Desain

- Kepala panel hijau hutan `#032d22` dengan garis sawah yang sama seperti lengkungan di Beranda.
- Judul "Tanya Daka" memakai huruf poster web, 38 px lalu mengecil ke 27 px. Isi memakai Plus Jakarta Sans 15 px.
- Revisi pemilik web: pertanyaan awal menjadi satu kartu besar dan satu daftar sejajar, dengan objek 3D, judul dan keterangan.
- Jawaban menjadi satu kartu putih: status, teks singkat, isi, lalu satu tombol. Langkah, tanggal, angka dan kontak punya bentuk sendiri.
- Pesan pengunjung `#087749` dengan tulisan putih. Jawaban bot putih di atas latar `#f3fbf6`.
- Permukaan baca polos tanpa kaca, sesuai Architecture 02 bagian 9.
- Deretan tombol di hero Beranda bergeser 96 px ke kiri di laptop. Tanpa itu, ikon menutupi "Lihat dampak".

## 5. Animasi

| Momen | Gerak | Lama |
| --- | --- | --- |
| Ikon muncul | Membesar dari kecil dengan sedikit pantulan, sekali saja | 0,7 detik |
| Buka panel | Panel melebar seperti lingkaran dari ikon, logo berubah menjadi tanda silang | 0,62 detik |
| Kartu awal | Muncul bergantian, objek 3D melompat pelan | 0,56 detik |
| Kirim | Kartu lain menghilang, pesan terbang dari kartu atau kotak tulis ke obrolan | 0,56 detik |
| Mengetik | Tiga titik bergelombang | 0,8 sampai 1,5 detik |
| Jawaban | Gelembung titik berubah ukuran, kata muncul berurutan, lalu daftar dan tombol | Sekitar 1 detik |
| Tutup | Panel mengecil kembali ke ikon | 0,36 detik |

Tidak ada animasi yang berputar terus kecuali tiga titik. Pengguna yang mematikan gerak di perangkatnya mendapat perpindahan langsung.

## 6. Hasil uji contoh

Diukur di Chrome komputer ini, 2026-12-24. Ini menguji contoh, bukan web.

- Enam ukuran layar dari 360 x 640 sampai 1920 x 1080: panel tidak keluar layar.
- Lima ukuran berjalan 60 bingkai per detik. Layar pendek 844 x 390 berjalan 56, dengan satu jeda 183 ms yang harus diperiksa saat pengerjaan.
- Kontras lolos di empat ukuran layar setelah animasi selesai. Escape menutup panel dan fokus kembali ke ikon.
- Pertanyaan yang belum pernah dilihat bot: 16 dari 32 benar pada uji pertama, 19 dari 32 pada set baru setelah kosakata ditambah.
- Dari 64 pertanyaan baru itu, satu dijawab keliru. Sisanya bot bertanya balik atau menolak.

Artinya bot sudah jarang salah menjawab, tetapi kosakatanya harus diperbesar sebelum tayang. Target di bagian 8 mengatur ini, dan sudah tercapai pada versi yang dibuat.

## 7. Master prompt

```text
Bangun chatbot "Tanya Daka" untuk web publik UKM DAKAURI (Next.js 16, React 19, TypeScript,
Tailwind v4, Drizzle, PostgreSQL). Baca AGENTS.md, Architecture 02 dan
documents/plans/chatbot.md.

TUJUAN
Pengunjung mendapat jawaban singkat soal DAKAURI dan web ini tanpa mencari halaman sendiri.

BATAS JAWABAN
- Jawab hanya dari data publik web. Jangan menebak atau mengarang.
- Yakin: jawab singkat, beri tautan halaman dan paling banyak tiga pertanyaan lanjutan.
- Ragu: tanya balik dengan tiga pilihan.
- Di luar topik: pakai kalimat penolakan di plan bagian 2 dan tawarkan tiga topik.
- Jangan sebut data bertanda "(Contoh)", alamat example.invalid, draf, atau nama pengurus.
- Tanpa AI berbayar, layanan luar, atau penyimpanan pesan.

DATA
- GET /api/v1/public/assistant mengembalikan ringkasan data yang sudah terbit: profil, divisi,
  program dan dampak, agenda mendatang, berita terbaru, rekrutmen, kontak.
- Pakai fungsi di publicData.ts. Ambil hanya saat panel pertama kali dibuka.
- Pencocokan berjalan di browser. Teks pengunjung tidak pernah dikirim ke server.
- Bila data gagal dimuat, tampilkan pesan jelas, tombol coba lagi dan email resmi.

PENCOCOKAN
- Rapikan huruf, tanda baca, singkatan (gmn, oprec, wa, ig) dan salah ketik.
- Kenali nama program, tahun dan divisi. Ingat topik terakhir untuk "di mana lokasinya?".
- Kata asing yang bukan bagian topik menurunkan keyakinan, agar "cara gabung tentara" ditolak.

TAMPILAN
- Ikon 64 px di kanan bawah, 58 px di HP, logo DAKAURI, posisi fixed, hormati safe area.
- Panel 412 px di laptop, lembar bawah selebar layar di HP, tinggi mengikuti layar.
- Satu kartu besar dan satu daftar berisi lima pertanyaan, dengan objek 3D utuh. Semuanya hilang
  setelah pesan pertama.
- Jawaban berupa satu kartu: status, teks singkat, isi sesuai jenisnya, lalu satu tombol.
- Kepala panel mengecil saat obrolan dimulai. Ada tombol mulai ulang dan tutup.
- Geser tombol hero 96 px supaya ikon tidak menutupi "Lihat dampak".
- Tidak ada gambar atau tulisan yang terpotong pada 320 sampai 2560 px.

GERAK
- Ikuti tabel di plan bagian 5. Pakai CSS dan Web Animations API, tanpa pustaka baru.
- Gerakkan transform, opacity dan clip-path. Ukuran gelembung boleh dianimasikan sekali.
- prefers-reduced-motion menghapus semua gerak. Titik diam tetap dibaca "Daka sedang mengetik".
- Gulir di dalam panel tidak ikut menggulir halaman, termasuk saat Lenis aktif.

AKSES
- Bisa dipakai penuh dengan keyboard. Escape menutup dan fokus kembali ke ikon.
- Pembaca layar mendengar status mengetik dan jawaban utuh satu kali.
- Kontras WCAG 2.2 AA, target sentuh minimal 44 px, tulisan kotak isian 16 px.

BEBAN
- Ikon ikut halaman, isi panel dimuat saat ikon ditekan.
- Beranda tetap di bawah 2 MB dan LCP di bawah 2,5 detik.
```

## 8. Rencana pengerjaan

| Langkah | Isi | Selesai bila |
| --- | --- | --- |
| 1. Mesin penjawab | `src/lib/assistant/` berisi kamus, pencocok dan templat jawaban | Minimal 90% benar dan paling banyak 2% keliru pada 100 pertanyaan baru yang tidak dipakai menyusun kamus |
| 2. Data | `GET /api/v1/public/assistant` | Draf, data contoh dan kolom privat tidak pernah keluar, dibuktikan dengan tes |
| 3. Tampilan | `src/components/assistant/` dan dipasang di layout publik | Sama dengan pratinjau pada enam ukuran layar |
| 4. Animasi | Semua gerak di bagian 5 | 60 bingkai per detik di laptop uji dan mode tanpa gerak berfungsi |
| 5. Hero Beranda | Geser tombol | Ikon tidak menutupi tombol atau tautan |
| 6. Uji | Vitest, tipe, lint, axe, keyboard, 320 sampai 2560 px, Lighthouse | Hasil dicatat apa adanya di Architecture 04 |
| 7. Dokumen | PRD, TRD, Architecture 02, 04 dan 05, CHANGELOG | Diperbarui bersama kodenya |

Beranda di laptop sekarang 1,96 MB dari batas 2 MB, jadi ruangnya sempit. Objek 3D di daftar diperkecil ke 200 px dan dimuat saat panel dibuka.

## 9. Yang perlu diketahui

- Chatbot belum ada di SRS, jadi ini fitur tambahan yang perlu disetujui pengurus dan BKAL.
- Tanpa JavaScript ikon tidak muncul. Kontak dan menu tetap ada di halaman.
- Safari, Firefox, HP sungguhan dan pembaca layar belum diuji.
