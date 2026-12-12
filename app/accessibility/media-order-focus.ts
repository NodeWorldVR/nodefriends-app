import { useEffect, useId, useRef } from "react";

/** Rétablit le focus après que React a déplacé l’élément ou désactivé son bouton. */
export function useMediaOrderFocus(ids: readonly string[]) {
  const prefix = useId();
  const target = useRef<string | null>(null);
  const itemId = (id: string) => prefix + "-media-" + id;

  useEffect(() => {
    const id = target.current;
    target.current = null;
    if (id) document.getElementById(id)?.focus();
  }, [ids]);

  return {
    itemId,
    restoreAfterMove(id: string) { target.current = itemId(id); },
  };
}
