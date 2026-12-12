export const closurePath = "/fermeture-du-profil";
export const closureDurationMs = 30 * 24 * 60 * 60 * 1_000;
export type ClosureDates = { closedAt: Date; deadline: Date; cancelledAt: Date | null };

export function closureState(row: ClosureDates | null, now: Date) {
  if (!row || row.cancelledAt) return "active";
  return now < row.deadline ? "pending" : "final";
}

export function sessionAfterClosure(row: ClosureDates | null, issuedAt: Date) {
  return !row || issuedAt > row.closedAt;
}
