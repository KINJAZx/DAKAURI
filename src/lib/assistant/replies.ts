import { PROGRAM_STATUS_LABELS } from "@/lib/labels";
import type { AssistantKnowledge, Block, Reply, Topic } from "./types";

type Program = AssistantKnowledge["programs"][number];

/** The question a visitor can press to reach each topic. */
export const TOPIC_QUESTIONS: Record<Topic, string> = {
  about: "Apa itu DAKAURI?",
  vision: "Apa visi dan misinya?",
  join: "Bagaimana cara bergabung?",
  programs: "Program apa saja?",
  impact: "Apa dampaknya?",
  divisions: "Ada divisi apa saja?",
  agenda: "Apa agenda terdekat?",
  news: "Apa berita terbaru?",
  docs: "Di mana dokumentasinya?",
  partner: "Bagaimana cara jadi mitra?",
  contact: "Bagaimana menghubungi DAKAURI?",
  site: "Apa isi web ini?",
};
const Q = TOPIC_QUESTIONS;

export const START_QUESTIONS = [Q.programs, Q.join, Q.contact];
export const REFUSAL =
  "Maaf, saya hanya bisa menjawab seputar DAKAURI dan isi web ini, jadi pertanyaan itu di luar kemampuan saya. Coba salah satu topik di bawah.";

const shortTitle = (p: Program) => p.title.split(":")[0].trim();
const programHref = (p: Program) => `/programs/${p.slug}`;
const stats = (p: Program): Block => ({
  type: "stats",
  title: shortTitle(p),
  href: programHref(p),
  items: p.metrics,
});
const firstSentences = (text: string, max: number) => {
  let out = "";
  for (const s of text.match(/[^.!?]+[.!?]+/g) ?? [text]) {
    if (out && (out + s).length > max) break;
    out += s;
  }
  return out.trim();
};

/** Words after normalising, so "syaratnya" arrives as "syarat". */
type Asked = (...words: string[]) => boolean;

export function programReply(p: Program, asked: Asked): Reply {
  const base = { kind: "answer" as const, topic: "program" as const, action: { label: "Buka halaman program", href: programHref(p) } };
  if (asked("dimana", "lokasi", "letak", "alamat")) {
    return {
      ...base,
      text: p.location ? `${shortTitle(p)} berlokasi di ${p.location}.` : `Lokasi ${shortTitle(p)} belum dicantumkan di web ini.`,
      next: ["Apa dampaknya?", Q.programs],
    };
  }
  if (asked("dampak", "hasil", "berapa", "capaian", "pencapaian", "manfaat", "penerima", "jumlah")) {
    return p.metrics.length
      ? { ...base, text: `Ini hasil ${shortTitle(p)} yang tercatat.`, blocks: [stats(p)], next: [Q.programs, Q.partner] }
      : { ...base, text: `Belum ada data dampak untuk ${p.title}.`, next: [Q.impact, Q.programs] };
  }
  return {
    ...base,
    text: p.summary,
    status: { label: PROGRAM_STATUS_LABELS[p.status] ?? p.status, on: p.status === "In Progress" },
    blocks: [
      {
        type: "facts",
        items: [
          { label: "Program", value: p.title },
          { label: "Tahun", value: String(p.year) },
          ...(p.location ? [{ label: "Lokasi", value: p.location }] : []),
        ],
      },
    ],
    next: [...(p.location ? ["Di mana lokasinya?"] : []), ...(p.metrics.length ? ["Apa hasilnya?"] : []), Q.programs].slice(0, 3),
  };
}

export function divisionReply(d: AssistantKnowledge["divisions"][number]): Reply {
  return {
    kind: "answer",
    topic: "division",
    text: d.task,
    blocks: [{ type: "facts", items: [{ label: "Divisi", value: d.short === d.full ? d.full : `${d.full} (${d.short})` }] }],
    action: { label: "Lihat pengurusnya", href: "/about" },
    next: [Q.divisions, Q.join],
  };
}

export function yearWithoutProgram(k: AssistantKnowledge, year: string): Reply {
  const albums = k.albums.filter((a) => a.title.includes(year)).slice(0, 3);
  return {
    kind: "answer",
    topic: "docs",
    text: albums.length
      ? `DAMBADES ${year} belum punya halaman program, tetapi foto kegiatannya sudah ada di Dokumentasi.`
      : `Belum ada halaman program untuk DAMBADES ${year} di web ini.`,
    blocks: albums.length ? [albumRows(albums)] : undefined,
    action: albums.length ? { label: "Buka dokumentasi", href: "/documentation" } : { label: "Lihat semua program", href: "/programs" },
    next: [Q.programs, Q.agenda],
  };
}

const albumRows = (albums: AssistantKnowledge["albums"]): Block => ({
  type: "rows",
  items: albums.map((a) => ({ title: a.title, note: `${a.photos} foto`, href: `/documentation/${a.id}` })),
});

export function topicReply(topic: Topic, k: AssistantKnowledge, asked: Asked): Reply {
  const base = { kind: "answer" as const, topic };
  switch (topic) {
    case "about":
      return {
        ...base,
        text: k.about.history
          ? firstSentences(k.about.history, 420)
          : "DAKAURI adalah unit kegiatan mahasiswa pengabdian masyarakat di Universitas Pembangunan Jaya.",
        action: { label: "Buka Tentang kami", href: "/about" },
        next: [Q.vision, Q.divisions, Q.programs],
      };
    case "vision": {
      const mission = asked("misi") && !asked("visi");
      return {
        ...base,
        text: mission ? "Ini misi DAKAURI." : (k.about.vision ?? "Visi DAKAURI belum dicantumkan di web ini."),
        blocks: mission
          ? k.about.mission.length ? [{ type: "checks", items: k.about.mission }] : []
          : k.about.values.length ? [{ type: "checks", items: k.about.values }] : [],
        action: { label: "Buka Tentang kami", href: "/about" },
        next: [mission ? "Apa visinya?" : "Apa misinya?", Q.divisions, Q.join],
      };
    }
    case "join": {
      const r = k.recruitment;
      const action = { label: "Buka halaman Bergabung", href: "/join" };
      if (!r.open) {
        return {
          ...base,
          text: "Pendaftaran anggota sedang ditutup. Pantau halaman Bergabung atau Instagram kami untuk pembukaan berikutnya.",
          status: { label: "Ditutup", on: false },
          action,
          next: [Q.agenda, Q.divisions, Q.contact],
        };
      }
      const wantsRules = asked("syarat", "persyaratan", "kriteria", "kualifikasi", "semester", "jurusan", "prodi", "fakultas", "maba");
      return {
        ...base,
        status: { label: "Dibuka", on: true },
        text: wantsRules ? "Ini syarat untuk bergabung." : r.period ? `${r.period}. Ini alur pendaftarannya.` : "Ini alur pendaftarannya.",
        blocks: wantsRules
          ? r.requirements.length ? [{ type: "checks", items: r.requirements }] : []
          : r.steps.length ? [{ type: "steps", items: r.steps }] : [],
        action,
        next: [wantsRules ? "Bagaimana alur pendaftarannya?" : "Apa syaratnya?", Q.divisions, Q.agenda],
      };
    }
    case "programs": {
      const running = asked("berjalan");
      const shown = (running ? k.programs.filter((p) => p.status === "In Progress") : k.programs).slice(0, 5);
      return {
        ...base,
        text: shown.length
          ? running
            ? `Ada ${shown.length} program yang sedang berjalan.`
            : "DAKAURI menjalankan program pengabdian bersama warga desa. Yang rutin tiap tahun adalah DAMBADES, singkatan dari Dakauri Membangun Desa."
          : "Belum ada program yang terbit di web ini.",
        blocks: shown.length
          ? [
              {
                type: "rows",
                items: shown.map((p) => ({
                  title: p.title,
                  tag: String(p.year),
                  note: PROGRAM_STATUS_LABELS[p.status] ?? p.status,
                  href: programHref(p),
                })),
              },
            ]
          : undefined,
        action: { label: "Lihat semua program", href: "/programs" },
        next: [Q.impact, Q.docs, Q.partner],
      };
    }
    case "impact": {
      const shown = k.programs.filter((p) => p.metrics.length && p.featured).slice(0, 3);
      return {
        ...base,
        text: shown.length ? "Ini hasil yang tercatat dari program unggulan." : "Data dampak belum tersedia di web ini.",
        blocks: shown.map(stats),
        action: { label: "Buka portofolio dampak", href: "/programs" },
        next: [Q.programs, Q.partner],
      };
    }
    case "divisions": {
      const people = asked("pengurus", "kepengurusan", "ketua", "wakil", "sekretaris", "bendahara", "kepala", "struktur", "pimpinan", "pemimpin", "koordinator");
      return {
        ...base,
        text: people
          ? "Nama dan jabatan pengurus ada di halaman Tentang kami, dikelompokkan per divisi."
          : `DAKAURI punya ${k.divisions.length} divisi.`,
        blocks: [{ type: "rows", items: k.divisions.map((d) => ({ title: d.full, tag: d.short === d.full ? undefined : d.short })) }],
        action: { label: "Lihat pengurus", href: "/about" },
        next: [...k.divisions.filter((d) => d.short !== "BPH").slice(1, 3).map((d) => `Apa tugas ${d.short}?`), Q.join],
      };
    }
    case "agenda":
      return {
        ...base,
        text: k.agendas.length ? "Ini agenda yang akan datang." : "Belum ada agenda mendatang yang terbit.",
        blocks: k.agendas.length ? [{ type: "events", items: k.agendas.slice(0, 3) }] : undefined,
        action: { label: "Lihat semua agenda", href: "/agendas" },
        next: [Q.join, Q.programs],
      };
    case "news":
      return {
        ...base,
        text: k.news.length ? "Ini berita terbaru dari DAKAURI." : "Belum ada berita yang terbit.",
        blocks: k.news.length
          ? [{ type: "rows", items: k.news.map((n) => ({ title: n.title, note: n.date, href: `/news/${n.slug}` })) }]
          : undefined,
        action: { label: "Lihat semua berita", href: "/news" },
        next: [Q.agenda, Q.docs],
      };
    case "docs":
      return {
        ...base,
        text: k.albums.length ? "Foto kegiatan disusun per album. Ini yang terbaru." : "Belum ada album yang terbit.",
        blocks: k.albums.length ? [albumRows(k.albums.slice(0, 3))] : undefined,
        action: { label: "Buka dokumentasi", href: "/documentation" },
        next: [Q.programs, Q.news],
      };
    case "partner":
      return {
        ...base,
        text: "DAKAURI terbuka untuk perusahaan, komunitas, akademisi, media dan donatur. Caranya:",
        blocks: [
          {
            type: "steps",
            items: [
              "Buka halaman Kemitraan dan pilih jenis kerja sama.",
              "Isi data dan pesan, lalu kirim.",
              "Pengurus membalas lewat kontak yang Anda isi.",
            ],
          },
        ],
        action: { label: "Buka halaman Kemitraan", href: "/partnership" },
        next: [Q.impact, Q.contact],
      };
    case "contact": {
      const { email, address, socials } = k.contact;
      const items: Extract<Block, { type: "contacts" }>["items"] = [
        ...(email ? [{ kind: "email" as const, label: "Email", value: email, href: `mailto:${email}` }] : []),
        ...socials.map((s) => ({ kind: "social" as const, label: s.platform, value: s.label, href: s.url })),
        ...(address ? [{ kind: "address" as const, label: "Sekretariat", value: address }] : []),
      ];
      return {
        ...base,
        text: items.length
          ? asked("whatsapp", "telepon", "telp", "nomor")
            ? "Tombol WhatsApp ada di halaman Kemitraan. Anda juga bisa memakai kontak ini."
            : "Ini kontak resmi DAKAURI."
          : "Kontak resmi belum dicantumkan di web ini.",
        blocks: items.length ? [{ type: "contacts", items }] : undefined,
        action: { label: "Tulis pesan", href: "/partnership" },
        next: [Q.partner, Q.join],
      };
    }
    case "site":
      return {
        ...base,
        text: "Ini halaman yang ada di web DAKAURI.",
        blocks: [
          {
            type: "rows",
            items: [
              { title: "Tentang kami", note: "Sejarah, nilai, divisi dan pengurus", href: "/about" },
              { title: "Program", note: "Kegiatan dan dampaknya", href: "/programs" },
              { title: "Berita", note: "Kabar dari lapangan", href: "/news" },
              { title: "Agenda", note: "Acara mendatang dan arsip", href: "/agendas" },
              { title: "Dokumentasi", note: "Album foto kegiatan", href: "/documentation" },
              { title: "Bergabung", note: "Syarat dan alur pendaftaran", href: "/join" },
              { title: "Kemitraan", note: "Formulir kerja sama", href: "/partnership" },
            ],
          },
        ],
        next: START_QUESTIONS,
      };
  }
}
