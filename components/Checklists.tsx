"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { checklists, type Checklist } from "../lib/checklists";
import { site, whatsappLink } from "../lib/site";

const STORAGE_KEY = "amity-checklists-v1";

type Ticked = Record<string, string[]>;

function ChecklistCard({ checklist, ticked, onToggle, onReset }: {
  checklist: Checklist;
  ticked: string[];
  onToggle: (itemId: string, checked: boolean) => void;
  onReset: () => void;
}) {
  const total = checklist.items.length;
  const done = checklist.items.filter((i) => ticked.includes(i.id));
  const missing = checklist.items.filter((i) => !ticked.includes(i.id));
  const percent = Math.round((done.length / total) * 100);

  const message =
    missing.length === 0
      ? `Hi Amity Node, I used your ${checklist.title} checklist. I have ${done.length}/${total} — everything ticked. Please advise on keeping it that way.`
      : `Hi Amity Node, I used your ${checklist.title} checklist. I have ${done.length}/${total}. I'm missing: ${missing
          .map((i) => i.title)
          .join("; ")}. Please advise.`;

  const groups = [...new Set(checklist.items.map((i) => i.group))];

  return (
    <article className="checklist" id={checklist.id} aria-labelledby={`${checklist.id}-title`}>
      <header className="checklist-head">
        <div>
          <h2 id={`${checklist.id}-title`}>{checklist.title}</h2>
          <p>{checklist.intro}</p>
        </div>
        <div className="checklist-score" aria-live="polite">
          <strong>{percent}%</strong>
          <span>
            {done.length} of {total} in place
          </span>
        </div>
      </header>

      <div
        className="checklist-progress"
        role="progressbar"
        aria-label={`${checklist.title} progress`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${percent}%` }} />
      </div>

      {groups.map((group) => (
        <fieldset key={group} className="checklist-group">
          <legend>{group}</legend>
          {checklist.items
            .filter((i) => i.group === group)
            .map((item) => {
              const checked = ticked.includes(item.id);
              const inputId = `${checklist.id}-${item.id}`;
              return (
                <label key={item.id} htmlFor={inputId} className={`check-item${checked ? " done" : ""}`}>
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onToggle(item.id, e.target.checked)}
                  />
                  <span className="check-item-text">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </span>
                </label>
              );
            })}
        </fieldset>
      ))}

      <div className="checklist-summary" aria-live="polite">
        {missing.length === 0 ? (
          <p>
            <strong>Everything ticked.</strong> This area looks covered — keep checking it as your
            business changes.
          </p>
        ) : (
          <>
            <p>
              <strong>Still missing ({missing.length}):</strong>
            </p>
            <ul>
              {missing.map((i) => (
                <li key={i.id}>{i.title}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="checklist-actions">
        <a
          className="btn btn-primary checklist-wa"
          href={whatsappLink(message)}
          target="_blank"
          rel="noreferrer"
        >
          Send my result on WhatsApp
        </a>
        <Link className="btn btn-ghost" href={`/services/${checklist.serviceSlug}`}>
          {checklist.serviceName}
        </Link>
        <button type="button" className="checklist-reset" onClick={onReset}>
          Reset checklist
        </button>
      </div>
      <p className="checklist-note">
        Opens WhatsApp to {site.whatsappDisplay} with your summary ready — you press send. Nothing
        is sent automatically.
      </p>
    </article>
  );
}

export default function Checklists() {
  const [ticked, setTicked] = useState<Ticked>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Ticked;
        if (parsed && typeof parsed === "object") setTicked(parsed);
      }
    } catch {
      // Storage unavailable (private mode etc.) — checklists still work for the visit.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ticked));
    } catch {
      // Ignore storage failures; ticks remain for this visit.
    }
  }, [ticked, hydrated]);

  const toggle = (checklistId: string) => (itemId: string, checked: boolean) =>
    setTicked((prev) => {
      const current = prev[checklistId] ?? [];
      const next = checked ? [...new Set([...current, itemId])] : current.filter((id) => id !== itemId);
      return { ...prev, [checklistId]: next };
    });

  const reset = (checklistId: string) => () =>
    setTicked((prev) => ({ ...prev, [checklistId]: [] }));

  return (
    <div className="checklists">
      {checklists.map((checklist) => (
        <ChecklistCard
          key={checklist.id}
          checklist={checklist}
          ticked={ticked[checklist.id] ?? []}
          onToggle={toggle(checklist.id)}
          onReset={reset(checklist.id)}
        />
      ))}
    </div>
  );
}
