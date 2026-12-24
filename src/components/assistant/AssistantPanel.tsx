"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, ChevronRight, RotateCcw, X } from "lucide-react";
import { createAssistant } from "@/lib/assistant/engine";
import { TOPIC_QUESTIONS } from "@/lib/assistant/replies";
import type { AssistantKnowledge, Reply } from "@/lib/assistant/types";
import { Answer, spokenAnswer } from "./AnswerBlocks";
import { EASE_SPRING, isCalm, play } from "./motion";
import "./panel.css";

type Message =
  | { id: number; from: "visitor"; text: string; start: DOMRect | null }
  | { id: number; from: "daka"; reply: Reply | null };

const STARTERS = [
  { question: TOPIC_QUESTIONS.join, title: "Cara bergabung", note: "Syarat dan alur pendaftaran", object: "relawan" },
  { question: TOPIC_QUESTIONS.programs, title: "Program", note: "Kegiatan bersama warga desa", object: "buku" },
  { question: TOPIC_QUESTIONS.agenda, title: "Agenda terdekat", note: "Tanggal, jam dan tempat acara", object: "agenda" },
  { question: TOPIC_QUESTIONS.partner, title: "Jadi mitra", note: "Kerja sama dan dukungan", object: "mitra" },
  { question: TOPIC_QUESTIONS.contact, title: "Kontak", note: "Email, media sosial dan alamat", object: "kabar" },
];

const LOAD_ERROR = "Data web belum bisa dimuat. Periksa koneksi Anda, lalu coba lagi.";
const isSheet = () => matchMedia("(max-width: 640px)").matches;
const wait = (ms: number) => new Promise((done) => setTimeout(done, isCalm() ? Math.min(ms, 350) : ms));

async function loadAssistant() {
  const res = await fetch("/api/v1/public/assistant");
  if (!res.ok) throw new Error(`assistant ${res.status}`);
  return createAssistant((await res.json()) as AssistantKnowledge);
}

function VisitorBubble({ message }: { message: Extract<Message, { from: "visitor" }> }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { start } = message;
  // The question flies from the row, chip or text field it came from
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !start) return;
    const end = el.getBoundingClientRect();
    const x = Math.max(-220, Math.min(40, start.left - end.left));
    const y = Math.max(-80, Math.min(260, start.top - end.top));
    void play(el, [{ transform: `translate(${x}px, ${y}px) scale(0.92)`, opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 560 });
  }, [start]);
  return (
    <p ref={ref} className="chat-question" data-question={message.id}>
      <span className="sr-only">Anda: </span>
      {message.text}
    </p>
  );
}

function DakaBubble({ reply }: { reply: Reply | null }) {
  const bubble = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const size = useRef<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const el = bubble.current;
    if (!el) return;
    if (!reply) {
      size.current = { width: el.offsetWidth, height: el.offsetHeight };
      void play(name.current, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 380 });
      const origin = "0 0";
      void play(
        el,
        [{ transform: "scale(0.3)", opacity: 0, transformOrigin: origin }, { transform: "none", opacity: 1, transformOrigin: origin }],
        { duration: 420, easing: EASE_SPRING }
      );
      return;
    }
    // The typing bubble grows into the answer. Its text keeps the final width, so no line jumps.
    const inner = el.firstElementChild as HTMLElement;
    const from = size.current;
    if (from) {
      const to = { width: el.offsetWidth, height: el.offsetHeight };
      inner.style.width = `${inner.offsetWidth}px`;
      void play(
        el,
        [
          { width: `${from.width}px`, height: `${from.height}px` },
          { width: `${to.width}px`, height: `${to.height}px` },
        ],
        { duration: 520 }
      ).then(() => inner.style.removeProperty("width"));
    }
    const words = inner.querySelectorAll("[data-word]");
    const step = Math.min(24, 520 / words.length);
    words.forEach((w, i) => void play(w, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 90 + i * step }));
    inner.querySelectorAll("[data-rise]").forEach(
      (r, i) =>
        void play(r, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], {
          duration: 420,
          delay: 220 + Math.min(i, 9) * 55,
        })
    );
  }, [reply]);

  return (
    <div className="chat-daka">
      <div ref={name} className="chat-name">
        <img src="/brand/dakauri-logo.svg" alt="" width="22" height="22" />
        Daka
      </div>
      <div ref={bubble} className="chat-answer" data-typing={!reply}>
        {reply ? (
          <div className="chat-answer-in">
            <Answer reply={reply} />
          </div>
        ) : (
          <div className="chat-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
    </div>
  );
}

function NextQuestions({ items, onAsk }: { items: string[]; onAsk: (text: string, from: Element) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    [...(ref.current?.children ?? [])].forEach(
      (el, i) =>
        void play(el, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], {
          duration: 420,
          delay: 480 + i * 70,
        })
    );
  }, [items]);
  return (
    <ul ref={ref} className="chat-next" aria-label="Pertanyaan lanjutan">
      {items.map((text) => (
        <li key={text}>
          <button type="button" onClick={(e) => onAsk(text, e.currentTarget)}>
            {text}
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [spoken, setSpoken] = useState("");
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const assistant = useRef<ReturnType<typeof loadAssistant> | null>(null);
  const run = useRef(0);
  const nextId = useRef(0);
  const talking = messages.length > 0;

  const getAssistant = useCallback(() => {
    assistant.current ??= loadAssistant();
    // A failed load is tried again with the next question
    assistant.current.catch(() => (assistant.current = null));
    return assistant.current;
  }, []);

  const showStarters = useCallback(() => {
    body.current?.querySelectorAll("[data-starter]").forEach((el, i) => {
      void play(el, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: 150 + i * 55 });
      void play(el.querySelector("img"), [{ transform: "translateY(18px) scale(0.5) rotate(12deg)" }, { transform: "none" }], {
        duration: 760,
        delay: 230 + i * 55,
        easing: EASE_SPRING,
      });
    });
  }, []);

  // Open and close as a circle around the button, or as a sheet on phones
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const small = isSheet();
    const spot = `${el.offsetWidth - 32}px ${el.offsetHeight + 48}px`;
    let stale = false;
    if (open) {
      el.style.visibility = "visible";
      void play(
        el,
        small
          ? [{ transform: "translateY(100%)" }, { transform: "none" }]
          : [
              { clipPath: `circle(28px at ${spot})`, transform: "translateY(18px)" },
              { clipPath: `circle(1000px at ${spot})`, transform: "none" },
            ],
        { duration: 620 }
      );
      if (!el.querySelector(".chat-question")) showStarters();
      (small ? el.querySelector<HTMLElement>("[data-close]") : field.current)?.focus({ preventScroll: true });
      getAssistant().catch(() => undefined);
    } else {
      void play(
        el,
        small
          ? [{ transform: "none" }, { transform: "translateY(100%)" }]
          : [{ clipPath: `circle(1000px at ${spot})` }, { clipPath: `circle(20px at ${spot})` }],
        { duration: 340, easing: "cubic-bezier(0.5, 0, 0.75, 0)" }
      ).then(() => {
        if (!stale) el.style.visibility = "hidden";
      });
    }
    return () => {
      stale = true;
    };
  }, [open, getAssistant, showStarters]);

  // The phone sheet covers the page, so the page behind it leaves the tab order
  useEffect(() => {
    if (!open || !isSheet()) return;
    const behind = [...document.querySelectorAll<HTMLElement>("[data-dakauri-public] > :not(.assistant)")];
    behind.forEach((el) => (el.inert = true));
    return () => behind.forEach((el) => (el.inert = false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Keep the page still while the wheel is over the panel, and the field above a phone keyboard
  useEffect(() => {
    const el = panel.current;
    const view = window.visualViewport;
    const onWheel = (e: WheelEvent) => {
      const scroller = body.current;
      const inside = scroller?.contains(e.target as Node) && scroller.scrollHeight > scroller.clientHeight;
      if (!inside) e.preventDefault();
    };
    const fit = () => {
      if (!el || !view) return;
      const covered = Math.max(0, innerHeight - view.height - view.offsetTop);
      el.style.setProperty("--keyboard", covered > 80 && view.scale === 1 ? `${covered}px` : "0px");
    };
    el?.addEventListener("wheel", onWheel, { passive: false });
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    return () => {
      el?.removeEventListener("wheel", onWheel);
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, []);

  useEffect(() => () => void run.current++, []);

  // The latest question stays at the top, so its answer is read from the first line
  useLayoutEffect(() => {
    const scroller = body.current;
    const last = [...(scroller?.querySelectorAll<HTMLElement>(".chat-question") ?? [])].pop();
    if (!scroller || !last) return;
    // Room below a short answer, so even its question can reach the top
    const log = last.parentElement;
    if (log) log.style.minHeight = `${last.offsetTop + scroller.clientHeight - 44}px`;
    scroller.scrollTo({ top: last.offsetTop - 12, behavior: isCalm() ? "auto" : "smooth" });
  }, [messages]);

  async function ask(question: string, from: Element | null) {
    const text = question.trim();
    if (!text || busy) return;
    const id = ++run.current;
    const live = () => run.current === id;
    const start = (from ?? field.current)?.getBoundingClientRect() ?? null;
    setBusy(true);
    setDraft("");

    if (!talking) {
      const starters = [...(body.current?.querySelectorAll("[data-starter]") ?? [])];
      starters.forEach(
        (el, i) =>
          void play(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: el === from ? "scale(1.02)" : "translateY(-12px)" }], {
            duration: 220,
            delay: el === from ? 0 : i * 18,
            fill: "both",
          })
      );
      await wait(starters.length ? 260 : 0);
      if (!live()) return;
    }
    const questionId = ++nextId.current;
    const answerId = ++nextId.current;
    setMessages((m) => [...m, { id: questionId, from: "visitor", text, start }]);
    // The pressed row or chip is gone now. Keep the focus, but do not raise a phone keyboard.
    if (from) (isSheet() ? body.current : field.current)?.focus({ preventScroll: true });
    await wait(400);
    if (!live()) return;
    setMessages((m) => [...m, { id: answerId, from: "daka", reply: null }]);
    setSpoken("Daka sedang mengetik");

    let reply: Reply;
    try {
      const [answer] = await Promise.all([getAssistant(), wait(850)]);
      reply = answer(text);
      await wait(Math.min(600, reply.text.length * 3));
    } catch {
      reply = { kind: "chat", text: LOAD_ERROR, next: [text] };
    }
    if (!live()) return;
    setMessages((m) => m.map((x) => (x.id === answerId ? { id: answerId, from: "daka", reply } : x)));
    setSpoken(spokenAnswer(reply));
    setBusy(false);
  }

  function restart() {
    run.current++;
    // A fresh engine forgets the last topic
    assistant.current = null;
    getAssistant().catch(() => undefined);
    setMessages([]);
    setBusy(false);
    setSpoken("Obrolan dimulai dari awal");
    (isSheet() ? body.current : field.current)?.focus({ preventScroll: true });
    requestAnimationFrame(showStarters);
  }

  const last = messages.at(-1);
  const next = last?.from === "daka" && last.reply ? last.reply.next : null;

  return (
    <section
      ref={panel}
      id="tanya-daka"
      className="chat"
      role="dialog"
      aria-labelledby="tanya-daka-judul"
      data-talking={talking}
      data-lenis-prevent
      onClick={(e) => {
        // A followed link must not stay hidden behind the phone sheet
        const link = e.target instanceof Element ? e.target.closest("a") : null;
        if (link && !link.target && isSheet() && !link.href.startsWith("mailto:")) onClose();
      }}
    >
      <div className="chat-head">
        <div className="chat-title">
          <h2 id="tanya-daka-judul">Tanya Daka</h2>
          <p>Seputar DAKAURI dan isi web ini</p>
        </div>
        <svg className="chat-ridge" viewBox="0 0 404 54" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#087749" d="M0 20C70 2 130 6 200 18S330 34 404 12V54H0Z" />
          <path fill="#4fb56c" d="M0 34C60 18 140 20 210 30S340 42 404 24V54H0Z" />
          <path fill="#f3fbf6" d="M0 46C80 34 140 34 220 42S350 50 404 38V54H0Z" />
        </svg>
        <div className="chat-tools">
          {talking && (
            <button type="button" onClick={restart} aria-label="Mulai dari awal">
              <RotateCcw aria-hidden="true" />
            </button>
          )}
          <button type="button" data-close onClick={onClose} aria-label="Tutup chatbot">
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={body} className="chat-body" tabIndex={-1}>
        {talking ? (
          <div className="chat-log">
            {messages.map((m) =>
              m.from === "visitor" ? <VisitorBubble key={m.id} message={m} /> : <DakaBubble key={m.id} reply={m.reply} />
            )}
            {next && next.length > 0 && <NextQuestions key={last?.id} items={next} onAsk={ask} />}
          </div>
        ) : (
          <div className="chat-start">
            <button type="button" className="starter-main" data-starter onClick={(e) => ask(TOPIC_QUESTIONS.about, e.currentTarget)}>
              <span>
                <strong className="poster-type">Apa itu DAKAURI?</strong>
                <span>Kenali UKM pengabdian masyarakat UPJ</span>
              </span>
              <img src="/3d/desa-small.webp" alt="" width="640" height="551" />
            </button>
            <ul>
              {STARTERS.map((s) => (
                <li key={s.object}>
                  <button type="button" data-starter onClick={(e) => ask(s.question, e.currentTarget)}>
                    <img src={`/3d/mini/${s.object}.webp`} alt="" width="48" height="48" />
                    <span>
                      <strong>{s.title}</strong>
                      <span>{s.note}</span>
                    </span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(draft, null);
        }}
      >
        <label className="sr-only" htmlFor="tanya-daka-isi">
          Pertanyaan
        </label>
        <input
          ref={field}
          id="tanya-daka-isi"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Tulis pertanyaan"
        />
        <button type="submit" aria-label="Kirim" disabled={busy || !draft.trim()}>
          <ArrowUp aria-hidden="true" />
        </button>
      </form>
      <div className="sr-only" role="status">
        {spoken}
      </div>
    </section>
  );
}
