import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/v1/public/assistant/route";
import { Answer, spokenAnswer } from "@/components/assistant/AnswerBlocks";
import { createAssistant } from "@/lib/assistant/engine";
import { REFUSAL } from "@/lib/assistant/replies";
import type { AssistantKnowledge } from "@/lib/assistant/types";

const file = (name: string) => fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8");
const knowledge = JSON.parse(file("assistant-knowledge.json")) as AssistantKnowledge;
const ask = (question: string, k = knowledge) => createAssistant(k)(question);

describe("Tanya Daka (FR-12)", () => {
  // Each line is "question|expected topic". "~" accepts any reply except an answer.
  it("answers the question bank", () => {
    const rows = file("assistant-questions.txt").trim().split("\n").map((l) => l.split("|"));
    let right = 0;
    const wrong: string[] = [];
    for (const [question, expected] of rows) {
      const reply = ask(question);
      const got = reply.kind === "answer" ? reply.topic : reply.kind;
      if (got === expected || (expected === "~" && reply.kind !== "answer")) right++;
      else if (reply.kind === "answer") wrong.push(`${question} -> ${got}`);
    }
    expect(rows.length).toBeGreaterThan(300);
    expect(right / rows.length).toBeGreaterThanOrEqual(0.95);
    expect(wrong.length / rows.length, wrong.join("\n")).toBeLessThanOrEqual(0.02);
  });

  it("refuses politely outside DAKAURI and offers topics", () => {
    for (const q of ["siapa presiden indonesia?", "buatkan kode python", "resep nasi goreng", "cara gabung tentara"]) {
      const reply = ask(q);
      expect(reply.text).toBe(REFUSAL);
      expect(reply.next).toHaveLength(3);
    }
  });

  it("remembers the program for a short follow-up, and forgets it in a new chat", () => {
    const daka = createAssistant(knowledge);
    expect(daka("php2d itu apa").topic).toBe("program");
    expect(daka("di mana lokasinya?").text).toContain("Kampung Surupan");
    expect(daka("hasilnya berapa?").blocks?.[0].type).toBe("stats");
    expect(ask("di mana lokasinya?").topic).not.toBe("program");
  });

  it("follows the recruitment state in the CMS", () => {
    expect(ask("cara daftar").status).toEqual({ label: "Dibuka", on: true });
    const closed = { ...knowledge, recruitment: { open: false, period: "", requirements: [], steps: [] } };
    expect(ask("cara daftar", closed).text).toContain("sedang ditutup");
    expect(ask("cara daftar", closed).blocks).toBeUndefined();
  });

  it("answers every topic without content, and never with an empty text", () => {
    const empty: AssistantKnowledge = {
      about: { history: null, vision: null, mission: [], values: [] },
      divisions: [], programs: [], agendas: [], news: [], albums: [],
      recruitment: { open: false, period: "", requirements: [], steps: [] },
      contact: { email: null, address: null, socials: [] },
    };
    for (const q of ["apa itu dakauri", "visi", "cara daftar", "program", "dampak", "divisi", "agenda", "berita", "dokumentasi", "mitra", "kontak"]) {
      expect(ask(q, empty).text.length).toBeGreaterThan(10);
    }
  });

  it("shows typed text as text and reads the whole answer aloud", () => {
    const reply = ask("cara daftar");
    const html = renderToStaticMarkup(createElement(Answer, { reply: { ...reply, text: "<img src=x>" } }));
    expect(html).not.toContain("<img src=x");
    expect(html).toContain('href="/join"');
    expect(spokenAnswer(reply)).toContain("1. ");
  });

  it("serves published facts only", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const text = await res.text();
    expect(text).not.toMatch(/\(contoh|\.invalid|officer|formUrl|whatsapp/i);
    expect(Object.keys(JSON.parse(text)).sort()).toEqual(
      ["about", "agendas", "albums", "contact", "divisions", "news", "programs", "recruitment"]
    );
  });
});
