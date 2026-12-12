export const accountStatusPath = "/etat-du-compte";
export const decisionLabels = {
  dismiss: "Classer sans suite",
  hide: "Masquer le contenu ciblé",
  suspend: "Suspendre l’accès à NodeFriends",
  lift: "Lever la suspension",
} as const;

export type DecisionInput = {
  kind: keyof typeof decisionLabels;
  reason: string;
  until: Date | null;
};

export function parseDecision(form: FormData, now = new Date()): DecisionInput | null {
  const kind = form.get("intent");
  const rawReason = form.get("motif");
  const rawDuration = form.get("duree");
  if (typeof rawReason !== "string" || !rawReason.trim() || rawReason.length > 2000 ||
    (kind !== "hide" && kind !== "dismiss" && kind !== "suspend" && kind !== "lift")) return null;
  let until: Date | null = null;
  if (kind === "suspend") {
    const mode = form.get("mode");
    if (mode === "temporary") {
      if (typeof rawDuration !== "string" || !/^[1-9]\d*$/.test(rawDuration) || !Number.isSafeInteger(Number(rawDuration))) return null;
      until = new Date(now.getTime() + Number(rawDuration) * 86_400_000);
      if (!Number.isFinite(until.getTime()) || until.getUTCFullYear() > 9999) return null;
    } else if (mode !== "manual") return null;
  }
  return { kind, reason: rawReason.trim(), until };
}
