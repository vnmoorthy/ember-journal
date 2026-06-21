import { useState } from "react";

// A pre-written entry so the live demo never depends on typing on stage. It is
// crafted to collide with the seeded patterns (Sunday dread, the Halden launch,
// running, the open thread with Mara) so Ember's recall lands every time.
export const DEMO_ENTRY =
  "It's Sunday night and I'm already dreading the week, even though Halden finally shipped. I haven't run in two weeks and I just feel kind of numb. I keep meaning to call Mara back.";

export function Composer({
  busy,
  onSubmit,
}: {
  busy: boolean;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const submit = () => {
    const t = text.trim();
    if (!t || busy) return;
    onSubmit(t);
    setText("");
  };

  return (
    <div className="composer">
      <div className="composer-head">
        <span className="composer-label">Tonight's entry</span>
        <button className="demo-fill" onClick={() => setText(DEMO_ENTRY)} disabled={busy} type="button">
          ✎ use tonight's entry
        </button>
      </div>
      <textarea
        className="composer-input"
        data-testid="composer-input"
        aria-label="Tonight's journal entry"
        placeholder="How are you, really? Write it down — Ember will remember."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
        }}
        rows={4}
        disabled={busy}
      />
      <div className="composer-foot">
        <span className="composer-hint">⌘↵ to reflect</span>
        <button className="reflect-btn" data-testid="reflect" onClick={submit} disabled={busy || !text.trim()}>
          Reflect with Ember
        </button>
      </div>
    </div>
  );
}
