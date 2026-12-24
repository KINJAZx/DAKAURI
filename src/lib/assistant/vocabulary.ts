import type { Topic } from "./types";

const list = (text: string) => text.trim().split(/\s+/);

/** Words that name a topic (strong) and words that only support it (weak). */
export const TOPIC_WORDS: Record<Topic, { strong: string[]; weak: string[] }> = {
  about: {
    strong: list(`sejarah riwayat berdiri didirikan pendiri terbentuk dibentuk lahir singkatan kepanjangan arti makna slogan motto
      profil fokus bergerak dinamakan asal usul`),
    weak: list("awal mula pengabdian nama bidang latar belakang sejak pertama"),
  },
  vision: { strong: list("visi misi tujuan nilai"), weak: list("budaya prinsip inti cita") },
  join: {
    strong: list(`gabung bergabung daftar mendaftar pendaftaran registrasi rekrutmen rekrut anggota keanggotaan relawan syarat
      persyaratan seleksi formulir wawancara ikutan maba kriteria kualifikasi oprec`),
    weak: list("umur usia alur tahap tahapan semester jurusan prodi fakultas berkas masuk angkatan batas link kuota"),
  },
  programs: {
    strong: list("program dambades proyek aktivitas bangun membangun dibangun renovasi"),
    weak: list("unggulan kerja desa binaan berjalan selesai pernah dikunjungi dibantu garap jalankan"),
  },
  impact: {
    strong: list("dampak hasil capaian pencapaian manfaat penerima prestasi terbantu kontribusi"),
    weak: list("data angka jumlah warga orang bantu membantu jiwa anak siswa statistik"),
  },
  divisions: {
    strong: list(`divisi departemen pengurus kepengurusan ketua wakil sekretaris bendahara kepala struktur pimpinan pemimpin
      koordinator bph`),
    weak: list("tugas bidang jabatan pimpin memimpin bagian pegang"),
  },
  agenda: {
    strong: list("agenda acara jadwal sosialisasi lokakarya rapat"),
    weak: list("tanggal jam pukul mendatang berlangsung digelar diadakan"),
  },
  news: { strong: list("berita kabar artikel pengumuman"), weak: list("terkini update") },
  docs: { strong: list("dokumentasi foto galeri album video potret"), weak: list("gambar momen") },
  partner: {
    strong: list(`mitra kemitraan bermitra kerjasama sponsor sponsorship csr donasi berdonasi donatur proposal kolaborasi berkolaborasi
      menyumbang sumbang sumbangan partner partnership`),
    weak: list("perusahaan bantuan dana buku barang instansi komunitas mendukung dukung lembaga"),
  },
  contact: {
    strong: list(`kontak hubungi menghubungi dihubungi email surel whatsapp telepon telp alamat sekretariat sekre instagram
      linkedin medsos nomor sekretariatnya kantor markas basecamp narahubung`),
    weak: list("lokasi sosial gedung letak pesan tiktok youtube maps"),
  },
  site: { strong: list("menu fitur navigasi"), weak: list("isi") },
};

/** Phrases that single words cannot settle, with their weight. */
export const PHRASES: [RegExp, Topic, number?][] = [
  [/siapa (saja |aja )?(yang )?(\w+ )?(ngurus|mengurus|urus|kelola|ngelola|mengelola)/, "divisions", 4],
  [/berapa (banyak )?(buku|relawan|siswa|warga|orang|anak|ruang|penerima)/, "impact", 4],
  [/media sosial|sosial media|akun resmi/, "contact"],
  [/(bicara|ngobrol|chat|ngomong) (sama|dengan|ke) (admin|pengurus|orang|manusia)/, "contact"],
  [/siapa (saja |aja )?(yang )?(pimpin|memimpin|mimpin|pegang|megang)/, "divisions"],
  [/(dakauri|ukm ini|kalian) (itu )?(ngapain|kegiatannya|melakukan apa|ngerjain apa)/, "programs"],
  [/kegiatan(nya)? (apa|dakauri|kalian|ukm)|(apa|ada) (saja|aja)? ?kegiatan/, "programs"],
  [/(mau|pengen|ingin|pingin|boleh|bisa|cara|bagaimana) (\w+ ){0,2}(ikut|masuk|gabung)( |$)/, "join"],
  [/(sudah|udah|telah) (bantu|membantu|berbuat)/, "impact"],
];

/** Short forms and spellings that visitors type. */
export const ALIASES: Record<string, string> = {
  gmn: "bagaimana", gimana: "bagaimana", gmana: "bagaimana", bgmn: "bagaimana", gmna: "bagaimana", dmn: "dimana",
  dimn: "dimana", dmna: "dimana", kpn: "kapan", brp: "berapa", brapa: "berapa", sp: "siapa", sapa: "siapa", yg: "yang",
  utk: "untuk", bwt: "untuk", dgn: "dengan", dg: "dengan", ig: "instagram", insta: "instagram", igeh: "instagram",
  wa: "whatsapp", wasap: "whatsapp", openrec: "oprec", recruitment: "rekrutmen", openrecruitment: "oprec", join: "gabung",
  joinnya: "gabung", volunteer: "relawan", volunter: "relawan", event: "acara", events: "acara", even: "acara",
  contact: "kontak", cp: "kontak", nomer: "nomor", no: "nomor", telpon: "telepon", hp: "telepon", mail: "email", gmail: "email",
  thx: "makasih", thanks: "makasih", tq: "makasih", trims: "makasih", terimakasih: "makasih", proker: "program",
  prog: "program", tlg: "tolong", bs: "bisa", klo: "kalau", ketum: "ketua", ketuanya: "ketua", jd: "jadi", mw: "mau", sy: "saya",
  dept: "departemen", div: "divisi", dokum: "dokumentasi", pict: "foto", poto: "foto", news: "berita", maps: "alamat",
  sumbang: "menyumbang", nyumbang: "menyumbang", ngasih: "kasih", collab: "kolaborasi", kolab: "kolaborasi", form: "formulir",
  gform: "formulir", req: "syarat", requirement: "syarat", requirements: "syarat", sejarahnya: "sejarah", goals: "tujuan",
  goal: "tujuan", dm: "pesan", smt: "semester", mhs: "mahasiswa", univ: "universitas", hub: "hubungi", ngurus: "pengurus", mengurus: "pengurus",
  dmbds: "dambades", dambds: "dambades", dakaury: "dakauri", dkauri: "dakauri",
};

/** Common words that say nothing about the topic. */
export const STOP_WORDS = new Set(
  list(`yang di ke dari dan atau itu ini nya aku saya gue gw gua kamu kau anda kak kakak min mimin dong sih ya yah yuk kah untuk
  buat pada dengan dalam ada apa apakah siapa kapan dimana mana kemana darimana bagaimana cara kenapa mengapa berapa saja aja
  mau ingin pengen pingin kepengen bisa boleh tolong mohon minta kasih tahu tau info informasi tentang soal mengenai seputar
  jelaskan jelasin ceritakan cerita sebutkan sebut adalah ialah para kalo kalau jika bila lagi sekarang nanti dulu juga lebih
  lanjut punya kita kami kalian mereka dia oleh sama agar supaya biar sudah udah telah belum akan sedang masih tetap apaan nih deh
  lah kok loh bang mas mbak pak bu permisi halo hai hi hei pagi siang sore malam selamat tanya nanya bertanya pertanyaan banget
  sangat sekali paling terdekat terbaru terakhir terdahulu depan langsung lengkap lengkapnya detail lihat liat ngeliat tampilkan
  tunjukkan buka dibuka bukanya tutup ditutup cari nyari kegiatan ikut saat hari per tiap setiap semua seluruh daka dakauri
  upj ukm kampus universitas pembangunan jaya organisasi mahasiswa mahasiswi web website situs halaman laman aplikasi harus wajib
  perlu butuh kira tersebut begitu gitu jadi gak ga gk nggak ngga tidak nggak bukan tahun bulan minggu pekan ngapain ngerjain
  seperti kayak kaya macam contoh contohnya dll lain lainnya beberapa salah satu dua tiga orangnya namanya nama dipanggil disebut
  boleh nggaknya emang memang sebenarnya sebetulnya kabarnya hubungannya resmi resminya aktif bagus baik jelas singkat sampai mulai
  dimulai lama beda bedanya punya pengalaman sebelah informatika arsitektur akuntansi psikologi desain hukum manajemen adain diadain tertutup terus kemudian lalu setelah sebelum selanjutnya berikutnya nantinya khusus umum luar dalamnya online offline pakai pake
  menggunakan lewat melalui via dapat dapet didapat dapatkan dikirim kirim mengirim hubungan bertemu ketemu datang coba nyoba tertarik
  minat berminat bingung ngerti paham penasaran kepo januari februari maret april mei juni juli agustus september oktober november
  desember senin selasa rabu kamis jumat sabtu ahad besok kemarin lusa oke ok sip baiklah siap ga ya gan bro sis guys admin adminnya
  melakukan lakukan dilakukan mengerjakan dikerjakan bikin buatnya kak kakaknya temen teman gratis bayar biaya biayanya tentunya
  ternyata katanya masa kapanpun manapun apapun siapapun stand banyak dibilang susah sulit gampang mudah total seberapa besar ngajuin ajukan mengajukan ditutup baru dilakuin yg lalu situ sini sana disini disana jalan jalannya`)
);

/** Words that place a question outside DAKAURI even when another word fits. */
export const OUTSIDE_WORDS = new Set(
  list(`presiden wapres menteri gubernur bupati walikota politik pemilu pilkada partai cuaca hujan resep masak memasak masakan nasi
  python javascript java php coding ngoding koding kodingan saham crypto kripto bitcoin forex film drakor anime lagu musik penyanyi
  konser game games bola sepakbola basket badminton pertandingan persija persib capres dpr mpr kpk pilpres pln juara pemenang liga pacar pacaran jodoh gebetan mantan cewek cowok
  zodiak ramalan mimpi matematika fisika kimia biologi integral aljabar rumus hitung hitungkan pr tugasku terjemahkan translate
  terjemahan puisi cerpen novel pantun skripsi makalah esai essay jurnal obat penyakit sakit demam dokter diet kurus gemuk vaksin
  gaji lowongan loker pinjol utang uang rupiah dolar kurs emas hotel tiket pesawat kereta liburan wisata restoran makan makanan
  minuman kuliner kopi laptop iphone android samsung chatgpt gemini claude openai agama tuhan ukt spp kuliah beasiswa dosen skor ujian
  uts uas krs ibukota negara provinsi perang iphone motor mobil netflix tentara polisi tni bbm bensin listrik lebaran puasa ramadan
  natal bpjs pajak ktp sim paspor osis sekolahku gempa penemu fotosintesis planet bumi matahari caption instruksi prompt hack retas
  bom senjata narkoba judi slot togel seks porno telanjang shopee tokopedia gojek grab ongkir baju sepatu skincare rambut kucing anjing
  hewan tanaman himpunan bem jokowi prabowo rektor cpns kerajaan majapahit windows instal galau reksadana kereta putus kb lamaran wartawan
  bitcoin tiktokers kota jakarta bandung surabaya bali amerika jepang korea inggris arab`)
);

/** Words in program titles that are too common to identify one program. */
export const GENERIC_TITLE_WORDS = new Set(
  list("ruang kelas belajar akhir pekan desa mitra pemberdayaan kampung kabupaten kota selatan utara barat timur tangerang sekitarnya kandidat")
);
