import { Heart } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { reactionPalette, type ReactionSummary } from "./reactions";
import "./reactions.css";

export function ReactionPicker({ publicationId, summary }: { publicationId: string; summary: ReactionSummary }) {
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const firstOption = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fetcher = useFetcher<{ saved?: boolean; error?: string }>();
  const current = reactionPalette.find(option => option.kind === summary.own);
  const busy = fetcher.state !== "idle";

  useEffect(() => {
    if (!open) return;
    firstOption.current?.focus();
    function onOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [open]);

  useEffect(() => {
    if (submitted && !busy && fetcher.data?.saved) {
      setSubmitted(false);
      if (open) {
        setOpen(false);
        trigger.current?.focus();
      }
    }
  }, [submitted, busy, fetcher.data, open]);

  function submit(reaction: string) {
    if (busy) return;
    setSubmitted(true);
    void fetcher.submit({ reaction }, { method: "post", action: `/publications/${publicationId}/reaction` });
  }

  return (
    <div className="publication-reactions" ref={root} onKeyDown={event => {
      if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(false); trigger.current?.focus(); }
    }}
    onBlur={event => {
      if (event.relatedTarget instanceof Node && !root.current?.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} type="button" className="reaction-trigger" aria-expanded={open}
        aria-controls={open ? panelId : undefined} onClick={() => setOpen(previous => !previous)}>
        {current ? <span aria-hidden="true">{current.emoji}</span> : <Heart size={19} aria-hidden="true" />}
        <span>{current ? `Réagir · ${current.label}` : "Réagir"}</span>
      </button>
      {open && <div role="group" id={panelId} aria-label="Choisir une réaction" className="reaction-panel" aria-busy={busy}>
        {reactionPalette.map((option, index) => (
          <button key={option.kind} ref={index === 0 ? firstOption : undefined} type="button" className="reaction-option"
            aria-label={option.label} aria-pressed={summary.own === option.kind} aria-disabled={busy} onClick={() => submit(option.kind)}>
            <span aria-hidden="true">{option.emoji}</span>
            <span className="reaction-tooltip" aria-hidden="true">{option.label}</span>
          </button>
        ))}
        {current && <button className="reaction-remove" type="button" aria-disabled={busy} onClick={() => submit("remove")}>Retirer ma réaction</button>}
      </div>}
      <span className="reaction-total" role="status">{summary.total} {summary.total === 1 ? "réaction" : "réactions"}</span>
      {!busy && submitted && fetcher.data?.error && <p className="reaction-error" role="alert">{fetcher.data.error}</p>}
    </div>
  );
}
