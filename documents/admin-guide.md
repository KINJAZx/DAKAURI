# Panduan pengurus UKM DAKAURI

Draf untuk latihan serah terima · 22 Desember 2026

Panduan ini mengikuti CMS yang sudah dibangun di `/admin`. Versi daring belum tersedia. Tim pengembang dan pengurus perlu mencocokkan nama tombol dengan aplikasi saat pengujian. Catat hasil latihan di [rencana uji](architecture/04-test-plan.md).

## Masuk pertama kali

1. Buka undangan dari pengurus melalui email resmi. Periksa alamat situs. Jangan bagikan tautan.
2. Pilih **Atur kata sandi**. Buat kata sandi unik minimal 10 karakter. Jika tautan sudah dipakai atau kedaluwarsa, minta SuperAdmin mengirim ulang undangan.
3. Masuk melalui `/admin/login`. Gunakan **Lupa kata sandi** untuk akun yang sudah aktif. Tautan pemulihan berlaku 60 menit dan hanya dapat dipakai sekali.
4. Setelah lima kegagalan, tunggu 15 menit. Sesi berakhir setelah dua jam tanpa aktivitas. Simpan draf sebelum meninggalkan perangkat. Pilih **Keluar** saat selesai.

## Latihan menerbitkan berita

Target TC-08 untuk pengurus baru adalah kurang dari sepuluh menit. Gunakan lingkungan latihan dan materi contoh yang disetujui. Mulai pencatat waktu saat membuka panduan dan berhenti setelah berhasil menerbitkan.

1. Pilih **Konten**, **Berita**, lalu **Tambah**. Isi judul, alamat singkat, kategori, penulis, tanggal dan isi. Hindari tanggal mendatang.
2. Unggah gambar JPG, PNG atau WebP hingga 5 MB. Isi teks alternatif yang menjelaskan isi gambar. Pastikan bukti izin tersedia sebelum menyetujui publikasi.
3. Pilih **Simpan draf**, lalu **Pratinjau**. Periksa tautan, ejaan, foto dan urutan informasi. Pastikan halaman draf tidak muncul di jendela tanpa login.
4. Pilih **Terbitkan**. Periksa halaman publik dan Beranda jika berita termasuk tiga yang terbaru. Jika perubahan belum terlihat dalam lima menit, catat waktu dan hubungi pengelola teknis.

Untuk menyunting secara privat, pilih **Tarik publikasi** dahulu. Perubahan yang disimpan pada berita terbit langsung berlaku. Untuk menghapus, baca dampak penghapusan lalu konfirmasi. Pilih **Batal** bila ragu.

## Profil, program dan dokumentasi

- Buka **Profil** atau **Pengaturan situs**. Tinjau perubahan sebelum menyimpan. Pilih periode yang sesuai. Periksa arsip lama setelah mengaktifkan periode baru.
- Untuk program unggulan, isi masalah, kegiatan, foto berizin dan minimal tiga metrik. Catat nama, nilai, satuan, tahun serta sumber setiap metrik. Periksa hasilnya di Beranda.
- Pilih **Album** lalu tambahkan foto, keterangan dan teks alternatif. Periksa bukti izin, termasuk persetujuan wali bila diperlukan. Hindari memasukkan identitas sensitif dalam keterangan.
- Jika izin dicabut, buka media terkait dan pilih **Cabut izin**. Periksa galeri, sampul, profil, berita dan tautan lama. Publikasi yang kehilangan materi wajib dapat kembali menjadi draf. Beri tahu pengelola teknis bila foto masih terlihat.
- Untuk agenda, periksa waktu WIB dan lokasi. Agenda lampau masuk arsip. Untuk rekrutmen, isi tautan HTTPS sebelum memilih **Dibuka**. Pilih **Ditutup** untuk menyembunyikan tautan.
- Ganti profil organisasi dengan PDF resmi maksimal 10 MB. Coba unduhan, kontak WhatsApp dan tautan sosial dari halaman **Kemitraan dan Kontak**.

## Menindaklanjuti pesan

1. Buka **Pesan Masuk**. Periksa jumlah pesan, saring jenis keperluan atau status, lalu baca rincian. Periksa kotak masuk walaupun notifikasi email belum diterima.
2. Ubah **Baru** menjadi **Diproses**. Hubungi pengirim di luar CMS melalui kanal resmi. Tambahkan catatan tanpa menyalin data pribadi. Segera hapus teks catatan yang terlanjur memuat data pribadi.
3. Pilih **Selesai** setelah tindak lanjut. **Buka kembali** mengembalikan pesan ke **Diproses**. Riwayat menyimpan waktu dan pelaku perubahan. Pesan **Dianonimkan** tidak dapat dibuka kembali.

## Akun dan serah terima

Hanya SuperAdmin yang membuka **Akun**. Undang pengurus pengganti melalui alamat resmi. Pastikan undangan diterima, akun berhasil masuk dan izin sesuai tugas. Aktifkan SuperAdmin pengganti sebelum menurunkan peran atau menonaktifkan pengurus terakhir.

- Uji penerbitan berita, pemulihan akun, pencabutan izin foto dan penanganan pesan bersama pengurus baru. Catat tanggal, durasi, kendala dan hasil tanpa data pribadi.
- Alihkan kepemilikan repositori, domain, server, penyimpanan, email, pemantauan dan cadangan. Verifikasi akses pemulihan, biaya dan jadwal perpanjangan. Cabut akses pengurus lama setelah verifikasi.
- Bila ada insiden, catat waktu, halaman dan kode galat. Hubungi pengelola teknis dan pengurus inti melalui kanal resmi. Jangan kirim kata sandi, token, isi pesan atau gambar pribadi. PIC dan kontak resmi menunggu keputusan PRD-04 dan PRD-05.
