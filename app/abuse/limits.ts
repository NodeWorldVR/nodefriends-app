export const actionLimits = {
  publication: { maximum: 5, seconds: 600, message: "Trop de publications rapprochées." },
  comment: { maximum: 15, seconds: 600, message: "Trop de commentaires rapprochés." },
  group_invite: { maximum: 10, seconds: 3600, message: "Trop d’invitations de groupe rapprochées." },
} as const;

export type LimitedAction = keyof typeof actionLimits;

export function limitWait(kind: LimitedAction, used: number, oldest: Date | undefined, now: Date): number {
  const { maximum, seconds } = actionLimits[kind];
  if (used < maximum || !oldest) return 0;
  return Math.max(0, Math.ceil((oldest.getTime() + seconds * 1000 - now.getTime()) / 1000));
}

export class ActionLimitReached extends Error {
  constructor(public readonly kind: LimitedAction, public readonly retryAfter: number) {
    super(actionLimits[kind].message + " Réessaie dans " + (retryAfter < 60
      ? retryAfter + (retryAfter === 1 ? " seconde." : " secondes.")
      : Math.ceil(retryAfter / 60) + " min."));
  }
}
