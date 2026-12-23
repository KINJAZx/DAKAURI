# Master plan dan prompt: footer DAKAURI

Status: pilihan 1 dipilih pemilik web dan sudah dibuat di `ARYA`, 2026-12-24. Persetujuan visual BKAL UPJ masih menunggu.

Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md). Bagian 2 mencatat keadaan sebelum perubahan. Tinggi di bagian 3 berasal dari pratinjau. Prompt di bagian 5 ditulis untuk pilihan 2.

Setelah itu pemilik web meminta logo media sosial tanpa teks, serta menghapus tombol WhatsApp dan tautan Panel Pengurus dari footer.

Isi dokumen: pratinjau, masalah sekarang, konsep, sistem desain, master prompt siap pakai, lalu rencana pengerjaan.

## 1. Pratinjau

Dibuat di browser uji di atas halaman web yang asli, dengan font, warna, logo dan data kontak contoh dari web.

### Pilihan 2: papan nama (rekomendasi)

Slogan menjadi penutup selebar layar. Menu tampil besar dan kontak berada di satu kartu hijau muda.

![Pilihan 2](footer-pilihan-2-papan-nama.webp)

### Pilihan 1: pulang ke desa (dipilih)

Desa 3D dari pembuka Beranda muncul lagi di akhir halaman, berdiri di depan lengkungan sawah.

![Pilihan 1](footer-pilihan-1-desa.webp)

### HP dan tablet

Dari kiri: pilihan 2 di tablet dan HP, lalu pilihan 1 di tablet dan HP.

![HP dan tablet](footer-hp-tablet.webp)

## 2. Masalah sekarang

Diukur pada web lokal, 2026-12-24.

| Aspek | Nilai | Temuan |
| --- | --- | --- |
| Hierarki | Masalah besar | Logo, slogan, menu dan tombol hampir sama kuat. Tidak ada satu hal yang diingat |
| Keseimbangan | Masalah besar | Ada ruang kosong di bawah menu dan di antara kolom |
| Kontak | Masalah kecil | Tiga tombol dengan lebar berbeda bertumpuk, sehingga tepi kanannya bergerigi |
| Navigasi | Masalah besar | Kemitraan dan Beranda tidak ada di menu footer, padahal Kemitraan adalah tujuan utama |
| Area sentuh | Masalah kecil | Tinggi tautan menu hanya 32 px di HP. Target web ini 44 px |
| Kesatuan | Masalah kecil | Pola genteng tidak cocok lagi dengan lengkungan sawah yang sekarang dipakai di Beranda |
| Tinggi di HP | Masalah kecil | 1,50 layar, karena semua isi bertumpuk satu kolom |

## 3. Konsep

Footer adalah tanah tempat semua halaman berakhir. Lengkungan sawah turun ke hijau tua, lalu pengunjung mendapat tiga hal: ke mana lagi, bagaimana menghubungi, dan siapa DAKAURI.

| | Pilihan 2: papan nama | Pilihan 1: pulang ke desa |
| --- | --- | --- |
| Yang diingat | Slogan selebar layar | Desa 3D |
| Menu | Huruf judul besar, halaman aktif berwarna hijau muda | Teks biasa, 17 px |
| Kontak | Kartu hijau muda, senada dengan kartu agenda | Kolom biasa dengan tombol hijau muda |
| Tinggi di laptop, sekarang 0,77 layar | 0,92 layar | 1,01 layar |
| Tinggi di tablet, sekarang 0,74 layar | 0,55 layar | 0,60 layar |
| Tinggi di HP, sekarang 1,50 layar | 1,20 layar | 1,52 layar |
| Muatan tambahan | Tidak ada gambar baru | Gambar desa 81 KB di halaman yang belum memuatnya |
| Kelebihan | Kuat, ringkas dan mudah dipakai | Paling bergambar dan menutup cerita dari pembuka |
| Kekurangan | Tidak ada objek 3D | Lebih panjang, dan desa terulang di setiap halaman |

Tinggi pilihan baru sudah termasuk lengkungan sawah yang menumpuk di ruang kosong halaman sebelumnya.

Pilihan 2 disarankan karena footer muncul di semua halaman publik. Slogan besar tetap kuat walau dilihat berulang, dan menu serta kontak lebih cepat ditemukan.

### Yang sama di kedua pilihan

- **Lengkungan sawah** menggantikan pola genteng. Cocok di atas halaman putih, hijau muda dan hijau tua.
- **Menu lengkap** dengan delapan tujuan: Beranda, Tentang kami, Program, Dokumentasi, Berita, Agenda, Bergabung dan Kemitraan.
- **Kontak** memakai satu tombol utama untuk WhatsApp. Email dan media sosial menjadi baris yang sejajar.

## 4. Sistem desain

| Unsur | Aturan |
| --- | --- |
| Warna | Dasar `#032d22`, kartu kontak `#b9ef98`, tombol `#087749`, teks `#ffffff` dan `#e8faf1` |
| Lapisan sawah | `#8fd68a`, `#1d935a`, `#087749`, `#032d22`, dari atas ke bawah |
| Kontras | Putih di hijau tua 14,98:1. Hijau tua di kartu 11,31:1. Putih di tombol 5,61:1 |
| Huruf | Slogan, menu besar dan judul memakai Bricolage Grotesque sempit. Teks lain Plus Jakarta Sans |
| Sudut | Kartu 28 px, tombol 10 px |
| Permukaan | Warna rata. Tanpa kaca, gradasi, bayangan atau pola |

### Grid pilihan 2

| Lebar layar | Susunan |
| --- | --- |
| Di atas 1000 px | 12 kolom: identitas 3, menu 5, kartu kontak 4. Slogan satu baris selebar isi |
| 600 sampai 1000 px | Identitas satu baris penuh, lalu menu dan kartu berdampingan. Slogan satu baris |
| Di bawah 600 px | Satu kolom. Menu tetap dua kolom, slogan dua baris |

## 5. Master prompt

Prompt ini untuk pilihan 2. Untuk pilihan 1, ganti bagian "Susunan".

```text
Rancang ulang footer publik DAKAURI menjadi "papan nama". Baca AGENTS.md,
Architecture 02 dan documents/plans/footer.md sebelum mulai.

TUJUAN
Di akhir setiap halaman, pengunjung langsung tahu ke mana lagi, bagaimana
menghubungi DAKAURI, dan mengingat slogannya. Satu fokus utama: slogan.

SUSUNAN
1. Lengkungan sawah empat lapis memakai TerraceEdge, menumpuk di ruang kosong
   bawah halaman sebelumnya, menggantikan pola genteng.
2. Baris isi 12 kolom:
   - Identitas, 3 kolom: logo, "UKM DAKAURI, Universitas Pembangunan Jaya",
     lalu alamat sekretariat.
   - Menu, 5 kolom, dua lajur berisi empat tautan huruf judul besar: Beranda,
     Tentang kami, Program, Dokumentasi, Berita, Agenda, Bergabung, Kemitraan.
     Halaman aktif hijau muda dan memakai aria-current.
   - Kartu "Hubungi kami", 4 kolom, hijau muda: email, tombol WhatsApp selebar
     kartu, lalu satu baris untuk setiap media sosial.
3. Slogan "Dari Kami Untuk Negeri" satu baris, selebar isi halaman.
4. Baris akhir: hak cipta di kiri, "Panel Pengurus" di kanan.

ATURAN
- Data tetap dari getPublicSettingsData. Jangan menulis kontak langsung di kode.
- Tautan media sosial (INT-04), WhatsApp, email dan /admin/login tetap ada.
- Jangan menambah pustaka, font atau gambar baru.
- Warna rata. Tanpa kaca, gradasi, bayangan, label huruf besar atau panah hiasan.
- Tidak ada gerakan saat digulir. Hanya perubahan warna saat disentuh atau fokus.
- Slogan bukan judul halaman, jadi jangan memakai h1 atau h2.
- Tampilan CMS tidak berubah.

KEADAAN KHUSUS
- Email, WhatsApp, alamat atau media sosial kosong: barisnya hilang tanpa
  meninggalkan celah. Jika semua kontak kosong, kartu mengarah ke /partnership.
- Email, nama akun dan alamat panjang turun baris dengan rapi.
- Satu sampai lima media sosial tetap rapi.

SELESAI JIKA
- Tidak ada teks terpotong, kata terpenggal atau gulir ke samping dari 320
  sampai 2560 px, di semua halaman publik.
- Lengkungan tidak menyentuh isi halaman sebelumnya.
- Kontras teks minimal 4,5:1 dan area sentuh minimal 44 px.
- axe-core 0 pelanggaran, bisa dipakai dengan keyboard dan tanpa JavaScript.
- Lighthouse mobile Performance minimal 80, LCP maksimal 2,5 detik, CLS
  maksimal 0,1 dan muatan awal maksimal 2 MB.
- PRD, Architecture 02, Architecture 04 dan CHANGELOG diperbarui.
```

## 6. Rencana pengerjaan

| Langkah | Berkas | Hasil |
| --- | --- | --- |
| 1. Struktur | `SiteFooter.tsx`, komponen kecil untuk menu aktif | Menu lengkap, kartu kontak dan slogan dalam urutan baca yang benar |
| 2. Gaya | `public.css` | Lengkungan, grid dan tiga susunan layar. Gaya `.terrace-edge` pindah dari `home.css` agar tersedia di semua halaman |
| 3. Bersih-bersih | `public.css` | Hapus pola genteng jika tidak dipakai di tempat lain |
| 4. Tes | `tests/` | Delapan tujuan, kontak kosong dan jumlah media sosial berbeda |
| 5. Uji tampilan | Semua halaman publik, 12 ukuran layar | Terpotong, kontras, axe-core, keyboard, Lighthouse |
| 6. Dokumentasi | Architecture 02 dan 04, PRD, CHANGELOG | Sesuai dengan hasil di web |

### Yang harus dirapikan saat dibuat

- Di 600 px, slogan pratinjau 8 px melewati tepi layar. Ukurannya perlu sedikit lebih kecil di sana.
- Di 320 px, kata "Dokumentasi" terpenggal dan slogan menjadi tiga baris.
- Di 600 dan 1024 px, email contoh terpenggal di tengah kata karena kartu sempit.
- Di Dokumentasi dan Berita, lengkungan dekat dengan kartu dan nomor halaman. Perlu jarak tambahan.

### Risiko

| Risiko | Penanganan |
| --- | --- |
| Footer berlaku di semua halaman publik | Uji setiap halaman, bukan hanya Beranda |
| Kontak masih data contoh | Ganti lewat pengaturan CMS sebelum rilis |
| Persetujuan visual BKAL UPJ | Tetap menunggu |

## 7. Pilihan yang tidak dipakai

- **Pola genteng.** Tidak senada dengan lengkungan sawah di Beranda.
- **Footer hijau muda penuh.** Di Beranda menyatu dengan "Ikut ambil bagian", sehingga akhir halaman tidak terasa.
- **Peta lokasi.** Memuat layanan luar dan data tambahan untuk alamat yang sudah tertulis.
