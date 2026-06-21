import { useEffect, useRef } from "react";
import type { Recalled } from "../engine/types";

export interface FeedItem {
  id: string;
  kind: "entry" | "reflection" | "system";
  /** For entries: the date label. */
  date?: string;
  lines: string[];
  /** For reflections: the memories Ember drew on. */
  drawingOn?: Recalled[];
}

const KIND_GLYPH: Record<Recalled["kind"], string> = {
  theme: "↻",
  person: "✦",
  thread: "⊙",
  entry: "“",
  mood: "◐",
};

export function Feed({ items, thinking }: { items: FeedItem[]; thinking: boolean }) {
  const feedRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll the feed itself, not the window — keep the Ember header in view.
    const el = feedRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [items.length, thinking]);

  return (
    <div className="feed" role="log" aria-live="polite" ref={feedRef}>
      {items.map((it) => {
        if (it.kind === "entry") {
          return (
            <div key={it.id} className="entry">
              <div className="entry-date">{it.date}</div>
              {it.lines.map((l, i) => (
                <p key={i} className="entry-text">
                  {l}
                </p>
              ))}
            </div>
          );
        }
        if (it.kind === "system") {
          return (
            <div key={it.id} className="feed-system">
              {it.lines.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
          );
        }
        return (
          <div key={it.id} className="reflection" data-testid="reflection">
            <div className="reflection-by">
              <span className="ember-mark" aria-hidden />
              Ember
            </div>
            {it.drawingOn && it.drawingOn.length > 0 && (
              <div className="drawing-on">
                <span className="drawing-label">drawing on</span>
                {it.drawingOn.map((r, i) => (
                  <span key={i} className={`recall-chip recall-${r.kind}`} title={r.detail ?? ""}>
                    <span className="recall-glyph" aria-hidden>
                      {KIND_GLYPH[r.kind]}
                    </span>
                    {r.label}
                  </span>
                ))}
              </div>
            )}
            {it.lines.map((l, i) => (
              <p key={i} className="reflection-line">
                {l}
              </p>
            ))}
          </div>
        );
      })}
      {thinking && (
        <div className="reflection thinking-row">
          <div className="reflection-by">
            <span className="ember-mark" aria-hidden />
            Ember
          </div>
          <div className="thinking">
            <span className="ember-dot" />
            <span className="ember-dot" />
            <span className="ember-dot" />
          </div>
        </div>
      )}
    </div>
  );
}
