const day = 86_400_000;
export const appealWindowDays = 30;
export const appealWindowMs = appealWindowDays * day;
export const appealTextLimit = 2000;

export function appealDeadline(decidedAt: Date) {
  return new Date(decidedAt.getTime() + appealWindowMs);
}

export function appealText(value: unknown) {
  return typeof value === "string" && value.trim() && value.length <= appealTextLimit ? value.trim() : null;
}

export function eligibleAppeal(decidedAt: Date, alreadyRequested: boolean, closed: boolean, now: Date) {
  return !alreadyRequested && !closed && now < appealDeadline(decidedAt);
}
