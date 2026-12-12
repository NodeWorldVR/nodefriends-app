import { Ellipsis, UserRound } from "lucide-react";
import { createContext, useRef, useState, type ReactNode } from "react";

export const MemberAccount = createContext<{ displayName: string; username: string; avatar: string | null } | null>(null);

export function MemberAvatar({ image, label }: { image?: string | null; label?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return <span className="shared-avatar" aria-hidden="true">
    {image && image !== failed ? <img src={image} alt="" referrerPolicy="no-referrer" onError={() => setFailed(image)} />
      : label && /[\p{L}\p{N}]/u.test(label.trim().charAt(0)) ? <span>{label.trim().charAt(0).toUpperCase()}</span> : <UserRound size={23} />}
  </span>;
}

export function SecondaryActions({ label, children }: { label: string; children: ReactNode }) {
  const toggle = useRef<HTMLElement>(null);
  return <details className="secondary-actions" onKeyDown={event => {
    if (event.key === "Escape" && event.currentTarget.open) {
      event.stopPropagation();
      event.currentTarget.open = false;
      toggle.current?.focus();
    }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}>
    <summary ref={toggle} aria-label={label}><Ellipsis size={22} aria-hidden="true" /></summary>
    <div>{children}</div>
  </details>;
}
