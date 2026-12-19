"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getService, services, site, whatsappLink } from "../lib/site";
import LottiePlayer from "./LottiePlayer";
import {
  answeredPairs,
  buildQuoteMessage,
  formatAnswer,
  preferenceQuestions,
  serviceQuestions,
  type Answers,
  type CustomerDetails,
  type QuoteQuestion,
} from "../lib/quote";

const DRAFT_KEY = "amity-quote-draft-v1";
const STYLE_KEY = "amity-quote-style-v1";

type QuoteStyle = {
  accent: "blue" | "orange" | "purple" | "black";
  cardStyle: "flat" | "depth" | "glass";
  motion: "full" | "calm" | "off";
  background: "paper" | "dark";
};
const DEFAULT_STYLE: QuoteStyle = { accent: "blue", cardStyle: "depth", motion: "full", background: "paper" };
const ACCENTS: { id: QuoteStyle["accent"]; label: string; value: string }[] = [
  { id: "blue", label: "Blue", value: "#0b4fd8" },
  { id: "orange", label: "Orange", value: "#ea580c" },
  { id: "purple", label: "Logo Purple", value: "#6d28d9" },
  { id: "black", label: "Black", value: "#0a0a0a" },
];
const STEP_NAMES = ["Service", "Project details", "Preferences", "Your details", "Review"];

/* Small stroke icons for the progress steps (decorative). */
const STEP_ICONS = [
  "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "M4 7h10M18 7h2M4 12h4M12 12h8M4 17h13M20 17h0M16 5v4M10 10v4M19 15v4",
  "M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z",
  "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5",
  "M5 12.5l4.5 4.5L19 7.5",
];

function StepIcon({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
      <path
        d={STEP_ICONS[index]}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Draft = {
  mainService: string;
  additional: string[];
  answersByService: Record<string, Answers>;
  preferences: Answers;
};

const emptyDetails: CustomerDetails = {
  name: "",
  phone: "",
  email: "",
  company: "",
  country: "",
  contactMethod: "WhatsApp",
  notes: "",
};

function defaultAnswers(questions: QuoteQuestion[]): Answers {
  const out: Answers = {};
  for (const q of questions) {
    if (q.type === "slider") out[q.id] = q.defaultValue ?? q.min ?? 0;
  }
  return out;
}

export default function QuoteConfigurator({ initialService }: { initialService?: string }) {
  const preselected = initialService && getService(initialService) ? initialService : "";
  const [step, setStep] = useState(0);
  const [mainService, setMainService] = useState(preselected);
  const [additional, setAdditional] = useState<string[]>([]);
  const [answersByService, setAnswersByService] = useState<Record<string, Answers>>({});
  const [preferences, setPreferences] = useState<Answers>({});
  const [details, setDetails] = useState<CustomerDetails>(emptyDetails);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [copied, setCopied] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [hoveredService, setHoveredService] = useState<string>("");
  const [shakeCount, setShakeCount] = useState(0);
  const [summaryPulse, setSummaryPulse] = useState(false);
  const [quoteStyle, setQuoteStyle] = useState<QuoteStyle>(DEFAULT_STYLE);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [styleLoaded, setStyleLoaded] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstStepRender = useRef(true);

  const main = mainService ? getService(mainService) : undefined;
  const questions = useMemo(
    () => (mainService ? (serviceQuestions[mainService] ?? []) : []),
    [mainService],
  );
  const answers: Answers = useMemo(
    () => ({ ...defaultAnswers(questions), ...(answersByService[mainService] ?? {}) }),
    [questions, answersByService, mainService],
  );
  const detailPairs = useMemo(() => answeredPairs(questions, answers), [questions, answers]);
  const preferencePairs = useMemo(
    () => answeredPairs(preferenceQuestions, preferences),
    [preferences],
  );
  const additionalNames = additional
    .map((slug) => getService(slug)?.name)
    .filter((n): n is string => Boolean(n));

  /* Restore a saved draft (selections only — never personal details). */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<Draft>;
        if (draft.mainService && getService(draft.mainService) && !preselected) {
          setMainService(draft.mainService);
        }
        if (Array.isArray(draft.additional)) {
          setAdditional(draft.additional.filter((s) => getService(s)));
        }
        if (draft.answersByService) setAnswersByService(draft.answersByService);
        if (draft.preferences) setPreferences(draft.preferences);
        if (draft.mainService || (draft.additional && draft.additional.length > 0)) {
          setDraftRestored(true);
        }
      }
    } catch {
      /* draft is best-effort */
    }
    setDraftLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Restore the visitor's quote-page style customization. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STYLE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<QuoteStyle>;
        setQuoteStyle({
          accent: ACCENTS.some((a) => a.id === saved.accent) ? (saved.accent as QuoteStyle["accent"]) : DEFAULT_STYLE.accent,
          cardStyle: ["flat", "depth", "glass"].includes(saved.cardStyle ?? "") ? (saved.cardStyle as QuoteStyle["cardStyle"]) : DEFAULT_STYLE.cardStyle,
          motion: ["full", "calm", "off"].includes(saved.motion ?? "") ? (saved.motion as QuoteStyle["motion"]) : DEFAULT_STYLE.motion,
          background: saved.background === "dark" ? "dark" : "paper",
        });
      }
    } catch { /* style is best-effort */ }
    setStyleLoaded(true);
  }, []);
  useEffect(() => {
    if (!styleLoaded) return;
    try { localStorage.setItem(STYLE_KEY, JSON.stringify(quoteStyle)); } catch { /* ignore */ }
  }, [styleLoaded, quoteStyle]);

  /* 3D tilt following the pointer; disabled for motion Off / reduced motion. */
  const tiltHandlers = (maxDeg: number) => ({
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (quoteStyle.motion === "off") return;
      if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const deg = quoteStyle.motion === "calm" ? maxDeg / 2.5 : maxDeg;
      el.style.setProperty("--q-rx", `${(-py * deg).toFixed(2)}deg`);
      el.style.setProperty("--q-ry", `${(px * deg).toFixed(2)}deg`);
      el.style.setProperty("--q-mx", `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--q-my", `${((py + 0.5) * 100).toFixed(1)}%`);
      el.classList.add("is-tilting");
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.style.setProperty("--q-rx", "0deg");
      el.style.setProperty("--q-ry", "0deg");
      el.classList.remove("is-tilting");
    },
  });

  /* Persist non-sensitive selections as a draft. */
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      const draft: Draft = { mainService, additional, answersByService, preferences };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* storage unavailable */
    }
  }, [draftLoaded, mainService, additional, answersByService, preferences]);

  /* Move focus to the step heading when the step changes (not on load). */
  useEffect(() => {
    if (firstStepRender.current) {
      firstStepRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: false });
  }, [step]);

  const setAnswer = (id: string, value: Answers[string]) => {
    setAnswersByService((prev) => ({
      ...prev,
      [mainService]: { ...(prev[mainService] ?? {}), [id]: value },
    }));
    setErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const chooseMain = (slug: string) => {
    setMainService(slug);
    setAdditional((prev) => prev.filter((s) => s !== slug));
    setErrors((prev) => ({ ...prev, mainService: "" }));
  };

  const toggleAdditional = (slug: string, checked: boolean) => {
    setAdditional((prev) => (checked ? [...prev, slug] : prev.filter((s) => s !== slug)));
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setMainService("");
    setAdditional([]);
    setAnswersByService({});
    setPreferences({});
    setDetails(emptyDetails);
    setErrors({});
    setDraftRestored(false);
    setStep(0);
  };

  const validateStep = (s: number): boolean => {
    const next: Record<string, string> = {};
    if (s === 0 && !mainService) {
      next.mainService = "Please choose the main service you need.";
    }
    if (s === 1) {
      for (const q of questions) {
        if (!q.required) continue;
        const v = answers[q.id];
        if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
          next[q.id] = "Please answer this so we can quote accurately.";
        }
      }
    }
    if (s === 3) {
      if (!details.name.trim()) next.name = "Please tell us your name.";
      const digits = details.phone.replace(/[^\d]/g, "");
      if (!details.phone.trim()) next.phone = "Please add your phone / WhatsApp number.";
      else if (digits.length < 7) next.phone = "That number looks too short — please check it.";
      if (details.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
        next.email = "That email address doesn't look complete.";
      }
    }
    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(
            `[data-error-for="${firstKey}"] input, [data-error-for="${firstKey}"] textarea, #field-${firstKey}`,
          )
          ?.focus();
      });
      return false;
    }
    return true;
  };

  const goTo = (s: number) => {
    setDirection(s >= step ? "next" : "prev");
    setStep(Math.max(0, Math.min(s, STEP_NAMES.length - 1)));
  };
  const goNext = () => {
    if (validateStep(step)) goTo(step + 1);
    else setShakeCount((c) => c + 1);
  };
  const goBack = () => goTo(step - 1);
  const editStep = (s: number) => goTo(s);

  /* Pulse the live summary whenever its contents change. */
  const summarySignature = JSON.stringify({ mainService, additional, detailPairs, preferencePairs });
  const firstSummary = useRef(true);
  useEffect(() => {
    if (firstSummary.current) {
      firstSummary.current = false;
      return;
    }
    setSummaryPulse(true);
    const t = setTimeout(() => setSummaryPulse(false), 650);
    return () => clearTimeout(t);
  }, [summarySignature]);

  const message = main
    ? buildQuoteMessage({
        mainServiceName: main.name,
        additionalServiceNames: additionalNames,
        detailPairs,
        preferencePairs,
        details,
      })
    : "";
  const waHref = whatsappLink(message);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const renderQuestion = (
    q: QuoteQuestion,
    value: Answers[string] | undefined,
    onChange: (v: Answers[string]) => void,
    namePrefix: string,
  ) => {
    const error = errors[q.id];
    const describedBy =
      [q.help ? `${namePrefix}-${q.id}-help` : "", error ? `${namePrefix}-${q.id}-error` : ""]
        .filter(Boolean)
        .join(" ") || undefined;
    const segmented =
      q.type === "single" && q.options !== undefined && q.options.length <= 3;
    const selectedIndex = segmented && q.options ? q.options.indexOf(value as string) : -1;
    return (
      <fieldset
        key={`${q.id}-${error ? shakeCount : 0}`}
        className={`quote-q${error ? " has-error" : ""}`}
        data-error-for={q.id}
        aria-describedby={describedBy}
      >
        <legend>
          {q.label}
          {q.required && (
            <span className="quote-required" aria-hidden="true">
              {" *"}
            </span>
          )}
        </legend>
        {q.help && (
          <p className="quote-help" id={`${namePrefix}-${q.id}-help`}>
            {q.help}
          </p>
        )}
        {(q.type === "single" || q.type === "multi") && (
          <div className={segmented ? "quote-segmented" : "quote-chips"}>
            {segmented && selectedIndex >= 0 && q.options && (
              <span
                className="quote-segmented-thumb"
                aria-hidden="true"
                style={{
                  width: `${100 / q.options.length}%`,
                  transform: `translateX(${selectedIndex * 100}%)`,
                }}
              />
            )}
            {q.options?.map((opt) => {
              const checked =
                q.type === "single" ? value === opt : Array.isArray(value) && value.includes(opt);
              return (
                <label key={opt} className={`quote-chip${checked ? " selected" : ""}`}>
                  <input
                    type={q.type === "single" ? "radio" : "checkbox"}
                    name={`${namePrefix}-${q.id}`}
                    value={opt}
                    checked={checked}
                    aria-invalid={error ? true : undefined}
                    onChange={(e) => {
                      if (q.type === "single") onChange(opt);
                      else {
                        const cur = Array.isArray(value) ? value : [];
                        onChange(e.target.checked ? [...cur, opt] : cur.filter((v) => v !== opt));
                      }
                    }}
                  />
                  <span className="quote-chip-label">
                    <span className="quote-chip-tick" aria-hidden="true">
                      ✓
                    </span>
                    {opt}
                  </span>
                </label>
              );
            })}
          </div>
        )}
        {q.type === "slider" && (
          <div className="quote-slider">
            {(() => {
              const v = typeof value === "number" ? value : (q.defaultValue ?? q.min ?? 0);
              const min = q.min ?? 0;
              const max = q.max ?? 100;
              const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
              return (
                <>
                  <div className="quote-slider-track">
                    <span
                      className="quote-slider-bubble"
                      aria-hidden="true"
                      style={{ left: `calc(${pct}% + ${11 - pct * 0.22}px)` }}
                    >
                      {formatAnswer(q, v)}
                    </span>
                    <input
                      type="range"
                      id={`${namePrefix}-${q.id}`}
                      aria-label={q.label}
                      min={q.min}
                      max={q.max}
                      step={q.step ?? 1}
                      value={v}
                      style={{
                        background: `linear-gradient(92deg,var(--q-accent),var(--q-accent)) 0/${pct}% 100% no-repeat, var(--ghost-bg-hover)`,
                      }}
                      onChange={(e) => onChange(Number(e.target.value))}
                    />
                    <span className="quote-slider-min" aria-hidden="true">
                      {formatAnswer(q, min)}
                    </span>
                    <span className="quote-slider-max" aria-hidden="true">
                      {formatAnswer(q, max)}
                    </span>
                  </div>
                  <output htmlFor={`${namePrefix}-${q.id}`} aria-live="off">
                    {formatAnswer(q, v)}
                  </output>
                </>
              );
            })()}
          </div>
        )}
        {q.type === "text" && (
          <input
            type="text"
            className="quote-input"
            id={`field-${q.id}`}
            value={typeof value === "string" ? value : ""}
            placeholder={q.placeholder}
            aria-invalid={error ? true : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
        {q.type === "textarea" && (
          <textarea
            className="quote-input"
            id={`field-${q.id}`}
            rows={4}
            value={typeof value === "string" ? value : ""}
            placeholder={q.placeholder}
            aria-invalid={error ? true : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
        {error && (
          <p className="quote-error" id={`${namePrefix}-${q.id}-error`} role="alert">
            {error}
          </p>
        )}
      </fieldset>
    );
  };

  const summaryBody = (
    <>
      <p className="quote-summary-label">Quote requested — price to be confirmed</p>
      {!main && (
        <p className="quote-summary-empty">
          Choose a service and your selections will appear here.
        </p>
      )}
      {main && (
        <dl className="quote-summary-list">
          <div>
            <dt>Main service</dt>
            <dd>{main.name}</dd>
          </div>
          {additionalNames.length > 0 && (
            <div>
              <dt>Additional services</dt>
              <dd>{additionalNames.join(", ")}</dd>
            </div>
          )}
          {detailPairs.map((p) => (
            <div key={p.label}>
              <dt>{p.label}</dt>
              <dd>{p.value}</dd>
            </div>
          ))}
          {preferencePairs.map((p) => (
            <div key={p.label}>
              <dt>{p.label}</dt>
              <dd>{p.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="quote-summary-note">
        No total is shown here — Amity Node confirms the price and timeline after reviewing your
        request. Nothing is sent until you press send in WhatsApp.
      </p>
      {(mainService || additional.length > 0) && (
        <button type="button" className="quote-clear" onClick={clearDraft}>
          Clear draft and start over
        </button>
      )}
    </>
  );

  const customizeGroup = <K extends keyof QuoteStyle>(
    label: string,
    key: K,
    options: { value: QuoteStyle[K]; label: string }[],
  ) => (
    <div className="quote-custom-group" role="group" aria-label={label}>
      <span className="quote-custom-label">{label}</span>
      <div className="quote-custom-options">
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            className={`quote-custom-btn${quoteStyle[key] === o.value ? " active" : ""}`}
            aria-pressed={quoteStyle[key] === o.value}
            onClick={() => setQuoteStyle((prev) => ({ ...prev, [key]: o.value }))}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="quote-layout"
      data-q-accent={quoteStyle.accent}
      data-q-card={quoteStyle.cardStyle}
      data-q-motion={quoteStyle.motion}
      data-q-bg={quoteStyle.background}
      style={{ "--q-accent": (ACCENTS.find((a) => a.id === quoteStyle.accent) ?? ACCENTS[0]).value } as React.CSSProperties}
    >
      <div className="quote-depth-bg" aria-hidden="true">
        <span className="quote-depth-grid" />
        <span className="quote-depth-ring ring-a" />
        <span className="quote-depth-ring ring-b" />
        <span className="quote-depth-node node-a" />
        <span className="quote-depth-node node-b" />
        <span className="quote-depth-node node-c" />
      </div>
      <svg className="quote-wires" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-40 140 C 260 60, 420 300, 700 210 S 1120 120, 1260 220" />
        <path d="M-40 520 C 300 420, 480 660, 780 540 S 1120 460, 1260 560" />
        <path d="M180 -40 C 260 240, 140 480, 300 840" />
        <path d="M980 -40 C 900 260, 1060 520, 940 840" />
        <circle cx="700" cy="210" r="5" />
        <circle cx="300" cy="520" r="5" />
        <circle cx="980" cy="300" r="5" />
        <circle cx="180" cy="300" r="5" />
      </svg>
      <p className="quote-sr-live" role="status" aria-live="polite">
        Step {step + 1} of {STEP_NAMES.length}: {STEP_NAMES[step]}
      </p>
      <div className="quote-main">
        <div className="quote-toolbar">
          <span className="quote-toolbar-hint" aria-hidden="true">
            <span className="quote-toolbar-dot" /> Interactive configurator
          </span>
          <button
            type="button"
            className="quote-customize-toggle"
            aria-expanded={customizeOpen}
            aria-controls="quote-customize-panel"
            onClick={() => setCustomizeOpen((v) => !v)}
          >
            <span aria-hidden="true">✦</span> Customize
          </button>
        </div>
        {customizeOpen && (
          <div className="quote-customize" id="quote-customize-panel">
            <div className="quote-custom-group" role="group" aria-label="Accent colour">
              <span className="quote-custom-label">Accent colour</span>
              <div className="quote-custom-options">
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`quote-custom-btn quote-swatch${quoteStyle.accent === a.id ? " active" : ""}`}
                    aria-pressed={quoteStyle.accent === a.id}
                    onClick={() => setQuoteStyle((prev) => ({ ...prev, accent: a.id }))}
                  >
                    <span className="quote-swatch-dot" style={{ background: a.value }} aria-hidden="true" />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            {customizeGroup("Card style", "cardStyle", [
              { value: "flat", label: "Flat" },
              { value: "depth", label: "3D Depth" },
              { value: "glass", label: "Glass" },
            ])}
            {customizeGroup("Motion", "motion", [
              { value: "full", label: "Full" },
              { value: "calm", label: "Calm" },
              { value: "off", label: "Off" },
            ])}
            {customizeGroup("Background", "background", [
              { value: "paper", label: "White" },
              { value: "dark", label: "Dark" },
            ])}
            <button
              type="button"
              className="quote-custom-reset"
              onClick={() => setQuoteStyle(DEFAULT_STYLE)}
            >
              Reset style
            </button>
          </div>
        )}
        <ol className="quote-progress" aria-label="Quote progress">
          {STEP_NAMES.map((name, i) => (
            <li
              key={name}
              className={i === step ? "current" : i < step ? "done" : ""}
              aria-current={i === step ? "step" : undefined}
            >
              <span className="quote-progress-dot" aria-hidden="true">
                {i < step ? (
                  <span className="quote-progress-tick">✓</span>
                ) : (
                  <StepIcon index={i} />
                )}
              </span>
              <span className="quote-progress-name">{name}</span>
            </li>
          ))}
        </ol>
        <div
          className="quote-progress-bar"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEP_NAMES.length}
          aria-valuenow={step + 1}
          aria-label={`Step ${step + 1} of ${STEP_NAMES.length}: ${STEP_NAMES[step]}`}
        >
          <span style={{ width: `${((step + 1) / STEP_NAMES.length) * 100}%` }} />
          <span
            className="quote-progress-node"
            aria-hidden="true"
            style={{ left: `${((step + 1) / STEP_NAMES.length) * 100}%` }}
          />
          {STEP_NAMES.map((name, i) => (
            <span
              key={name}
              className={`quote-progress-seg${i <= step ? " lit" : ""}`}
              aria-hidden="true"
              style={{ left: `${((i + 1) / STEP_NAMES.length) * 100}%` }}
            />
          ))}
        </div>

        {draftRestored && step === 0 && (
          <p className="quote-draft-note" role="status">
            We restored your saved selections from this device.{" "}
            <button type="button" className="quote-clear inline" onClick={clearDraft}>
              Clear draft
            </button>
          </p>
        )}

        <div key={step} className={`quote-step-panel dir-${direction}`}>
        {step === 0 && (
          <section aria-labelledby="quote-step-heading">
            <h2 id="quote-step-heading" ref={headingRef} tabIndex={-1} className="quote-step-title">
              What do you need?
            </h2>
            <p className="quote-step-lead">
              Choose one main service. You can add extra services below — we&apos;ll ask a few
              questions about the main one next.
            </p>
            <fieldset key={`main-${errors.mainService ? shakeCount : 0}`} className={`quote-q${errors.mainService ? " has-error" : ""}`} data-error-for="mainService">
              <legend>
                Main service{" "}
                <span className="quote-required" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="quote-service-grid">
                {services.map((s) => {
                  const selected = mainService === s.slug;
                  return (
                    <label
                      key={s.slug}
                      className={`quote-service${selected ? " selected" : ""}`}
                      {...tiltHandlers(10)}
                      onMouseEnter={() => setHoveredService(s.slug)}
                      onMouseLeave={(e) => {
                        setHoveredService("");
                        tiltHandlers(10).onPointerLeave(e as unknown as React.PointerEvent<HTMLElement>);
                      }}
                      onFocus={() => setHoveredService(s.slug)}
                      onBlur={() => setHoveredService("")}
                    >
                      <input
                        type="radio"
                        name="main-service"
                        value={s.slug}
                        checked={selected}
                        aria-invalid={errors.mainService ? true : undefined}
                        onChange={() => chooseMain(s.slug)}
                      />
                      <span className="quote-service-photo quote-cutout" aria-hidden="true"><span className="cutout-orbit-ring" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.cutout} alt="" loading="lazy" />
                        <span className="quote-service-shine" />
                      </span>
                      <span className="quote-service-text">
                        <span className="quote-service-name">{s.name}</span>
                        <span className="quote-service-short">{s.short}</span>
                      </span>
                      {selected && (
                        <span className="quote-check" aria-hidden="true">
                          ✓
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
              {errors.mainService && (
                <p className="quote-error" role="alert">
                  {errors.mainService}
                </p>
              )}
            </fieldset>
            <fieldset className="quote-q">
              <legend>Additional services (optional)</legend>
              <p className="quote-help">
                Anything else you&apos;d like included in the same quote?
              </p>
              <div className="quote-chips">
                {services
                  .filter((s) => s.slug !== mainService)
                  .map((s) => {
                    const checked = additional.includes(s.slug);
                    return (
                      <label key={s.slug} className={`quote-chip${checked ? " selected" : ""}`}>
                        <input
                          type="checkbox"
                          name="additional-services"
                          value={s.slug}
                          checked={checked}
                          onChange={(e) => toggleAdditional(s.slug, e.target.checked)}
                        />
                        <span className="quote-chip-label">
                          <span className="quote-chip-tick" aria-hidden="true">✓</span>
                          {s.name}
                        </span>
                      </label>
                    );
                  })}
              </div>
            </fieldset>
          </section>
        )}

        {step === 1 && main && (
          <section aria-labelledby="quote-step-heading">
            <h2 id="quote-step-heading" ref={headingRef} tabIndex={-1} className="quote-step-title">
              About your {main.name.toLowerCase()} project
            </h2>
            <p className="quote-step-lead">
              A few questions specific to {main.name} so the quote fits your actual requirements.
              Only the marked questions are required.
            </p>
            {questions.map((q) => renderQuestion(q, answers[q.id], (v) => setAnswer(q.id, v), "q"))}
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="quote-step-heading">
            <h2 id="quote-step-heading" ref={headingRef} tabIndex={-1} className="quote-step-title">
              Your preferences
            </h2>
            <p className="quote-step-lead">
              These help us shape the quote around you. Budget and timeframe are your preferences,
              not a price or a delivery promise — both are confirmed after review.
            </p>
            {preferenceQuestions.map((q) =>
              renderQuestion(
                q,
                preferences[q.id],
                (v) => {
                  setPreferences((prev) => ({ ...prev, [q.id]: v }));
                  setErrors((prev) => ({ ...prev, [q.id]: "" }));
                },
                "pref",
              ),
            )}
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="quote-step-heading">
            <h2 id="quote-step-heading" ref={headingRef} tabIndex={-1} className="quote-step-title">
              Your details
            </h2>
            <p className="quote-step-lead">
              So we know who the quote is for and how to reach you. Your details are only included
              in the WhatsApp message you send — they are not saved on this device.
            </p>
            <div className="quote-fields">
              <div className="quote-field">
                <label htmlFor="field-name">
                  Your name{" "}
                  <span className="quote-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="field-name"
                  className="quote-input"
                  type="text"
                  autoComplete="name"
                  value={details.name}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "error-name" : undefined}
                  onChange={(e) => {
                    setDetails({ ...details, name: e.target.value });
                    setErrors((p) => ({ ...p, name: "" }));
                  }}
                />
                {errors.name && (
                  <p className="quote-error" id="error-name" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="quote-field">
                <label htmlFor="field-phone">
                  Phone / WhatsApp{" "}
                  <span className="quote-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="field-phone"
                  className="quote-input"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+968 …"
                  value={details.phone}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? "error-phone" : undefined}
                  onChange={(e) => {
                    setDetails({ ...details, phone: e.target.value });
                    setErrors((p) => ({ ...p, phone: "" }));
                  }}
                />
                {errors.phone && (
                  <p className="quote-error" id="error-phone" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
              <div className="quote-field">
                <label htmlFor="field-email">Email (optional)</label>
                <input
                  id="field-email"
                  className="quote-input"
                  type="email"
                  autoComplete="email"
                  value={details.email}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "error-email" : undefined}
                  onChange={(e) => {
                    setDetails({ ...details, email: e.target.value });
                    setErrors((p) => ({ ...p, email: "" }));
                  }}
                />
                {errors.email && (
                  <p className="quote-error" id="error-email" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="quote-field">
                <label htmlFor="field-company">Company (optional)</label>
                <input
                  id="field-company"
                  className="quote-input"
                  type="text"
                  autoComplete="organization"
                  value={details.company}
                  onChange={(e) => setDetails({ ...details, company: e.target.value })}
                />
              </div>
              <div className="quote-field">
                <label htmlFor="field-country">Country</label>
                <input
                  id="field-country"
                  className="quote-input"
                  type="text"
                  autoComplete="country-name"
                  placeholder="e.g. Oman"
                  value={details.country}
                  onChange={(e) => setDetails({ ...details, country: e.target.value })}
                />
              </div>
              <fieldset className="quote-q quote-field-wide">
                <legend>Preferred contact method</legend>
                <div className="quote-segmented">
                  <span
                    className="quote-segmented-thumb"
                    aria-hidden="true"
                    style={{
                      width: "33.333%",
                      transform: `translateX(${["WhatsApp", "Phone call", "Email"].indexOf(details.contactMethod) * 100}%)`,
                    }}
                  />
                  {["WhatsApp", "Phone call", "Email"].map((opt) => (
                    <label
                      key={opt}
                      className={`quote-chip${details.contactMethod === opt ? " selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="contact-method"
                        value={opt}
                        checked={details.contactMethod === opt}
                        onChange={() => setDetails({ ...details, contactMethod: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="quote-field quote-field-wide">
                <label htmlFor="field-notes">Project description / notes</label>
                <textarea
                  id="field-notes"
                  className="quote-input"
                  rows={4}
                  placeholder="Anything else we should know about your project…"
                  value={details.notes}
                  onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                />
              </div>
            </div>
          </section>
        )}

        {step === 4 && main && (
          <section aria-labelledby="quote-step-heading">
            <h2 id="quote-step-heading" ref={headingRef} tabIndex={-1} className="quote-step-title">
              Review your request
            </h2>
            <p className="quote-step-lead">
              Check everything below, then send it to us on WhatsApp.{" "}
              <strong>Quote requested — price to be confirmed</strong> after we review your
              requirements.
            </p>
            <div className="quote-celebrate" aria-hidden="true">
              <LottiePlayer src="/lottie/shield-check.json" className="quote-celebrate-anim" />
              <span>Almost there — one tap sends it to us.</span>
            </div>

            <div className="quote-review-block" style={{ animationDelay: "0.00s" }}>
              <div className="quote-review-head">
                <h3>Service</h3>
                <button type="button" className="quote-edit" onClick={() => editStep(0)}>
                  Edit
                </button>
              </div>
              <dl className="quote-summary-list">
                <div>
                  <dt>Main service</dt>
                  <dd>{main.name}</dd>
                </div>
                {additionalNames.length > 0 && (
                  <div>
                    <dt>Additional services</dt>
                    <dd>{additionalNames.join(", ")}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="quote-review-block" style={{ animationDelay: "0.09s" }}>
              <div className="quote-review-head">
                <h3>Project details</h3>
                <button type="button" className="quote-edit" onClick={() => editStep(1)}>
                  Edit
                </button>
              </div>
              {detailPairs.length > 0 ? (
                <dl className="quote-summary-list">
                  {detailPairs.map((p) => (
                    <div key={p.label}>
                      <dt>{p.label}</dt>
                      <dd>{p.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="quote-summary-empty">No project details added.</p>
              )}
            </div>

            <div className="quote-review-block" style={{ animationDelay: "0.18s" }}>
              <div className="quote-review-head">
                <h3>Preferences</h3>
                <button type="button" className="quote-edit" onClick={() => editStep(2)}>
                  Edit
                </button>
              </div>
              {preferencePairs.length > 0 ? (
                <dl className="quote-summary-list">
                  {preferencePairs.map((p) => (
                    <div key={p.label}>
                      <dt>{p.label}</dt>
                      <dd>{p.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="quote-summary-empty">No preferences selected.</p>
              )}
            </div>

            <div className="quote-review-block" style={{ animationDelay: "0.27s" }}>
              <div className="quote-review-head">
                <h3>Your details</h3>
                <button type="button" className="quote-edit" onClick={() => editStep(3)}>
                  Edit
                </button>
              </div>
              <dl className="quote-summary-list">
                <div>
                  <dt>Name</dt>
                  <dd>{details.name}</dd>
                </div>
                <div>
                  <dt>Phone / WhatsApp</dt>
                  <dd>{details.phone}</dd>
                </div>
                {details.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>{details.email}</dd>
                  </div>
                )}
                {details.company && (
                  <div>
                    <dt>Company</dt>
                    <dd>{details.company}</dd>
                  </div>
                )}
                {details.country && (
                  <div>
                    <dt>Country</dt>
                    <dd>{details.country}</dd>
                  </div>
                )}
                <div>
                  <dt>Preferred contact</dt>
                  <dd>{details.contactMethod}</dd>
                </div>
                {details.notes && (
                  <div>
                    <dt>Notes</dt>
                    <dd>{details.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="quote-send">
              <p>
                Tapping the button opens WhatsApp ({site.whatsappDisplay}) with your request
                pre-filled. <strong>Press send in WhatsApp to complete your request</strong> —
                nothing is sent until you do.
              </p>
              <div className="quote-send-actions">
                <a className="btn quote-wa-btn" href={waHref} target="_blank" rel="noreferrer">
                  Send request on WhatsApp
                </a>
                <button type="button" className="btn btn-ghost" onClick={copySummary}>
                  {copied ? "Copied ✓" : "Copy summary"}
                </button>
              </div>
            </div>
          </section>
        )}

        </div>

        <div className="quote-nav">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={goBack}>
              ← Back
            </button>
          ) : (
            <span />
          )}
          {step < STEP_NAMES.length - 1 && (
            <button type="button" className="btn btn-primary" onClick={goNext}>
              {step === 3 ? "Review request →" : "Continue →"}
            </button>
          )}
        </div>
        <p className="quote-alt">
          Prefer to just chat?{" "}
          <a
            href={whatsappLink("Hello Amity Node, I have an enquiry.")}
            target="_blank"
            rel="noreferrer"
          >
            Message us on WhatsApp ({site.whatsappDisplay})
          </a>
          .
        </p>
      </div>

      <aside className={`quote-summary${summaryPulse ? " pulse" : ""}`} aria-label="Your quote summary" {...tiltHandlers(5)}>
        <button
          type="button"
          className="quote-summary-toggle"
          aria-expanded={summaryOpen}
          aria-controls="quote-summary-body"
          onClick={() => setSummaryOpen((v) => !v)}
        >
          Your summary{main ? `: ${main.name}` : ""}{" "}
          <span aria-hidden="true">{summaryOpen ? "▾" : "▸"}</span>
        </button>
        <div id="quote-summary-body" className={`quote-summary-body${summaryOpen ? " open" : ""}`}>
          {summaryBody}
        </div>
      </aside>
    </div>
  );
}
