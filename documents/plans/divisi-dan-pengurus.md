# Master plan dan prompt: divisi dan pengurus dengan foto asli

Status: disetujui pemilik web dan sudah dibuat di `ARAE`, 2026-12-24. Persetujuan visual BKAL UPJ masih menunggu.

Hasil uji ada di [Architecture 04](../architecture/04-test-plan.md). Foto yang terpasang sekarang hanya sementara dan hanya ada di komputer pengembang.

Isi dokumen: pratinjau, masukan dan jawabannya, susunan, foto, desain, data, master prompt siap pakai, lalu rencana pengerjaan.

## 1. Pratinjau

Gambar pratinjau memuat wajah pengurus, sedangkan repositori ini terbuka untuk umum. Karena itu gambarnya disimpan di komputer saja, di `backups/pratinjau-divisi/`, dan tidak ikut ke GitHub.

| Berkas | Isi |
| --- | --- |
| `4-poster-laptop.webp` | Laptop dengan foto bersama saja |
| `5-poster-laptop-dengan-anggota.webp` | Laptop setelah foto tiap anggota tersedia |
| `6-poster-hp.webp` | HP untuk kedua keadaan |

Berkas 1 sampai 3 adalah versi pertama yang diminta diperbagus. Foto di pratinjau berasal dari tangkapan layar pemilik web, jadi belum setajam hasil akhirnya.

## 2. Masukan pemilik web dan jawabannya

| Masukan | Rancangan |
| --- | --- |
| Ganti objek 3D di divisi dengan foto asli | Foto bersama menjadi gambar utama tiap divisi, dan kelima objek 3D di bagian ini hilang |
| Ambil fotonya dari Instagram DAKAURI | Foto dipilih dari unggahan perkenalan pengurus. Lihat bagian 4 |
| BPH dibagi lagi karena tidak ada foto bersama | Empat poster: Ketua Umum, Wakil Ketua Umum, Sekretaris, Bendahara |
| Susunannya mengikuti gambar yang dikirim | Bentuk poster: tim berdiri di depan nama divisi, dengan keterangan di bawahnya |
| Versi pertama kurang bagus | Orang dipisahkan dari latar foto dan ditempatkan di lanskap DAKAURI |
| Nanti ada foto sendirian | Baris foto anggota muncul di poster divisi begitu fotonya ada |
| Tetap sesuai konsep web | Huruf, palet hijau dan sudut kartu yang sama dengan halaman lain |

Rancangan ini juga menyelesaikan temuan sebelumnya: kartu BPH yang berbeda sendiri, warna siluet yang tidak sama, dan megafon yang kurang cocok untuk BPH.

## 3. Konsep dan susunan

Hero web memakai matahari, terasering dan rumah desa yang berdiri di depannya. Di bagian ini para pengurus menempati lanskap yang sama. Orangnya menjadi pusat gambar, bukan foto kotak di dalam kartu.

```text
Divisi dan pengurus                          [2025/2026] [2024/2025]

[ Badan Pengurus Harian                              tugas BPH   ]
[   (matahari)     (matahari)     (matahari)     (matahari)      ]
[     orang          orang          orang          orang         ]
[ ~~~~~~~~~~~~~~ satu garis terasering menyambung ~~~~~~~~~~~~~~ ]
[  Ketua Umum   Wakil Ketua Umum   Sekretaris     Bendahara      ]

[          KWU           ][         Sosmas         ]  nama raksasa
[     tim di depannya    ][     tim di depannya    ]
[ ~~~~~~~~~~~~~~~~~~~~~~ ][ ~~~~~~~~~~~~~~~~~~~~~~ ]  terasering
[ nama lengkap | tugas   ][ nama lengkap | tugas   ]
[ (o) (o) (o) (o) (o)    ][ (o) (o) (o) (o) (o)    ]  anggota, bila ada

[          PSDM          ][        Kominfo         ]
```

| Layar | BPH | Divisi | Anggota |
| --- | --- | --- | --- |
| Laptop dan tablet | 4 jabatan sebaris dalam satu panggung | 2 poster sebaris | 5 orang per baris |
| HP | 2 x 2 dalam satu panggung | 1 poster per baris | 3 orang dulu, lalu tombol "Lihat semua anggota" |

## 4. Foto

- Dibutuhkan 8 foto: 4 untuk BPH dan 4 untuk divisi. Foto anggota menyusul.
- Unggahan pengurus di Instagram hanya terbuka setelah login. Pemilik web perlu login sendiri di panel browser, atau mengirim berkas fotonya.
- **Berkas asli dari Kominfo lebih baik.** Foto di Instagram sudah ditempeli judul, logo dan alamat media sosial, dan ukurannya lebih kecil.
- Bila tetap memakai Instagram, bagian yang bertulisan dipotong. Wajah dan tubuh tidak diubah.
- Orang dipisahkan dari latar foto dan disimpan sebagai WebP transparan. Pratinjau memakai fitur Vision bawaan macOS, jadi foto tidak dikirim ke layanan luar.
- Tepi rambut, kerudung dan tangan diperiksa satu per satu. Bagian yang terpotong di foto asli ditutup terasering.
- Setiap foto diperkecil, diubah ke WebP dan dibersihkan dari data EXIF lewat jalur unggah web yang sudah ada.
- Foto hanya tampil bila semua orang di dalamnya setuju tampil di web. Tayang di Instagram belum berarti setuju tampil di web.
- Foto disimpan lewat CMS, tidak pernah di repositori.

## 5. Desain

| Bagian | Nilai |
| --- | --- |
| Panggung BPH | Hijau tua `#064532`, matahari `#b9ef98`. Di HP latarnya `#032d22` supaya kedua baris menyatu |
| Poster KWU dan Kominfo | Latar `#b9ef98`, nama `#064532` |
| Poster Sosmas dan PSDM | Latar `#17885a`, nama `#b9ef98` |
| Terasering | `#8fd98a`, `#1f9457`, `#087749`, lalu `#032d22` yang menjadi latar tulisan |
| Nama divisi | Huruf poster web, 35% lebar poster, ukurannya sama di keempat poster |
| Judul BPH | Huruf poster web, 34 sampai 64 px |
| Jabatan | Huruf poster web, 23 sampai 38 px |
| Teks lain | Plus Jakarta Sans, 14 sampai 20 px |
| Sudut | 28 px, atau 22 px di HP |

- Kepala hanya menutup bagian bawah nama divisi. Semua nama harus tetap terbaca.
- Terasering pada poster kanan dicerminkan, sehingga garisnya bertemu dengan poster kiri.
- Warna terang dan gelap bersilang, sehingga keempat poster terbaca sebagai satu seri.
- Tidak ada gradasi, kaca, bayangan atau objek 3D di bagian ini.
- Foto anggota memakai lingkaran matahari yang sama. Baris terakhir yang tidak penuh ditaruh di tengah.
- Kontras warna terhitung: nama di latar hijau 3,37 banding 1 (teks besar perlu 3), nama di latar terang 8,33, isi di latar gelap 12,38.
- Gerak: saat poster terlihat, tim naik sedikit dari balik terasering satu kali. Mode tanpa gerak langsung menampilkan posisi akhir.

## 6. Data

Foto bersama berganti setiap periode, jadi disimpan per periode dalam tabel baru.

| Kolom `team_photo` | Isi |
| --- | --- |
| `periodId`, `divisionId` | Periode dan divisi |
| `position` | Kosong untuk foto divisi. Untuk BPH berisi jabatan, misalnya "Sekretaris" |
| `photoId`, `photoAlt` | Foto dan teks alternatifnya |
| `photoConsent` | Semua orang di foto sudah setuju |
| `isCutout` | Latar foto sudah dihapus atau belum |
| `widthPct`, `offsetX`, `offsetY` | Ukuran dan posisi tim di poster, diatur di CMS dengan pratinjau langsung |

- Foto yang masih punya latar tetap bisa diunggah. Poster lalu menampilkannya penuh di belakang terasering, dengan nama divisi di area gelap.
- Poster BPH dibuat dari jabatan pengurus. Dua orang dengan jabatan yang sama berbagi satu poster dan satu foto.
- Tanpa foto bersama yang disetujui, poster memakai foto pengurusnya. Bila itu juga tidak ada, tampil siluet dengan warna yang sama.
- Baris anggota hanya muncul bila minimal satu orang di divisi itu punya foto yang disetujui.
- Nama contoh dan tulisan "(Contoh)" dihapus setelah nama asli diterima.

## 7. Master prompt

```text
Bangun ulang bagian "Divisi dan pengurus" di halaman Tentang kami UKM DAKAURI (Next.js 16,
React 19, TypeScript, Tailwind v4, Drizzle, PostgreSQL). Baca AGENTS.md, Architecture 02 dan
documents/plans/divisi-dan-pengurus.md. Ikuti pratinjau di backups/pratinjau-divisi/.

TUJUAN
Pengunjung langsung melihat orang-orang DAKAURI, siapa memimpin, dan apa tugas tiap divisi.

KONSEP
Pengurus berdiri di lanskap hero DAKAURI: matahari, terasering dan warna datar. Orang dipisahkan
dari latar foto. Nama divisi raksasa berdiri di belakang mereka, seperti poster acara.

SUSUNAN
- Judul bagian dan pilihan periode tetap seperti sekarang.
- Satu panggung lebar "Badan Pengurus Harian" untuk empat jabatan. Tiap jabatan punya satu
  matahari, dan satu garis terasering menyambung di depan semuanya.
- Empat poster divisi, dua per baris, urut dari CMS: nama, tim, terasering, nama lengkap, tugas.
- Baris anggota berbentuk lingkaran matahari, hanya muncul bila fotonya ada.
- HP: BPH 2 x 2 dalam satu panggung, poster satu per baris, tiga anggota dan "Lihat semua".

GAMBAR
- Hapus objek 3D dan warna per divisi dari bagian ini. Tanpa gradasi, kaca dan bayangan.
- Pakai WebP transparan. Tidak ada pinggiran putih, tangan hilang atau kaki melayang.
- Terasering menutup tepi bawah foto dan menyambung tanpa patah di semua ukuran layar.
- Kepala hanya menutup bagian bawah nama divisi. Nama tetap terbaca dan ukurannya sama.
- Jangan mengubah wajah, tubuh atau pakaian. Hanya pisahkan latar, perkecil dan ratakan cahaya.
- Tanpa foto yang disetujui, tampilkan siluet di dalam matahari.

DATA DAN PRIVASI
- Tambah tabel team_photo dengan migrasi, formulir CMS dan pencatatan audit.
- Saring photoConsent = false di server. Alamat fotonya tidak boleh muncul di HTML atau API.
- Rute media hanya melayani foto bersama yang disetujui.
- Foto dan nama asli hanya lewat CMS. Jangan pernah commit ke repositori.

AKSES
- Teks alternatif wajib. Jabatan dan nama ada di HTML, bukan di dalam gambar.
- Kontras WCAG 2.2 AA. Nama divisi minimal 3 banding 1, teks lain minimal 4,5 banding 1.
- Tombol "Lihat semua" bisa dipakai dengan keyboard dan menyebut jumlah anggota.
- Tanpa JavaScript semua anggota tampil.

BEBAN
- Foto dimuat saat hampir terlihat, dengan ukuran sesuai layar.
- LCP di bawah 2,5 detik, CLS di bawah 0,1 dan Lighthouse HP minimal 80.
```

## 8. Rencana pengerjaan

| Langkah | Isi | Selesai bila |
| --- | --- | --- |
| 1. Foto | Kumpulkan 8 foto dan izinnya, pisahkan latarnya, lalu unggah | Tepi rapi, kepala utuh dan tidak ada tulisan Instagram yang tersisa |
| 2. Data | Tabel `team_photo`, API publik, rute media, dan transparansi yang tetap utuh setelah diunggah | Tes membuktikan foto tanpa izin tidak pernah keluar |
| 3. CMS | Formulir foto bersama per periode | Pengurus bisa mengganti foto tanpa kode |
| 4. Tampilan | Panggung BPH, poster divisi dan baris anggota | Sama dengan pratinjau dari 320 sampai 2560 px |
| 5. Uji | Vitest, tipe, lint, axe, keyboard, tanpa JavaScript, Lighthouse | Hasil dicatat apa adanya di Architecture 04 |
| 6. Dokumen | PRD-01, TRD-01, TRD-05, Architecture 01, 02, 04 dan 05, CHANGELOG | Diperbarui bersama kodenya |

## 9. Yang perlu dipastikan

- Kepanjangan PSDM: Instagram menulis "Manusia", sedangkan web menulis "Mahasiswa". Pratinjau mengikuti Instagram.
- Nama Sekretaris, Bendahara dan anggota divisi.
- Periode foto ini, karena web menandai 2025/2026 sebagai periode aktif.
- Persetujuan setiap orang di foto untuk tampil di web.
