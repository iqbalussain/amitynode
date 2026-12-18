"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import LottiePlayer from "./LottiePlayer";
import { getService, whatsappLink } from "../lib/site";
import {
  chooserQuestions,
  getGuidePath,
  hostingChooser,
  routeFreeText,
  startChips,
} from "../lib/guide";

/**
 * Amity Guide — local rule-based guided assistant (no paid API, no keys).
 * Flow data lives in lib/guide.ts; this component is only the engine + UI,
 * so a future AI provider could replace the engine behind the same panel.
 */

type Msg = { id: number; from: "guide" | "user"; text: string };
type Answer = { question: string; answer: string };
type Stage = "start" | "hosting" | "chooser" | "service" | "done";

const GREETING =
  "Hello! I'm Amity Guide — a guided assistant (scripted, not a human or live AI). I'll ask a few quick questions to point you to the right service. What do you need help with?";

const COMPARE: { label: string; text: string }[] = [
  {
    label: "Website vs web app?",
    text: "A website presents your business and brings enquiries. A web app is a working system people log into — bookings, dashboards, portals. Many businesses start with a website and add a web app later.",
  },
  {
    label: "Hosting vs VPS?",
    text: "Hosting is the simple home for a website + email, managed for you. A VPS/cloud server is your own machine with full control, for apps and multiple sites. If you just need a website online, hosting is enough.",
  },
];

export default function AmityGuide() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState<Stage>("start");
  const [slug, setSlug] = useState<string | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [chooserIndex, setChooserIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [input, setInput] = useState("");
  const [started, setStarted] = useState(false);

  const idRef = useRef(0);
  const genRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedRef.current ? "auto" : "smooth" });
  }, [messages, typing, stage]);

  const push = useCallback((from: Msg["from"], text: string) => {
    idRef.current += 1;
    const id = idRef.current;
    setMessages((m) => [...m, { id, from, text }]);
  }, []);

  /** Show typing indicator, then deliver guide messages one by one. */
  const botSay = useCallback(
    async (texts: string[], gen: number) => {
      for (const text of texts) {
        if (gen !== genRef.current) return;
        setTyping(true);
        await new Promise((r) => setTimeout(r, reducedRef.current ? 60 : 620));
        if (gen !== genRef.current) return;
        setTyping(false);
        push("guide", text);
        await new Promise((r) => setTimeout(r, reducedRef.current ? 20 : 180));
      }
    },
    [push],
  );

  const reset = useCallback(() => {
    genRef.current += 1;
    const gen = genRef.current;
    setMessages([]);
    setStage("start");
    setSlug(null);
    setQIndex(0);
    setChooserIndex(0);
    setAnswers([]);
    setInput("");
    void botSay([GREETING], gen);
  }, [botSay]);

  const openPanel = () => {
    setOpen(true);
    if (!started) {
      setStarted(true);
      reset();
    }
    window.setTimeout(() => closeRef.current?.focus(), 60);
  };

  const closePanel = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  const startPath = useCallback(
    (serviceSlug: string, preface?: string) => {
      const path = getGuidePath(serviceSlug);
      const service = getService(serviceSlug);
      if (!path || !service) return;
      const gen = genRef.current;
      setSlug(serviceSlug);
      setAnswers([]);
      setQIndex(0);
      setStage("service");
      const texts = [
        ...(preface ? [preface] : []),
        path.intro,
        path.questions[0].prompt,
      ];
      void botSay(texts, gen);
    },
    [botSay],
  );

  const finish = useCallback(
    (serviceSlug: string, finalAnswers: Answer[]) => {
      const service = getService(serviceSlug);
      if (!service) return;
      setStage("done");
      const lines = finalAnswers.map((a) => `• ${a.question} ${a.answer}`).join("\n");
      void botSay(
        [
          `Here's what I noted for ${service.name}:\n${lines}`,
          "Next step is yours: continue to the quote form (it will be pre-filled with this service), send this summary to us on WhatsApp, or read more about the service. Price is confirmed after we review your requirements — no obligation.",
        ],
        genRef.current,
      );
    },
    [botSay],
  );

  const answerServiceQuestion = (answer: string) => {
    if (!slug) return;
    const path = getGuidePath(slug);
    if (!path) return;
    const q = path.questions[qIndex];
    push("user", answer);
    const nextAnswers = [...answers, { question: q.prompt, answer }];
    setAnswers(nextAnswers);
    if (qIndex + 1 < path.questions.length) {
      setQIndex(qIndex + 1);
      void botSay([path.questions[qIndex + 1].prompt], genRef.current);
    } else {
      finish(slug, nextAnswers);
    }
  };

  const chooseStart = (label: string, chipSlug: string | null) => {
    push("user", label);
    if (chipSlug) {
      startPath(chipSlug);
    } else if (label.startsWith("Hosting")) {
      setStage("hosting");
      void botSay([hostingChooser.prompt], genRef.current);
    } else {
      setStage("chooser");
      setChooserIndex(0);
      void botSay(
        ["No problem — two quick questions and I'll point you the right way.", chooserQuestions[0].prompt],
        genRef.current,
      );
    }
  };

  const chooseHosting = (label: string, optionSlug: string) => {
    push("user", label);
    startPath(optionSlug);
  };

  const chooseChooser = (label: string, optionSlug: string) => {
    push("user", label);
    if (chooserIndex + 1 < chooserQuestions.length) {
      setChooserIndex(chooserIndex + 1);
      void botSay([chooserQuestions[chooserIndex + 1].prompt], genRef.current);
    } else {
      const service = getService(optionSlug);
      startPath(
        optionSlug,
        `Based on that, ${service?.name ?? "this service"} sounds like the right fit. A few more details and you're ready for a quote.`,
      );
    }
  };

  const chooseCompare = (item: (typeof COMPARE)[number]) => {
    push("user", item.label);
    void botSay([item.text, "So — what would you like help with?"], genRef.current);
  };

  const submitText = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || typing) return;
    setInput("");
    if (stage === "service") {
      answerServiceQuestion(text);
      return;
    }
    push("user", text);
    if (stage === "done") {
      void botSay(
        ["Thanks — the fastest way to continue is the quote form or WhatsApp buttons below, and a human will reply there."],
        genRef.current,
      );
      return;
    }
    const routed = routeFreeText(text);
    if (routed) {
      const service = getService(routed);
      startPath(routed, `That sounds like ${service?.name}. Let me ask a few quick questions.`);
    } else {
      setStage("chooser");
      setChooserIndex(0);
      void botSay(
        ["Thanks — let me narrow it down with two quick questions.", chooserQuestions[0].prompt],
        genRef.current,
      );
    }
  };

  const service = slug ? getService(slug) : undefined;
  const path = slug ? getGuidePath(slug) : undefined;
  const whatsappSummary =
    service &&
    whatsappLink(
      `Hello Amity Node, I used Amity Guide on your website.\nService: ${service.name}\n${answers
        .map((a) => `- ${a.question} ${a.answer}`)
        .join("\n")}\nPlease share a quote. (Price to be confirmed after review.)`,
    );

  const chips: { label: string; onClick: () => void }[] =
    stage === "start"
      ? startChips.map((c) => ({ label: c.label, onClick: () => chooseStart(c.label, c.slug) }))
      : stage === "hosting"
        ? hostingChooser.options.map((o) => ({ label: o.label, onClick: () => chooseHosting(o.label, o.slug) }))
        : stage === "chooser"
          ? chooserQuestions[chooserIndex].options.map((o) => ({
              label: o.label,
              onClick: () => chooseChooser(o.label, o.slug),
            }))
          : stage === "service" && path
            ? path.questions[qIndex].options.map((o) => ({ label: o, onClick: () => answerServiceQuestion(o) }))
            : [];

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={`guide-launcher${open ? " is-open" : ""}`}
        onClick={() => (open ? closePanel() : openPanel())}
        aria-expanded={open}
        aria-controls="amity-guide-panel"
        aria-label={open ? "Close Amity Guide" : "Open Amity Guide, guided assistant"}
      >
        <span className="guide-launcher-lottie">
          <LottiePlayer src="/lottie/connected-nodes.json" playing={!open} />
        </span>
        <span className="guide-launcher-text">Amity Guide</span>
      </button>

      {open && (
        <section
          id="amity-guide-panel"
          className="guide-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Amity Guide, guided assistant"
        >
          <header className="guide-head">
            <span className="guide-head-lottie">
              <LottiePlayer src="/lottie/connected-nodes.json" />
            </span>
            <div className="guide-head-text">
              <strong>Amity Guide</strong>
              <span>Guided assistant · scripted, not a human</span>
            </div>
            <button type="button" className="guide-icon-btn" onClick={reset} aria-label="Restart conversation">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
            <button
              ref={closeRef}
              type="button"
              className="guide-icon-btn"
              onClick={closePanel}
              aria-label="Close Amity Guide"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </header>

          <div className="guide-messages" ref={scrollRef} role="log" aria-live="polite" aria-label="Conversation">
            {messages.map((m) => (
              <div key={m.id} className={`guide-bubble ${m.from}`}>
                {m.text.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < m.text.split("\n").length - 1 && <br />}
                  </span>
                ))}
              </div>
            ))}
            {typing && (
              <div className="guide-bubble guide guide-typing" aria-label="Amity Guide is typing">
                <span />
                <span />
                <span />
              </div>
            )}

            {!typing && chips.length > 0 && (
              <div className="guide-chips">
                {chips.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    className="guide-chip"
                    style={{ animationDelay: `${i * 60}ms` }}
                    onClick={c.onClick}
                  >
                    {c.label}
                  </button>
                ))}
                {stage === "start" &&
                  COMPARE.map((item, i) => (
                    <button
                      key={item.label}
                      type="button"
                      className="guide-chip compare"
                      style={{ animationDelay: `${(chips.length + i) * 60}ms` }}
                      onClick={() => chooseCompare(item)}
                    >
                      {item.label}
                    </button>
                  ))}
              </div>
            )}

            {!typing && stage === "done" && service && whatsappSummary && (
              <div className="guide-actions">
                <Link className="guide-action primary" href={`/quote?service=${service.slug}`}>
                  Continue to quote form
                </Link>
                <a className="guide-action whatsapp" href={whatsappSummary} target="_blank" rel="noreferrer">
                  Send summary on WhatsApp
                </a>
                <Link className="guide-action ghost" href={`/services/${service.slug}`}>
                  View {service.name} page
                </Link>
                <button type="button" className="guide-action ghost" onClick={reset}>
                  Start again
                </button>
              </div>
            )}
          </div>

          <form className="guide-input-row" onSubmit={submitText}>
            <label className="guide-sr" htmlFor="guide-input">
              Type your answer
            </label>
            <input
              id="guide-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                stage === "service" && path?.questions[qIndex]?.allowText
                  ? "Type your answer, or tap an option…"
                  : "Type here, or tap an option above…"
              }
              autoComplete="off"
              maxLength={300}
            />
            <button type="submit" className="guide-send" disabled={!input.trim() || typing} aria-label="Send message">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3.4 20.4 21.8 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z" />
              </svg>
            </button>
          </form>
          <p className="guide-foot">Guided assistant — answers stay on this page until you send them.</p>
        </section>
      )}
    </>
  );
}
