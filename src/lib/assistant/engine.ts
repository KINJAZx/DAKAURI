import type { AssistantKnowledge, Reply, Topic } from "./types";
import { GENERIC_TITLE_WORDS, OUTSIDE_WORDS, PHRASES, STOP_WORDS, TOPIC_WORDS } from "./vocabulary";
import { clean, distance, tokenize, wordForms } from "./text";
import { divisionReply, programReply, REFUSAL, START_QUESTIONS, topicReply, TOPIC_QUESTIONS, yearWithoutProgram } from "./replies";

const STRONG = 3;
const topicIndex = new Map<string, [Topic, number][]>();
for (const [topic, { strong, weak }] of Object.entries(TOPIC_WORDS) as [Topic, { strong: string[]; weak: string[] }][]) {
  for (const [words, weight] of [[strong, STRONG], [weak, 1]] as const) {
    for (const w of words) topicIndex.set(w, [...(topicIndex.get(w) ?? []), [topic, weight]]);
  }
}

/** "Buatkan website" asks for work, not for this website. */
const MAKE_SOMETHING = /\b(bikin|bikinin|buatin|buatkan|membuat|buat) (\w+ )?(web|website|situs|aplikasi|surat|teks|tugas)\b(?! ini)/;

const chat = (text: string): Reply => ({ kind: "chat", text, next: START_QUESTIONS });

/**
 * Answers from published data only and never sends the question anywhere. It scores known words per topic.
 * Unknown words lower its confidence, so it asks back or refuses instead of guessing.
 */
export function createAssistant(k: AssistantKnowledge) {
  // Words that point to exactly one program or division
  const programWords = new Map<string, Set<number>>();
  k.programs.forEach((p, i) => {
    for (const w of tokenize(clean(`${p.title} ${p.location ?? ""}`))) {
      if (w.length < 4 || /^\d+$/.test(w) || STOP_WORDS.has(w) || GENERIC_TITLE_WORDS.has(w) || w === "dambades") continue;
      programWords.set(w, (programWords.get(w) ?? new Set()).add(i));
    }
  });
  const divisionWords = new Map<string, number>();
  k.divisions.forEach((d, i) => {
    divisionWords.set(clean(d.short), i);
    const first = clean(d.full).split(" ")[0];
    if (first.length > 6 && !["sosial", "komunikasi"].includes(first)) divisionWords.set(first, i);
  });
  const agendaWords = new Set(k.agendas.flatMap((a) => tokenize(clean(a.title))).filter((w) => w.length > 5 && !STOP_WORDS.has(w)));

  const isKnown = (w: string) =>
    topicIndex.has(w) || programWords.has(w) || divisionWords.has(w) || STOP_WORDS.has(w) || OUTSIDE_WORDS.has(w) || w === "makasih" || w === "dambades";
  const spelling = [...topicIndex.keys(), ...programWords.keys(), "dakauri", "dambades", "bagaimana"].filter((w) => w.length >= 5);

  function resolve(word: string): string {
    const form = wordForms(word).find(isKnown);
    if (form || word.length < 5) return form ?? word;
    let best = word;
    let limit = word.length >= 8 ? 3 : 2;
    for (const candidate of spelling) {
      if (candidate[0] !== word[0]) continue;
      const d = distance(word, candidate);
      if (d < limit) [best, limit] = [candidate, d];
    }
    return best;
  }

  let last: { topic?: Topic; program?: number } = {};

  return function reply(question: string): Reply {
    const raw = clean(question);
    const words = tokenize(raw).map(resolve);
    const asked = (...list: string[]) => list.some((w) => words.includes(w));
    if (!words.length) return { kind: "clarify", text: "Tulis pertanyaannya dulu, ya.", next: START_QUESTIONS };

    const content = words.filter((w) => !STOP_WORDS.has(w) && !/^\d+$/.test(w));
    const outside = content.some((w) => OUTSIDE_WORDS.has(w)) || /^\d+( \w+)? \d+( berapa)?$/.test(raw) || MAKE_SOMETHING.test(raw);
    if (outside) return { kind: "refuse", text: REFUSAL, next: START_QUESTIONS };
    if (asked("makasih")) return chat("Sama-sama. Kalau ada lagi soal DAKAURI, tulis saja di sini.");
    if (/\bsiapa (kamu|anda|lu|daka)\b|\b(kamu|anda|lu) (itu )?(siapa|bot|robot|manusia|ai)\b|\bnama ?(kamu|mu)\b/.test(raw)) {
      return chat("Saya Daka, chatbot web DAKAURI. Jawaban saya diambil dari isi web ini, jadi saya tidak bisa menjawab hal lain.");
    }
    if (/^(dadah|dah|bye|sampai jumpa)\b/.test(raw)) return chat("Sampai jumpa. Terima kasih sudah mampir ke web DAKAURI.");
    if (!content.length && words.length <= 4 && /^(halo|hallo|hai|hi|hei|hey|helo|hello|p|permisi|assalam\w*|selamat|pagi|siang|sore|malam)\b/.test(raw)) {
      return chat("Halo! Saya Daka. Mau tahu apa soal DAKAURI?");
    }

    const unknown = content.filter((w) => !isKnown(w));
    const anchored = /\b(dakauri|daka|dambades|ukm|kalian)\b/.test(words.join(" "));
    const answerTopic = (topic: Topic): Reply => {
      last = { topic };
      return topicReply(topic, k, asked);
    };
    const answerProgram = (i: number): Reply => {
      last = { topic: "programs", program: i };
      return programReply(k.programs[i], asked);
    };

    const score = new Map<Topic, number>();
    const add = (topic: Topic, n: number) => score.set(topic, (score.get(topic) ?? 0) + n);
    for (const w of new Set(content)) {
      for (const [topic, n] of topicIndex.get(w) ?? []) add(topic, n);
      if (agendaWords.has(w)) add("agenda", 1);
    }
    const phrase = PHRASES.find(([re]) => re.test(raw));
    if (phrase) add(phrase[1], phrase[2] ?? STRONG);

    // One named program or division
    if (unknown.length < 2) {
      const year = words.find((w) => /^20\d\d$/.test(w));
      const hits = new Map<number, number>();
      for (const w of content) for (const i of programWords.get(w) ?? []) hits.set(i, (hits.get(i) ?? 0) + 1);
      let best = [...hits].sort((a, b) => b[1] - a[1]);
      best = best.filter(([, n]) => n === best[0][1]);
      // "Kelas literasi" shares a word with another title. The title with more matching words wins.
      if (best.length > 1) {
        const overlap = best.map(([i]) => {
          const title = clean(k.programs[i].title).split(" ");
          return words.filter((w) => title.includes(w)).length;
        });
        best = best.filter((_, i) => overlap[i] === Math.max(...overlap));
      }
      if (year && best.length > 1) best = best.filter(([i]) => k.programs[i].year === Number(year));
      const elsewhere = (["docs", "news", "agenda", "join", "partner"] as Topic[]).some((t) => (score.get(t) ?? 0) >= STRONG);
      if (best.length === 1 && !elsewhere) return answerProgram(best[0][0]);
      if (best.length > 1 && !elsewhere) {
        return { kind: "clarify", text: "Ada beberapa program yang mirip. Yang mana?", next: best.slice(0, 3).map(([i]) => k.programs[i].title) };
      }
      if (year && asked("dambades", "program") && !elsewhere) {
        const i = k.programs.findIndex((p) => p.year === Number(year) && (!asked("dambades") || /dambades/i.test(p.title)));
        if (i >= 0) return answerProgram(i);
        if (asked("dambades")) return yearWithoutProgram(k, year);
      }
      if (year && asked("dambades") && score.has("docs") && k.albums.some((a) => a.title.includes(year))) return yearWithoutProgram(k, year);
      const division = content.map((w) => divisionWords.get(w)).find((i) => i !== undefined);
      if (division !== undefined && (score.get("join") ?? 0) < STRONG) {
        last = { topic: "divisions" };
        return divisionReply(k.divisions[division]);
      }
    }

    // A short follow-up keeps the subject: "di mana lokasinya?"
    if (!unknown.length && words.length <= 5 && asked("dimana", "lokasi", "kapan", "berapa", "hasil", "dampak", "capaian", "jam", "pukul", "tanggal")) {
      if (last.program !== undefined && !asked("dakauri")) return answerProgram(last.program);
      if (last.topic === "agenda" && !asked("hasil", "dampak", "dakauri")) return answerTopic("agenda");
    }
    if (last.topic === "agenda" && /setelah itu|berikutnya|selanjutnya|yang lain/.test(raw)) return answerTopic("agenda");

    if (!unknown.length && !phrase && /\b(web|website|situs)\b/.test(raw) && ![...score].some(([t, n]) => t !== "site" && n >= STRONG)) {
      return answerTopic("site");
    }

    const ranked = [...score].sort((a, b) => b[1] - a[1]);
    if (ranked.length) {
      const [topic, top] = ranked[0];
      const sure =
        unknown.length === 0
          ? top >= 2 || anchored || last.topic === topic
          : top >= STRONG && anchored && unknown.length <= 2;
      if (sure) return answerTopic(topic);
      return {
        kind: "clarify",
        text: "Saya hanya bisa menjawab seputar DAKAURI. Apakah maksudnya salah satu ini?",
        next: [...new Set([...ranked.slice(0, 3).map(([t]) => TOPIC_QUESTIONS[t]), TOPIC_QUESTIONS.contact])].slice(0, 3),
      };
    }
    if (!unknown.length) {
      if (asked("web", "website", "situs", "halaman", "laman")) return answerTopic("site");
      if (asked("dakauri", "daka", "ukm") || /\b(ukm|organisasi) (ini|apa)\b/.test(raw)) return answerTopic(asked("dimana", "mana") ? "contact" : "about");
      if (/\b(info|kabar) (terbaru|terkini)\b/.test(raw)) return answerTopic("news");
      if (asked("ikut")) return answerTopic("join");
      if (asked("kegiatan", "ngapain")) return answerTopic("programs");
      return { kind: "clarify", text: "Bisa ditulis lebih jelas? Misalnya salah satu ini.", next: START_QUESTIONS };
    }
    return { kind: "refuse", text: REFUSAL, next: START_QUESTIONS };
  };
}
