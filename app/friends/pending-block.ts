export type BlockParty = { id: string; username: string };

// NodeWorld traite un pseudo exact avant les variantes de casse.
// Une variante non résolue ne doit être ni supprimée par supposition ni renvoyée automatiquement.
export function queuedRequestAfterBlock(input: string, canonical: string, confirmed: boolean) {
  return confirmed && input === canonical ? "cancel" : "pause";
}
